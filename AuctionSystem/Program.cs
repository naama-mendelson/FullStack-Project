using AuctionSystem.Interfaces; 
using AuctionSystem.Services; 
using AuctionSystem.Hubs;     
using Microsoft.AspNetCore.SignalR;
using AuctionSystem;
using System.Text.Json;
using AuctionSystem.DTOs;

var builder = WebApplication.CreateBuilder(args);

// --- 1. רישום שירותים (Dependency Injection) ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// הגדרת SignalR עם תמיכה ב-camelCase כדי שהאנגולר יזהה את השדות בקלות
builder.Services.AddSignalR()
    .AddJsonProtocol(options => {
        options.PayloadSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

builder.Services.AddSingleton<IAuctionService, AuctionService>();
builder.Services.AddHostedService<AuctionWorker>();

// הגדרת CORS עבור אנגולר (פורט 4200)
builder.Services.AddCors(opt => opt.AddPolicy("AngularPolicy", p => 
    p.AllowAnyHeader()
     .AllowAnyMethod()
     .WithOrigins("http://localhost:4200")
     .AllowCredentials()));

var app = builder.Build();

// --- 2. הגדרת ה-Pipeline ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AngularPolicy");
app.UseHttpsRedirection();

// --- 3. Endpoints (Minimal API) ---

// קבלת כל המכירות
app.MapGet("/api/auctions", (IAuctionService service) => 
    Results.Ok(service.GetAuctions()))
    .WithName("GetAuctions")
    .WithOpenApi();

// הגשת הצעת מחיר ועדכון זמן אמת
app.MapPost("/api/auctions/bid", async (BidRequest request, IAuctionService service, IHubContext<AuctionHub> hub) =>
{
    var (success, message) = service.PlaceBid(request.AuctionId, request.Amount, request.UserName);
    
    if (success)
    {
        // שליפת האובייקט המעודכן מהזיכרון
        var updatedAuction = service.GetAuctionById(request.AuctionId);

        // עדכון קריטי: שליחת כל האובייקט לכל הטאבים המחוברים
        // השם "UpdateAuction" חייב להיות זהה למה שכתוב ב-Service באנגולר
        await hub.Clients.All.SendAsync("UpdateAuction", updatedAuction);
        
        return Results.Ok(new { message });
    }
    return Results.BadRequest(new { message });
})
.WithName("PlaceBid")
.WithOpenApi();

// מיפוי ה-SignalR Hub
app.MapHub<AuctionHub>("/auctionHub");

app.Run();

