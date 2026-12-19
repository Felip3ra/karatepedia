using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using Karatepedia.Application.Features.Chat;
using Microsoft.Extensions.Logging;

namespace Karatepedia.Infrastructure.Chat;

/// <summary>
/// Configuração do modelo do chat (seção "Chat"). Serve qualquer provedor com a API de chat no formato da OpenAI,
/// como Google Gemini, Groq, OpenRouter ou um Ollama local. A chave nunca vai para o appsettings versionado:
/// use user-secrets ou a variável de ambiente Chat__ApiKey.
/// </summary>
public sealed record ChatModelOptions(string? BaseUrl, string? Model, string? ApiKey)
{
    public static ChatModelOptions None { get; } = new(null, null, null);

    public bool IsConfigured => Uri.TryCreate(BaseUrl, UriKind.Absolute, out _) && !string.IsNullOrWhiteSpace(Model);
}

/// <summary>Chama POST {BaseUrl}/chat/completions. Qualquer falha vira nulo, e o chat responde só com os trechos.</summary>
internal sealed class OpenAiCompatibleChatModel(ChatModelOptions options, ILogger<OpenAiCompatibleChatModel> logger) : IChatModel
{
    private static readonly HttpClient Http = new(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(5) })
    {
        Timeout = TimeSpan.FromSeconds(30),
    };

    public bool IsConfigured => options.IsConfigured;

    public async Task<string?> CompleteAsync(string instructions, IReadOnlyList<ChatTurn> conversation, CancellationToken cancellationToken)
    {
        if (!IsConfigured)
        {
            return null;
        }

        var messages = new List<Message> { new("system", instructions) };
        messages.AddRange(conversation.Select(t => new Message(t.Role == ChatRole.User ? "user" : "assistant", t.Text)));

        using var request = new HttpRequestMessage(HttpMethod.Post, $"{options.BaseUrl!.TrimEnd('/')}/chat/completions")
        {
            Content = JsonContent.Create(new Request(options.Model!, messages, Temperature: 0.2, MaxTokens: 700)),
        };
        if (!string.IsNullOrWhiteSpace(options.ApiKey))
        {
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", options.ApiKey);
        }

        try
        {
            using var response = await Http.SendAsync(request, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("O modelo do chat respondeu {Status}.", (int)response.StatusCode);
                return null;
            }

            var body = await response.Content.ReadFromJsonAsync<Response>(cancellationToken);
            return body?.Choices is { Count: > 0 } choices ? choices[0].Message?.Content : null;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or System.Text.Json.JsonException)
        {
            if (cancellationToken.IsCancellationRequested)
            {
                throw;
            }

            logger.LogWarning(ex, "Falha ao chamar o modelo do chat.");
            return null;
        }
    }

    private sealed record Message(
        [property: JsonPropertyName("role")] string Role,
        [property: JsonPropertyName("content")] string Content);

    private sealed record Request(
        [property: JsonPropertyName("model")] string Model,
        [property: JsonPropertyName("messages")] IReadOnlyList<Message> Messages,
        [property: JsonPropertyName("temperature")] double Temperature,
        [property: JsonPropertyName("max_tokens")] int MaxTokens);

    private sealed record Response([property: JsonPropertyName("choices")] IReadOnlyList<Choice>? Choices);

    private sealed record Choice([property: JsonPropertyName("message")] ResponseMessage? Message);

    private sealed record ResponseMessage([property: JsonPropertyName("content")] string? Content);
}
