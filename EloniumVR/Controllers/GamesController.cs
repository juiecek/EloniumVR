using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EloniumVR.Models; // Твой неймспейс моделей
using EloniumVR.Data; // Твой неймспейс DbContext

namespace EloniumVR.Controllers
{
    [ApiController]
    [Route("api/[controller]")] // Путь будет: http://localhost:5261/api/games
    public class GamesController : ControllerBase
    {
        private readonly ApplicationDbContext _context; // Замени на имя своего DbContext

        public GamesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Game>>> GetGames()
        {
            // Подгружаем связанные данные (платформы и жанры)
            var games = await _context.Games
                .Include(g => g.GamePlatforms)
                    .ThenInclude(gp => gp.Platform)
                .Include(g => g.GameGenres)
                    .ThenInclude(gg => gg.Genre)
                .ToListAsync();

            return Ok(games);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Game>> GetGame(int id)
        {
            var game = await _context.Games
                .Include(g => g.GameGenres).ThenInclude(gg => gg.Genre)
                .Include(g => g.GamePlatforms).ThenInclude(gp => gp.Platform)
                .FirstOrDefaultAsync(g => g.Id == id);

            if (game == null) return NotFound();

            return game;
        }

    

        [HttpPost]
        public async Task<ActionResult<Game>> PostGame(Game game)
        {
            // Важно: если ты шлешь только ID жанров/платформ, 
            // EF Core сам поймет, как создать связи в промежуточных таблицах
            _context.Games.Add(game);
            await _context.SaveChangesAsync();

            // Возвращаем созданную игру (со статусом 201 Created)
            return CreatedAtAction(nameof(GetGames), new { id = game.Id }, game);
        }

        [HttpPost("upload-image")]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0) return BadRequest("Файл не выбран");

            // Создаем путь для сохранения в wwwroot/uploads
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Возвращаем публичную ссылку на файл
            return Ok(new { url = "/uploads/" + fileName });
        }


        [HttpPut("{id}")]
        public async Task<IActionResult> PutGame(int id, [FromForm] Game game, [FromForm] string gameGenres, [FromForm] string gamePlatforms, IFormFile? imageFile)
        {
            var existingGame = await _context.Games
                .Include(g => g.GameGenres)
                .Include(g => g.GamePlatforms)
                .FirstOrDefaultAsync(g => g.Id == id);

            if (existingGame == null) return NotFound();

            // Обновляем текстовые поля
            existingGame.Title = game.Title;
            existingGame.ShortDescription = game.ShortDescription;
            existingGame.Description = game.Description;
            existingGame.MinPlayers = game.MinPlayers;
            existingGame.MaxPlayers = game.MaxPlayers;

            // Работа с картинкой (если загружена новая)
            if (imageFile != null)
            {
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                existingGame.ImagePath = "/uploads/" + fileName;
            }

            // Обновляем жанры (удаляем старые, добавляем новые)
            _context.GameGenres.RemoveRange(existingGame.GameGenres);
            if (!string.IsNullOrEmpty(gameGenres))
            {
                var newGenres = System.Text.Json.JsonSerializer.Deserialize<List<GameGenre>>(gameGenres);
                foreach (var bg in newGenres) { bg.GameId = id; }
                existingGame.GameGenres = newGenres;
            }

            // Обновляем платформы
            _context.GamePlatforms.RemoveRange(existingGame.GamePlatforms);
            if (!string.IsNullOrEmpty(gamePlatforms))
            {
                var newPlatforms = System.Text.Json.JsonSerializer.Deserialize<List<GamePlatform>>(gamePlatforms);
                foreach (var bp in newPlatforms) { bp.GameId = id; }
                existingGame.GamePlatforms = newPlatforms;
            }

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!await _context.Games.AnyAsync(e => e.Id == id)) return NotFound();
                else throw;
            }

            return Ok(existingGame);
        }



        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteGame(int id)
        {
            var game = await _context.Games.FindAsync(id);
            if (game == null) return NotFound();

            _context.Games.Remove(game);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadGame([FromForm] Game game, [FromForm] string gameGenres, [FromForm] string gamePlatforms, IFormFile imageFile)
        {
            // 1. Создаем путь к папке uploads
            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");

            // ВАЖНО: Создаем папку, если её нет (этого у тебя не было в UploadGame)
            if (!Directory.Exists(uploadsFolder))
            {
                Directory.CreateDirectory(uploadsFolder);
            }

            if (imageFile != null)
            {
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                // Сохраняем путь для БД
                game.ImagePath = "/uploads/" + fileName;
            }

            // 2. Десериализация (лучше добавить проверку, что строки не пустые)
            if (!string.IsNullOrEmpty(gameGenres))
                game.GameGenres = System.Text.Json.JsonSerializer.Deserialize<List<GameGenre>>(gameGenres);

            if (!string.IsNullOrEmpty(gamePlatforms))
                game.GamePlatforms = System.Text.Json.JsonSerializer.Deserialize<List<GamePlatform>>(gamePlatforms);

            _context.Games.Add(game);
            await _context.SaveChangesAsync();
            return Ok(game);
        }
    }
}