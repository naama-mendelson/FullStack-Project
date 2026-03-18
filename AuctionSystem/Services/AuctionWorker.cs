using Microsoft.AspNetCore.SignalR;
using AuctionSystem.Hubs;
using AuctionSystem.Interfaces;
using AuctionSystem.Models;

namespace AuctionSystem.Services
{
    public class AuctionWorker : BackgroundService
    {
        private readonly IAuctionService _auctionService;
        private readonly IHubContext<AuctionHub> _hubContext;

        // הזרקת התלויות דרך ה-Constructor
        public AuctionWorker(IAuctionService auctionService, IHubContext<AuctionHub> hubContext)
        {
            _auctionService = auctionService;
            _hubContext = hubContext;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            Console.WriteLine("[Worker] Auction Worker is starting...");

            // לולאה שרצה ברקע כל עוד השרת עובד
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    // קבלת רשימת המכירות דרך ה-Service
                    var auctions = _auctionService.GetAuctions();

                    foreach (var auction in auctions)
                    {
                        // בדיקה: האם המכירה פתוחה והזמן שלה עבר?
                        if (!auction.IsClosed && DateTime.Now >= auction.EndTime)
                        {
                            // עדכון הסטטוס לנסגר
                            auction.IsClosed = true;

                            // שמירה לקובץ דרך ה-Service (Persistence)
                            _auctionService.SaveData();

                            // עדכון כל הלקוחות המחוברים ב-SignalR (זמן אמת)
                            await _hubContext.Clients.All.SendAsync("UpdateAuction", auction, stoppingToken);

                            Console.WriteLine($"[Worker] Auction {auction.Id} ({auction.ItemName}) has been closed successfully.");
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Worker Error] Something went wrong: {ex.Message}");
                }

                // המתנה של 5 שניות בין בדיקה לבדיקה כדי לא להעמיס על המעבד
                await Task.Delay(5000, stoppingToken);
            }
        }
    }
}