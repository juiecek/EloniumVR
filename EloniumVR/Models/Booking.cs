namespace EloniumVR.Models;

public class Booking
{
    public int Id { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public int GuestCount { get; set; }
    public double Duration { get; set; }
    public DateTime BookingTime { get; set; }
    public string Status { get; set; } = "New"; // Новый, Подтвержден, Оплачен, Отменен
    public string? Comment { get; set; }
    public bool AgreedToRules { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public long? ClientTelegramChatId { get; set; }
}