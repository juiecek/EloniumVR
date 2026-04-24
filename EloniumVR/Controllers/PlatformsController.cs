using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EloniumVR.Models;
using EloniumVR.Data;

namespace EloniumVR.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PlatformsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public PlatformsController(ApplicationDbContext context) 
        { 
            _context = context;
        }
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Platform>>> GetPlatforms()
        {
            return await _context.Platforms.ToListAsync();
        }
    }

}
