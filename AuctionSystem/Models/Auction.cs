namespace AuctionSystem.Models
{
    public class Auction
    {
        public int Id { get; set; }
        public string ItemName { get; set; } = string.Empty; // ערך ריק כברירת מחדל
        public decimal CurrentPrice { get; set; }
        public string? HighBidder { get; set; } // יכול להיות null אם אין מציע
        public DateTime EndTime { get; set; }
        public bool IsClosed { get; set; }
        public List<string> BidHistory { get; set; } = new List<string>();
    }
}