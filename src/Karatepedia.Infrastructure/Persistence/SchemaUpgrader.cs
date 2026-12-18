using System.Data;
using System.Globalization;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Karatepedia.Infrastructure.Persistence;

/// <summary>
/// Atualiza um banco antigo para o modelo atual sem apagar nada: cria as tabelas e índices que faltam
/// e acrescenta as colunas novas. Não renomeia nem remove colunas: isso fica para as migrations.
/// </summary>
internal static partial class SchemaUpgrader
{
    public static async Task UpgradeAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        await AddMissingTablesAsync(db, cancellationToken);
        await AddMissingColumnsAsync(db, cancellationToken);
    }

    public static async Task AddMissingTablesAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        var script = db.Database.GenerateCreateScript();
        foreach (var statement in script.Split(';').Select(s => s.Trim()).Where(s => s.Length > 0))
        {
            var idempotent = CreateTable().Replace(statement, "CREATE TABLE IF NOT EXISTS ", 1);
            idempotent = CreateIndex().Replace(idempotent, "CREATE $1INDEX IF NOT EXISTS ", 1);
            if (idempotent.StartsWith("CREATE", StringComparison.Ordinal) && idempotent.Contains("IF NOT EXISTS", StringComparison.Ordinal))
            {
                await ExecuteAsync(db, idempotent, cancellationToken);
            }
        }
    }

    public static async Task AddMissingColumnsAsync(KaratepediaDbContext db, CancellationToken cancellationToken)
    {
        foreach (var entity in db.Model.GetEntityTypes())
        {
            var table = entity.GetTableName();
            if (table is null)
            {
                continue;
            }

            var store = StoreObjectIdentifier.Table(table, entity.GetSchema());
            var existing = await ColumnsAsync(db, table, cancellationToken);
            foreach (var property in AllProperties(entity))
            {
                var column = property.GetColumnName(store);
                if (column is null || existing.Contains(column))
                {
                    continue;
                }

                var type = property.GetColumnType(store);
                var definition = property.IsColumnNullable(store) ? type : $"{type} NOT NULL DEFAULT {DefaultFor(property)}";
                await ExecuteAsync(db, $"ALTER TABLE \"{table}\" ADD COLUMN \"{column}\" {definition}", cancellationToken);
                existing.Add(column);
            }
        }
    }

    /// <summary>Propriedades simples e as de tipos complexos (ex.: JapaneseTerm), que viram colunas na mesma tabela.</summary>
    private static IEnumerable<IProperty> AllProperties(IEntityType entity)
    {
        foreach (var property in entity.GetProperties())
        {
            yield return property;
        }

        foreach (var complex in entity.GetComplexProperties())
        {
            foreach (var property in complex.ComplexType.GetProperties())
            {
                yield return property;
            }
        }
    }

    private static string DefaultFor(IProperty property)
    {
        var clr = Nullable.GetUnderlyingType(property.ClrType) ?? property.ClrType;
        if (clr == typeof(List<string>))
        {
            return "'[]'";
        }

        if (clr == typeof(bool) || clr.IsEnum && property.GetProviderClrType() != typeof(string) || clr.IsPrimitive || clr == typeof(decimal))
        {
            return "0";
        }

        return "''";
    }

    private static async Task<HashSet<string>> ColumnsAsync(KaratepediaDbContext db, string table, CancellationToken cancellationToken)
    {
        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await db.Database.OpenConnectionAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = string.Create(CultureInfo.InvariantCulture, $"SELECT name FROM pragma_table_info('{table.Replace("'", "''", StringComparison.Ordinal)}')");
        var columns = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            columns.Add(reader.GetString(0));
        }

        return columns;
    }

    private static async Task ExecuteAsync(KaratepediaDbContext db, string sql, CancellationToken cancellationToken)
    {
#pragma warning disable EF1002 // O SQL vem do próprio modelo do EF, não de entrada do usuário.
        await db.Database.ExecuteSqlRawAsync(sql, cancellationToken);
#pragma warning restore EF1002
    }

    [GeneratedRegex(@"^CREATE TABLE\s+")]
    private static partial Regex CreateTable();

    [GeneratedRegex(@"^CREATE (UNIQUE )?INDEX\s+")]
    private static partial Regex CreateIndex();
}
