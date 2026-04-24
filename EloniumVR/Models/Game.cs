namespace EloniumVR.Models;

public class Game
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public string ShortDescription { get; set; } = string.Empty;
    public string ImagePath { get; set; } = string.Empty;
    public int MinPlayers { get; set; }
    public int MaxPlayers { get; set; }

    public List<GameGenre> GameGenres { get; set; } = new();
    public List<GamePlatform> GamePlatforms { get; set; } = new();
}