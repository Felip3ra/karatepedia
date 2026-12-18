using FluentValidation;
using Karatepedia.Application.Behaviors;
using Karatepedia.Application.Features.Roulette;
using Microsoft.Extensions.DependencyInjection;

namespace Karatepedia.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediator(options =>
        {
            options.ServiceLifetime = ServiceLifetime.Scoped;
            // A ordem importa: log -> autorização -> validação -> cache -> handler.
            options.PipelineBehaviors =
            [
                typeof(LoggingBehavior<,>),
                typeof(AuthorizationBehavior<,>),
                typeof(ValidationBehavior<,>),
                typeof(CachingBehavior<,>),
            ];
        });

        services.AddSingleton(TimeProvider.System);
        services.AddScoped<Features.Organizations.OrganizationAccess>();
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly, includeInternalTypes: true);

        // Estratégias de sorteio da roleta (OCP: um modo novo é só uma classe nova).
        services.AddSingleton<IKataDrawStrategy, SimpleDrawStrategy>();
        services.AddSingleton<IKataDrawStrategy, NoRepeatDrawStrategy>();
        services.AddSingleton<IKataDrawStrategy, SequenceDrawStrategy>();
        services.AddSingleton<IKataDrawStrategy, WeightedDrawStrategy>();
        services.AddSingleton<IKataDrawStrategy, CompetitionDrawStrategy>();

        return services;
    }
}
