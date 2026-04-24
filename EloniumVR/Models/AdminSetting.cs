namespace EloniumVR.Models;

public class AdminSetting
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty; // Напр: "WorkingHours", "TelegramChatId"
    public string Value { get; set; } = string.Empty;
    public string? Description { get; set; }
}