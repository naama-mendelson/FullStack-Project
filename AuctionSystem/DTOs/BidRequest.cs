namespace AuctionSystem.DTOs;

public record BidRequest(int AuctionId, decimal Amount, string UserName);