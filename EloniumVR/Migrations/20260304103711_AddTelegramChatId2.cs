using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EloniumVR.Migrations
{
    /// <inheritdoc />
    public partial class AddTelegramChatId2 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<long>(
                name: "ClientTelegramChatId",
                table: "Bookings",
                type: "bigint",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClientTelegramChatId",
                table: "Bookings");
        }
    }
}
