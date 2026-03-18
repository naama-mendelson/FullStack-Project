using AuctionSystem.Models;

namespace AuctionSystem.Interfaces
{
    public interface IAuctionService
    {
        IEnumerable<Auction> GetAuctions();
        Auction? GetAuctionById(int id);
        (bool Success, string Message) PlaceBid(int id, decimal amount, string user);
        void SaveData();
    }
}