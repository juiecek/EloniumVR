namespace EloniumVR.Models
{
    public class ServiceFeature
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty; // Текст вроде "До 12 человек"
        public int ServiceId { get; set; }
    }
}
