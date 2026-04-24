using EloniumVR.Data;
using EloniumVR.Services;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// 1. База данных
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. CORS - Называем политику "DevCorsPolicy"
builder.Services.AddCors(options =>
{
    options.AddPolicy("DevCorsPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// 3. Контроллеры с защитой от циклов
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.WriteIndented = true;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient<TelegramService>();
builder.Services.AddHostedService<TelegramBotWorker>();
builder.Services.AddTransient<EmailService>();

AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);

var app = builder.Build();

// 4. ПОРЯДОК MIDDLEWARE - ЭТО КРИТИЧНО
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ВАЖНО: Мы закомментируем редирект на HTTPS, чтобы он не ломал CORS при разработке
// app.UseHttpsRedirection(); 

app.UseRouting();

// Имя должно совпадать с тем, что в builder.Services
app.UseCors("DevCorsPolicy");

app.UseAuthorization();

app.UseStaticFiles();

app.MapControllers();

app.Run();