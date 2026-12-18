using Karatepedia.Application;
using Karatepedia.Infrastructure;
using Karatepedia.Web;
using Karatepedia.Web.Components;
using Karatepedia.Web.Security;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

builder.Services.AddApplication();
builder.Services.AddKaratepediaIdentity();
builder.Services.AddInfrastructure(
    builder.Configuration.GetConnectionString("Karatepedia") ?? "Data Source=karatepedia.db");

var app = builder.Build();

await app.Services.InitializeDatabaseAsync();
await app.Services.InitializeIdentityAsync();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/erro", createScopeForErrors: true);
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.UseStatusCodePagesWithReExecute("/nao-encontrado");
app.UseAntiforgery();

app.MapStaticAssets();
app.MapSeoEndpoints();
app.MapAccountEndpoints();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

await app.RunAsync();
