using System;
using System.Collections.Generic;
using System.Collections.Concurrent;
using System.IO;
using System.Linq;
using System.Text.Json;
using Microsoft.AspNetCore.SignalR;
using AuctionSystem.Hubs;
using AuctionSystem; 
using AuctionSystem.Interfaces;
using AuctionSystem.Models;
namespace AuctionSystem.Services
{
    public class AuctionService : IAuctionService
    {
        private readonly string _filePath = "Data/auctions.json";
        private static ConcurrentDictionary<int, Auction> _auctions = new();
        private readonly object _bidLock = new();
        private readonly IHubContext<AuctionHub> _hubContext;

        public AuctionService(IHubContext<AuctionHub> hubContext)
        {
            _hubContext = hubContext;
            LoadData();
        }

        private void LoadData()
{
    try
    {
        if (File.Exists(_filePath))
        {
            var json = File.ReadAllText(_filePath);
            var list = JsonSerializer.Deserialize<List<Auction>>(json);
            if (list != null)
            {
                foreach (var item in list) 
                {
                    // כאן האיפוס קורה רק פעם אחת כשהשרת עולה!
                    item.EndTime = DateTime.Now.AddMinutes(10); 
                    item.IsClosed = false;
                    _auctions[item.Id] = item;
                }
                SaveData();
            }
        }
        else { /* לוגיקה ליצירת נתונים ראשוניים במידה ואין קובץ */ }
    }
    catch (Exception ex) { Console.WriteLine(ex.Message); }
}

        public void SaveData()
        {
            try
            {
                var options = new JsonSerializerOptions { WriteIndented = true };
                var json = JsonSerializer.Serialize(_auctions.Values, options);
                string directory = Path.GetDirectoryName(_filePath);
                if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory)) 
                    Directory.CreateDirectory(directory);
                
                File.WriteAllText(_filePath, json);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error saving data: {ex.Message}");
            }
        }

        public IEnumerable<Auction> GetAuctions() => _auctions.Values;

        public Auction GetAuctionById(int id) => _auctions.TryGetValue(id, out var a) ? a : null;

        public (bool Success, string Message) PlaceBid(int id, decimal amount, string user)
        {
            lock (_bidLock)
            {
                if (!_auctions.TryGetValue(id, out var auction)) 
                    return (false, "המכירה לא נמצאה");

                if (auction.IsClosed || DateTime.Now >= auction.EndTime)
                    return (false, "המכירה כבר נסגרה");

                if (amount <= auction.CurrentPrice)
                    return (false, $"מישהו כבר הציע {auction.CurrentPrice} ₪. נסה שוב סכום גבוה יותר!");

                auction.CurrentPrice = amount;
                auction.HighBidder = user;
                auction.BidHistory.Insert(0, $"{user} הציע {amount} ₪ בשעה {DateTime.Now:HH:mm:ss}");

                SaveData();
                return (true, "ההצעה התקבלה!");
            }
        }
    }
}