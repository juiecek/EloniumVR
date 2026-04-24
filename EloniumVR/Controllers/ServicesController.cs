using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EloniumVR.Data; // Укажите ваше пространство имен для Context
using EloniumVR.Models; // Укажите ваше пространство имен для моделей

namespace EloniumVR.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServicesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ServicesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/services
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Service>>> GetServices()
        {
            // Самая важная часть: .Include(s => s.Features)
            // Это заставляет Entity Framework подгрузить связанные характеристики из таблицы ServiceFeatures
            return await _context.Services
                .Include(s => s.Features)
                .ToListAsync();
        }

        // GET: api/services/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Service>> GetService(int id)
        {
            var service = await _context.Services
                .Include(s => s.Features)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (service == null)
            {
                return NotFound();
            }

            return service;
        }

        // POST: api/services
        [HttpPost]
        public async Task<ActionResult<Service>> PostService([FromForm] string serviceJson, IFormFile? imageFile)
        {
            var service = System.Text.Json.JsonSerializer.Deserialize<Service>(serviceJson, new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (service == null) return BadRequest("Invalid data");

            if (imageFile != null)
            {
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                // Меняем путь здесь
                var directoryPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/services");

                // Создаем папку, если её вдруг нет
                if (!Directory.Exists(directoryPath)) Directory.CreateDirectory(directoryPath);

                var filePath = Path.Combine(directoryPath, fileName);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                // Сохраняем путь для фронтенда
                service.ImagePath = "/uploads/services/" + fileName;
            }

            _context.Services.Add(service);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetService", new { id = service.Id }, service);
        }

        // PUT: api/services/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutService(int id, [FromForm] string serviceJson, IFormFile? imageFile)
        {
            var serviceData = System.Text.Json.JsonSerializer.Deserialize<Service>(serviceJson, new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true });

            if (serviceData == null || id != serviceData.Id) return BadRequest();

            var existingService = await _context.Services.Include(s => s.Features).FirstOrDefaultAsync(s => s.Id == id);
            if (existingService == null) return NotFound();

            existingService.Name = serviceData.Name;
            existingService.Description = serviceData.Description;
            existingService.PriceWeekday = serviceData.PriceWeekday;
            existingService.PriceWeekend = serviceData.PriceWeekend;

            if (imageFile != null)
            {
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(imageFile.FileName);
                var directoryPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads/services");

                if (!Directory.Exists(directoryPath)) Directory.CreateDirectory(directoryPath);

                var filePath = Path.Combine(directoryPath, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }
                existingService.ImagePath = "/uploads/services/" + fileName;
            }

            _context.ServiceFeatures.RemoveRange(existingService.Features);
            existingService.Features = serviceData.Features;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/services/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteService(int id)
        {
            var service = await _context.Services.FindAsync(id);
            if (service == null) return NotFound();

            _context.Services.Remove(service);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        private bool ServiceExists(int id) => _context.Services.Any(e => e.Id == id);
    }
}