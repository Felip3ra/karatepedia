using Karatepedia.Application.Features.Chat;
using Karatepedia.Infrastructure.Chat;
using Karatepedia.Application.Abstractions;
using Karatepedia.Application.Features.Editorial;
using Karatepedia.Application.Features.Users;
using Karatepedia.Infrastructure.Editorial;
using Karatepedia.Infrastructure.Identity;
using Karatepedia.Infrastructure.Persistence;
using Karatepedia.Infrastructure.Persistence.Repositories;
using Karatepedia.Infrastructure.Persistence.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Karatepedia.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, string connectionString, ChatModelOptions? chat = null)
    {
        services.AddSingleton(chat ?? ChatModelOptions.None);
        services.AddSingleton<IChatModel, OpenAiCompatibleChatModel>();
        services.AddDbContextFactory<KaratepediaDbContext>(options => options.UseSqlite(connectionString));
        services.AddMemoryCache();

        services.AddSingleton<IRandomProvider, RandomProvider>();
        services.AddScoped<IKataReadRepository, KataReadRepository>();
        services.AddScoped<IStyleReadRepository, StyleReadRepository>();
        services.AddScoped<Application.Features.Editing.IContentEditor, Editing.ContentEditor>();
        services.AddScoped<ITechniqueReadRepository, TechniqueReadRepository>();
        services.AddScoped<IKihonReadRepository, KihonReadRepository>();
        services.AddScoped<ISourceReadRepository, SourceReadRepository>();
        services.AddScoped<IMasterReadRepository, MasterReadRepository>();
        services.AddScoped<IHistoryReadRepository, HistoryReadRepository>();
        services.AddScoped<IPhilosophyReadRepository, PhilosophyReadRepository>();
        services.AddScoped<IGradingReadRepository, GradingReadRepository>();
        services.AddScoped<IGlossaryReadRepository, GlossaryReadRepository>();
        services.AddScoped<ICompetitionReadRepository, CompetitionReadRepository>();
        services.AddScoped<IKumiteReadRepository, KumiteReadRepository>();
        services.AddScoped<ISearchIndexSource, SearchIndexSource>();

        // Fase 4: fluxo editorial e usuários.
        services.AddScoped<IEditorialStore, EditorialStore>();
        services.AddScoped<IPendingCheckReader, PendingCheckReader>();
        services.AddScoped<IUserDirectory, UserDirectory>();
        services.AddScoped<Application.Features.Organizations.IOrganizationRepository, OrganizationRepository>();
        services.AddSingleton<IContentCache, ContentCache>();

        return services;
    }

    /// <summary>Cria o banco e carrega o conteúdo inicial, se ainda não existir.</summary>
    public static async Task InitializeDatabaseAsync(this IServiceProvider services, CancellationToken cancellationToken = default)
    {
        await using var scope = services.CreateAsyncScope();
        var factory = scope.ServiceProvider.GetRequiredService<IDbContextFactory<KaratepediaDbContext>>();
        await using var db = await factory.CreateDbContextAsync(cancellationToken);
        await DataSeeder.SeedAsync(db, cancellationToken);
    }
}
