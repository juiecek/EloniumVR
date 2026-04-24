using System.Text.Json.Serialization;

namespace EloniumVR.Models;

public class GameGenre
{
    public int? GameId { get; set; }
    [JsonIgnore]
    public Game? Game { get; set; } = null!;

    public int GenreId { get; set; }
    public Genre? Genre { get; set; } = null!;
}