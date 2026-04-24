using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EloniumVR.Data;
using EloniumVR.Models;
using System.Text.Json;

namespace EloniumVR.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class NewsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public NewsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<News>>> GetNews()
        {
            return await _context.News.OrderByDescending(n => n.CreatedAt).ToListAsync();
        }

        // GET: api/news/5
        [HttpGet("{id}")]
        public async Task<ActionResult<News>> GetNewsItem(int id)
        {
            var newsItem = await _context.News.FindAsync(id);

            if (newsItem == null)
            {
                return NotFound();
            }

            return newsItem;
        }

        [HttpPost]
        public async Task<ActionResult<News>> PostNews([FromForm] string newsJson, IFormFile? imageFile)
        {
            var news = JsonSerializer.Deserialize<News>(newsJson, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (news == null) return BadRequest("Invalid data");

            if (imageFile != null)
            {
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                var directoryPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/news");
                if (!Directory.Exists(directoryPath)) Directory.CreateDirectory(directoryPath);

                var filePath = Path.Combine(directoryPath, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                news.ImagePath = "/uploads/news/" + fileName;
            }

            news.CreatedAt = DateTime.UtcNow;
            _context.News.Add(news);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetNews), new { id = news.Id }, news);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutNews(int id, [FromForm] string newsJson, IFormFile? imageFile)
        {
            var newsData = JsonSerializer.Deserialize<News>(newsJson, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
            if (newsData == null || id != newsData.Id) return BadRequest();

            var existingNews = await _context.News.FindAsync(id);
            if (existingNews == null) return NotFound();

            existingNews.Title = newsData.Title;
            existingNews.Content = newsData.Content;

            if (imageFile != null)
            {
                // Логика сохранения нового фото
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                var directoryPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/news");
                if (!Directory.Exists(directoryPath)) Directory.CreateDirectory(directoryPath);

                var filePath = Path.Combine(directoryPath, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                existingNews.ImagePath = "/uploads/news/" + fileName;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteNews(int id)
        {
            var news = await _context.News.FindAsync(id);
            if (news == null) return NotFound();

            _context.News.Remove(news);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}