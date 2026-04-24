using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EloniumVR.Models;
using EloniumVR.Data;

namespace EloniumVR.Controllers
{
    [ApiController]
    [Route("api/[controller]")] // Это создаст путь http://localhost:5261/api/genres
    public class GenresController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public GenresController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Genre>>> GetGenres()
        {
            // Возвращаем список всех жанров из базы
            return await _context.Genres.ToListAsync();
        }
    }
}