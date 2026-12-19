using Karatepedia.Application;
using Karatepedia.Infrastructure;
using Karatepedia.Web;
using Karatepedia.Web.Components;
using Karatepedia.Web.Localization;
using Karatepedia.Web.Security;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

builder.Services.AddApplication();
builder.Services.AddKaratepediaIdentity();
builder.Services.AddKaratepediaLocalization();
builder.Services.AddInfrastructure(
    builder.Configuration.GetConnectionString("Karatepedia") ?? "Data Source=karatepedia.db",
    new Karatepedia.Infrastructure.Chat.ChatModelOptions(
        builder.Configuration["Chat:BaseUrl"], builder.Configuration["Chat:Model"], builder.Configuration["Chat:ApiKey"]));

var app = builder.Build();

await app.Services.InitializeDatabaseAsync();
await app.Services.InitializeIdentityAsync();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/erro", createScopeForErrors: true);
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.UseRequestLocalization();
app.UseStatusCodePagesWithReExecute("/nao-encontrado");
app.UseAntiforgery();

app.MapStaticAssets();
app.MapSeoEndpoints();
app.MapAccountEndpoints();
app.MapLanguageEndpoint();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

await app.RunAsync();
