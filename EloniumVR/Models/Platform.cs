using System.Text.Json.Serialization;

namespace EloniumVR.Models;

public class Platform
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty; // VR Арена, PS5, Одиночный VR
    [JsonIgnore]
    public List<GamePlatform> GamePlatforms { get; set; } = new();
}