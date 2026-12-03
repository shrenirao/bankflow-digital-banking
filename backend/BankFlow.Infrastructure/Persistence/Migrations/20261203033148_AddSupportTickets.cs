using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BankFlow.Infrastructure.Persistence.Migrations;

/// <inheritdoc />
public partial class _20261203033148_AddSupportTickets : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "SupportTickets",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                TicketNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                CustomerId = table.Column<Guid>(type: "uuid", nullable: false),
                AssignedAgentId = table.Column<Guid>(type: "uuid", nullable: true),
                Subject = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Description = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                Status = table.Column<string>(type: "text", nullable: false),
                Priority = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SupportTickets", x => x.Id);
                table.ForeignKey(
                    name: "FK_SupportTickets_Users_AssignedAgentId",
                    column: x => x.AssignedAgentId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_SupportTickets_Users_CustomerId",
                    column: x => x.CustomerId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex(
            name: "IX_SupportTickets_AssignedAgentId",
            table: "SupportTickets",
            column: "AssignedAgentId");

        migrationBuilder.CreateIndex(
            name: "IX_SupportTickets_CustomerId",
            table: "SupportTickets",
            column: "CustomerId");

        migrationBuilder.CreateIndex(
            name: "IX_SupportTickets_TicketNumber",
            table: "SupportTickets",
            column: "TicketNumber",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "SupportTickets");
    }
}
