namespace EloniumVR.Models;

public class Service
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal PriceWeekday { get; set; }
    public decimal PriceWeekend { get; set; }
    public string? ImagePath { get; set; }

    public List<ServiceFeature> Features { get; set; } = new();
}