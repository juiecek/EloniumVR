using System.Net;
using System.Net.Mail;

namespace EloniumVR.Services
{
    public class EmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

      
       public async Task SendConfirmationEmailAsync(string toEmail, string clientName, DateTime bookingTime, string serviceName)
        {
            var fromEmail = _config["EmailSettings:FromEmail"];
            var password = _config["EmailSettings:SmtpPassword"];

            // Создаем сообщение
            string htmlBody = GetHtmlTemplate(clientName, bookingTime, serviceName);

            var mailMessage = new MailMessage
            {
                From = new MailAddress(fromEmail, "Elonium VR"),
                Subject = "Ваше бронирование подтверждено! 🎮",
                Body = htmlBody,
                IsBodyHtml = true,
            };
            mailMessage.To.Add(toEmail);

            // Используем smtpClient
            using (var smtpClient = new SmtpClient("smtp.gmail.com"))
            {
                smtpClient.Port = 587;
                smtpClient.Credentials = new NetworkCredential(fromEmail, password);
                smtpClient.EnableSsl = true;
                smtpClient.UseDefaultCredentials = false;

                // ОТПРАВКА ДОЛЖНА БЫТЬ ВНУТРИ USING
                await smtpClient.SendMailAsync(mailMessage);
            }

        }
        private string GetHtmlTemplate(string clientName, DateTime bookingTime, string serviceName)
        {
            // Цвет твоего сайта (золотой/желтый)
            string brandColor = "#ffcc00";
            // Фон сайта
            string bgColor = "#0a0a0a";

            return $@"
    <div style='background-color: {bgColor}; padding: 50px 20px; font-family: ""Segoe UI"", Roboto, Helvetica, Arial, sans-serif; color: #ffffff; margin: 0;'>
        <div style='max-width: 600px; margin: 0 auto; background-color: #141414; border: 1px solid #333; border-radius: 4px;'>
            
            <div style='background-color: {brandColor}; height: 4px;'></div>

            <div style='padding: 40px 30px;'>
                <div style='text-align: left; margin-bottom: 30px;'>
                    <span style='font-size: 28px; font-weight: 800; letter-spacing: 3px; color: #ffffff; text-transform: uppercase;'>
                        ELONIUM<span style='color: {brandColor};'>VR</span>
                    </span>
                </div>

                <h2 style='font-size: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; color: #ffffff;'>
                    Бронирование подтверждено
                </h2>

                <p style='font-size: 15px; line-height: 1.6; color: #aaaaaa; margin-bottom: 30px;'>
                    Здравствуйте, {clientName}. Ваш запрос на посещение клуба виртуальной реальности был успешно обработан и подтвержден администратором.
                </p>

                <div style='border-left: 3px solid {brandColor}; background-color: #1d1d1d; padding: 25px; margin-bottom: 30px;'>
                    <div style='margin-bottom: 15px;'>
                        <span style='display: block; font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;'>Услуга</span>
                        <span style='font-size: 16px; color: #ffffff; font-weight: 500;'>{serviceName}</span>
                    </div>
                    <div style='margin-bottom: 15px;'>
                        <span style='display: block; font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;'>Дата и время</span>
                        <span style='font-size: 16px; color: #ffffff; font-weight: 500;'>{bookingTime:dd.MM.yyyy} / {bookingTime:HH:mm}</span>
                    </div>
                    <div>
                        <span style='display: block; font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;'>Локация</span>
                        <span style='font-size: 16px; color: #ffffff; font-weight: 500;'>г. Минск,ул Тимирязева 10</span>
                    </div>
                </div>

                <p style='font-size: 13px; color: #666; line-height: 1.5;'>
                   Если ваши планы изменятся, пожалуйста, сообщите нам заранее.
                </p>
            </div>

            <div style='padding: 30px; border-top: 1px solid #222; text-align: left;'>
                <table role='presentation' width='100%' cellspacing='0' cellpadding='0' border='0'>
                    <tr>
                        <td>
                            <a href='https://elonium.by' style='color: {brandColor}; text-decoration: none; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-right: 20px;'>Перейти на сайт</a>
                            <a href='""https://www.instagram.com/elonium.by/' style='color: {brandColor}; text-decoration: none; font-size: 12px; font-weight: 600; text-transform: uppercase;'>Instagram</a>
                        </td>
                    </tr>
                </table>
                <p style='font-size: 11px; color: #444; margin-top: 20px;'>
                    © 2026 ELONIUM VR CLUB. Все права защищены.
                </p>
            </div>
        </div>
    </div>";
        }
    }
}