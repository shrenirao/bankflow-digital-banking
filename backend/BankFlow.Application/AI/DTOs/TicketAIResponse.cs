namespace BankFlow.Application.AI.DTOs;

public class TicketAIResponse
{
    public string Summary { get; set; } = string.Empty;

    public string Sentiment { get; set; } = string.Empty;

    public string SuggestedResponse { get; set; } = string.Empty;

    public string NextBestAction { get; set; } = string.Empty;
}