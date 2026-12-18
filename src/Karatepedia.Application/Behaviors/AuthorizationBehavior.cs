using Karatepedia.Application.Abstractions;
using Karatepedia.Domain.Editorial;
using Mediator;

namespace Karatepedia.Application.Behaviors;

/// <summary>
/// Barra, antes do handler, mensagens que exigem papel quando o usuário não o tem.
/// A regra fica na aplicação, não só na interface: nenhuma tela consegue contorná-la.
/// </summary>
public sealed class AuthorizationBehavior<TMessage, TResponse>(ICurrentUser currentUser)
    : IPipelineBehavior<TMessage, TResponse>
    where TMessage : notnull, IMessage
{
    public async ValueTask<TResponse> Handle(
        TMessage message,
        MessageHandlerDelegate<TMessage, TResponse> next,
        CancellationToken cancellationToken)
    {
        if (message is not IRequireRole secured)
        {
            return await next(message, cancellationToken);
        }

        var user = await currentUser.GetAsync(cancellationToken);
        if (user is not null && user.IsInAnyRole(secured.RequiredRoles))
        {
            return await next(message, cancellationToken);
        }

        return ResultFailureFactory.TryCreate<TResponse>(EditorialErrors.Forbidden, out var failure)
            ? failure
            : throw new UnauthorizedAccessException(EditorialErrors.Forbidden.Message);
    }
}
