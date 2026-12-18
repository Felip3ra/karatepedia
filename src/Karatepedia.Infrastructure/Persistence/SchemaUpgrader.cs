using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence;

/// <summary>
/// Cria as tabelas e índices que o modelo tem e o banco ainda não (ex.: organizações num banco antigo),
/// sem apagar nada. Não altera colunas de tabelas existentes: isso fica para as migrations.
/// </summary>
internal static partial class SchemaUpgrader
{
    public static async Task AddMissingTablesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var script = db.Database.GenerateCreateScript();
        foreach (var statement in script.Split(';').Select(s => s.Trim()).Where(s => s.Length > 0))
        {
            var idempotent = CreateTable().Replace(statement, "CREATE TABLE IF NOT EXISTS ", 1);
            idempotent = CreateIndex().Replace(idempotent, "CREATE $1INDEX IF NOT EXISTS ", 1);
            if (idempotent.StartsWith("CREATE", StringComparison.Ordinal) && idempotent.Contains("IF NOT EXISTS", StringComparison.Ordinal))
            {
#pragma warning disable EF1002 // O SQL vem do próprio modelo do EF, não de entrada do usuário.
                await db.Database.ExecuteSqlRawAsync(idempotent, cancellationToken);
#pragma warning restore EF1002
            }
        }
    }

    [GeneratedRegex(@"^CREATE TABLE\s+")]
    private static partial Regex CreateTable();

    [GeneratedRegex(@"^CREATE (UNIQUE )?INDEX\s+")]
    private static partial Regex CreateIndex();
}
