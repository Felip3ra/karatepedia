using Karatepedia.Application.Features.Organizations;
using Karatepedia.Domain.Common;
using Karatepedia.Domain.Organizations;
using Microsoft.EntityFrameworkCore;

namespace Karatepedia.Infrastructure.Persistence.Repositories;

/// <summary>
/// Cada leitura abre um contexto novo e o mantém até o SaveChanges seguinte: uma unidade de trabalho por operação.
/// Assim, numa página interativa (que vive enquanto o circuito estiver aberto) os dados nunca ficam velhos.
/// </summary>
internal sealed class OrganizationRepository(IDbContextFactory<KaratepediaDbContext> factory) : IOrganizationRepository, IAsyncDisposable
{
    private KaratepediaDbContext? _db;

    public async Task<IReadOnlyList<Organization>> ListAsync(string? memberUserId, CancellationToken cancellationToken)
    {
        var db = await RenewAsync(cancellationToken);
        var query = db.Set<Organization>().AsNoTracking().Include(o => o.Members).AsQueryable();
        if (memberUserId is not null)
        {
            query = query.Where(o => o.Members.Any(m => m.UserId == memberUserId));
        }

        return await query.ToListAsync(cancellationToken);
    }

    public async Task<Organization?> FindAsync(Slug slug, CancellationToken cancellationToken) =>
        await Complete(await RenewAsync(cancellationToken)).FirstOrDefaultAsync(o => o.Slug == slug, cancellationToken);

    public async Task<Organization?> FindByInviteAsync(string tokenHash, CancellationToken cancellationToken) =>
        await Complete(await RenewAsync(cancellationToken))
            .FirstOrDefaultAsync(o => o.Invites.Any(i => i.TokenHash == tokenHash), cancellationToken);

    private static IQueryable<Organization> Complete(KaratepediaDbContext db) =>
        db.Set<Organization>()
            .Include(o => o.Members).ThenInclude(m => m.Exams).ThenInclude(e => e.Items)
            .Include(o => o.Ranks)
            .Include(o => o.Invites)
            .Include(o => o.Trainings)
            .AsSplitQuery();

    public async Task<bool> ExistsAsync(Slug slug, CancellationToken cancellationToken) =>
        await (await RenewAsync(cancellationToken)).Set<Organization>().AnyAsync(o => o.Slug == slug, cancellationToken);

    public void Add(Organization organization) =>
        (_db ?? throw new InvalidOperationException("Chame uma leitura antes de adicionar.")).Add(organization);

    public async Task SaveChangesAsync(CancellationToken cancellationToken)
    {
        if (_db is not null)
        {
            await _db.SaveChangesAsync(cancellationToken);
        }
    }

    public async ValueTask DisposeAsync()
    {
        if (_db is not null)
        {
            await _db.DisposeAsync();
        }
    }

    private async Task<KaratepediaDbContext> RenewAsync(CancellationToken cancellationToken)
    {
        await DisposeAsync();
        _db = await factory.CreateDbContextAsync(cancellationToken);
        return _db;
    }
}
