using BankFlow.Application.AI.DTOs;

namespace BankFlow.Application.AI;

public interface IAssistantService
{
    Task<TicketAIResponse> AnalyzeTicketAsync(
        Guid ticketId,
        Guid agentId
    );
}