using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GameMatch.Infrastructure.Persistencia.Migracoes
{
    /// <inheritdoc />
    public partial class DetalhesJogo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateOnly>(
                name: "data_lancamento",
                table: "jogos",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "descricao_completa",
                table: "jogos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "publicadora",
                table: "jogos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "requisitos_minimos",
                table: "jogos",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string[]>(
                name: "screenshots",
                table: "jogos",
                type: "text[]",
                nullable: false,
                defaultValue: new string[0]);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "data_lancamento",
                table: "jogos");

            migrationBuilder.DropColumn(
                name: "descricao_completa",
                table: "jogos");

            migrationBuilder.DropColumn(
                name: "publicadora",
                table: "jogos");

            migrationBuilder.DropColumn(
                name: "requisitos_minimos",
                table: "jogos");

            migrationBuilder.DropColumn(
                name: "screenshots",
                table: "jogos");
        }
    }
}
