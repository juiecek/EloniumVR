using EloniumVR.Data; // Замени на свой namespace контекста
using EloniumVR.Models;
using EloniumVR.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EloniumVR.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookingsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public BookingsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // POST: api/bookings
        [HttpPost]
        public async Task<ActionResult<Booking>> CreateBooking([FromBody] Booking booking, [FromServices] TelegramService telegram)
        {
            if (booking == null)
            {
                return BadRequest("Данные бронирования отсутствуют.");
            }

            try
            {
                // Убеждаемся, что дата в формате UTC (хорошая практика для PostgreSQL)
                booking.CreatedAt = DateTime.UtcNow;
                if (booking.BookingTime.Kind != DateTimeKind.Utc)
                {
                    booking.BookingTime = DateTime.SpecifyKind(booking.BookingTime, DateTimeKind.Utc);
                }

                _context.Bookings.Add(booking);
                await _context.SaveChangesAsync();

                // ОТПРАВКА В TELEGRAM
                await telegram.SendBookingNotification(
                    booking.Id,
                    booking.ClientName,
                    booking.PhoneNumber,
                    booking.Email,
                    booking.ServiceName,
                    booking.BookingTime,
                    booking.GuestCount
                );

                return Ok(booking);
            }
            catch (Exception ex)
            {
                // Логируем ошибку
                return StatusCode(500, $"Внутренняя ошибка сервера: {ex.Message}");
            }
        }

        [HttpGet("occupied-slots")]
        public async Task<ActionResult<IEnumerable<string>>> GetOccupiedSlots(DateTime date)
        {
            try
            {
                // 1. Принудительно убираем время и привязку к зоне, оставляя только чистую дату
                var targetDate = DateTime.SpecifyKind(date.Date, DateTimeKind.Unspecified);
                var nextDay = targetDate.AddDays(1);

                // 2. Делаем выборку
                var occupied = await _context.Bookings
                    .Where(b => b.BookingTime >= targetDate && b.BookingTime < nextDay)
                    .Where(b => b.Status != "Отменен") // Слот занят, если не отменен
                    .Select(b => b.BookingTime)
                    .ToListAsync();

                // 3. Возвращаем строки в формате "HH:mm"
                var result = occupied.Select(t => t.ToString("HH:mm")).ToList();
                return Ok(result);
            }
            catch (Exception ex)
            {
                // Это поможет увидеть точную причину ошибки в консоли Visual Studio
                Console.WriteLine($"Ошибка в GetOccupiedSlots: {ex.Message}");
                return StatusCode(500, "Ошибка сервера при получении слотов");
            }
        }

        // GET: api/bookings
        // Этот метод вернет все бронирования для твоей таблицы
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Booking>>> GetAllBookings()
        {
            try
            {
                var bookings = await _context.Bookings
                    .OrderByDescending(b => b.BookingTime) // Сначала самые новые
                    .ToListAsync();

                return Ok(bookings);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Ошибка при получении всех бронирований: {ex.Message}");
                return StatusCode(500, "Ошибка сервера при загрузке заявок");
            }
        }

        // DELETE: api/bookings/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBooking(int id)
        {
            var booking = await _context.Bookings.FindAsync(id);
            if (booking == null)
            {
                return NotFound($"Бронирование с ID {id} не найдено.");
            }

            _context.Bookings.Remove(booking);
            await _context.SaveChangesAsync();

            return NoContent(); // Успешно удалено
        }
    }
}