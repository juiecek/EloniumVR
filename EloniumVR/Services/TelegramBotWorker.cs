using Telegram.Bot;
using Telegram.Bot.Types;
using Telegram.Bot.Types.Enums;
using Telegram.Bot.Types.ReplyMarkups;
using EloniumVR.Data;
using Microsoft.EntityFrameworkCore;

namespace EloniumVR.Services
{
    public class TelegramBotWorker : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly TelegramBotClient _botClient;

        public TelegramBotWorker(IServiceProvider serviceProvider, IConfiguration config)
        {
            _serviceProvider = serviceProvider;
            var token = config["TelegramSettings:BotToken"];
            _botClient = new TelegramBotClient(token);
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            int offset = 0;
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    var updates = await _botClient.GetUpdates(offset, cancellationToken: stoppingToken);
                    foreach (var update in updates)
                    {
                        if (update.Type == UpdateType.CallbackQuery)
                            await HandleCallbackQuery(update.CallbackQuery);

                        if (update.Type == UpdateType.Message)
                            await HandleMessage(update.Message);

                        offset = update.Id + 1;
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"Ошибка бота: {ex.Message}");
                }
                await Task.Delay(2000, stoppingToken);
            }
        }

        private async Task HandleMessage(Message message)
        {
            if (message == null) return;

            using var scope = _serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            if (message.Text != null && message.Text.StartsWith("/start"))
            {
                var keyboard = new ReplyKeyboardMarkup(new[]
                {
                    new KeyboardButton("📱 Подтвердить номер телефона") { RequestContact = true }
                })
                { ResizeKeyboard = true, OneTimeKeyboard = true };

                await _botClient.SendMessage(message.Chat.Id,
                    "Привет! Нажми на кнопку ниже, чтобы мы привязали твой Telegram к бронированиям.",
                    replyMarkup: keyboard);
                return;
            }

            if (message.Contact != null)
            {
                string incomingPhone = new string(message.Contact.PhoneNumber.Where(char.IsDigit).ToArray());
                string phoneSuffix = incomingPhone.Length >= 9 ? incomingPhone.Substring(incomingPhone.Length - 9) : incomingPhone;

                var booking = db.Bookings
                    .OrderByDescending(b => b.CreatedAt)
                    .AsEnumerable()
                    .FirstOrDefault(b =>
                    {
                        var dbPhoneCleaned = new string(b.PhoneNumber.Where(char.IsDigit).ToArray());
                        return dbPhoneCleaned.EndsWith(phoneSuffix);
                    });

                if (booking != null)
                {
                    booking.ClientTelegramChatId = message.Chat.Id;
                    await db.SaveChangesAsync();
                    await _botClient.SendMessage(message.Chat.Id, "✅ Готово! Теперь уведомления о твоих записях будут приходить сюда.", replyMarkup: new ReplyKeyboardRemove());
                }
                else
                {
                    await _botClient.SendMessage(message.Chat.Id, $"❌ Бронирование на номер ...{phoneSuffix} не найдено. Сначала оставьте заявку на сайте.");
                }
            }
        }

        private async Task HandleCallbackQuery(CallbackQuery callbackQuery)
        {
            using var scope = _serviceProvider.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var emailService = scope.ServiceProvider.GetRequiredService<EmailService>();

            var data = callbackQuery.Data;
            if (string.IsNullOrEmpty(data)) return;

            var parts = data.Split('_');
            string action = parts[0];
            int bookingId = int.Parse(parts[1]);

            var booking = await db.Bookings.FindAsync(bookingId);
            if (booking == null) return;

            // --- ЛОГИКА ПОИСКА CHAT ID В ИСТОРИИ ---
            if (!booking.ClientTelegramChatId.HasValue)
            {
                // Ищем самую свежую запись с таким же номером, где ChatId заполнен
                var historyChatId = await db.Bookings
                    .Where(b => b.PhoneNumber == booking.PhoneNumber && b.ClientTelegramChatId != null)
                    .OrderByDescending(b => b.CreatedAt)
                    .Select(b => b.ClientTelegramChatId)
                    .FirstOrDefaultAsync();

                if (historyChatId.HasValue)
                {
                    booking.ClientTelegramChatId = historyChatId;
                    await db.SaveChangesAsync(); // Сохраняем связь для этой брони
                }
            }
            // ----------------------------------------

            string statusText = "";

            if (action == "confirm")
            {
                booking.Status = "Подтвержден";
                statusText = "✅ СТАТУС: ПОДТВЕРЖДЕН";

                if (booking.ClientTelegramChatId.HasValue)
                {
                    try
                    {
                        var msg = $"🔥 *Запись подтверждена!*\n\n🎮 {booking.ServiceName}\n📅 {booking.BookingTime:dd.MM.yyyy}\n⏰ {booking.BookingTime:HH:mm}\n📍 Ждем тебя!";
                        await _botClient.SendMessage(booking.ClientTelegramChatId.Value, msg, ParseMode.Markdown);
                        statusText += " (+ТГ)";
                    }
                    catch { }
                }

                if (!string.IsNullOrEmpty(booking.Email))
                {
                    try
                    {
                        await emailService.SendConfirmationEmailAsync(booking.Email, booking.ClientName, booking.BookingTime, booking.ServiceName);
                        statusText += " (Email ок)";
                    }
                    catch { statusText += " (Email error)"; }
                }
                await _botClient.AnswerCallbackQuery(callbackQuery.Id, "Подтверждено");
            }
            else if (action == "cancel")
            {
                booking.Status = "Отменен";
                statusText = "❌ СТАТУС: ОТМЕНЕН";

                if (booking.ClientTelegramChatId.HasValue)
                {
                    try
                    {
                        await _botClient.SendMessage(booking.ClientTelegramChatId.Value, "❌ К сожалению, ваша запись была отменена администратором.");
                        statusText += " (+ТГ)";
                    }
                    catch { }
                }
                await _botClient.AnswerCallbackQuery(callbackQuery.Id, "Отменено");
            }

            await db.SaveChangesAsync();
            await _botClient.EditMessageText(
                chatId: callbackQuery.Message.Chat.Id,
                messageId: callbackQuery.Message.MessageId,
                text: callbackQuery.Message.Text + $"\n\n{statusText}",
                replyMarkup: null,
                parseMode: ParseMode.Markdown
            );
        }
    }
}