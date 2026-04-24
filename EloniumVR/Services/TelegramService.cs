using EloniumVR.Models;
using System.Text;
using System.Text.Json;


namespace EloniumVR.Services
{
    public class TelegramService
    {
        private readonly string _botToken;
        private readonly string _chatId;
        private readonly HttpClient _httpClient;

        public TelegramService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _botToken = config["TelegramSettings:BotToken"];
            _chatId = config["TelegramSettings:ChatId"];
        }

        public async Task SendBookingNotification(int bookingId, string clientName, string phone,string email, string service, DateTime time, int guests)
        {
            var message = new StringBuilder();
            message.AppendLine("🚀 *НОВОЕ БРОНИРОВАНИЕ!*");
            message.AppendLine("--------------------------");
            message.AppendLine($"👤 Клиент: {clientName}");
            message.AppendLine($"📞 Тел: {phone}");
            message.AppendLine($"Email: {email}");
            message.AppendLine($"🎮 Услуга: {service}");
            message.AppendLine($"👥 Гости: {guests}");
            message.AppendLine($"⏰ Время: {time:dd.MM.yyyy HH:mm}");
            message.AppendLine("--------------------------");

            var keyboard = new
            {
                inline_keyboard = new[]
                {
            new[]
            {
                new { text = "✅ Одобрить", callback_data = $"confirm_{bookingId}" },
                new { text = "❌ Отклонить", callback_data = $"cancel_{bookingId}" }
            }
        }
            };

            var replyMarkup = JsonSerializer.Serialize(keyboard);

            // Формируем URL. Убедись, что _botToken и _chatId определены в классе
            var url = $"https://api.telegram.org/bot{_botToken}/sendMessage?chat_id={_chatId}" +
                      $"&text={Uri.EscapeDataString(message.ToString())}" +
                      $"&parse_mode=Markdown" +
                      $"&reply_markup={Uri.EscapeDataString(replyMarkup)}";

            await _httpClient.GetAsync(url);
        }
    }
}