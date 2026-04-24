using System.Text.Json.Serialization;

namespace EloniumVR.Models;

public class Genre
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    [JsonIgnore]
    public List<GameGenre> GameGenres { get; set; } = new();
}