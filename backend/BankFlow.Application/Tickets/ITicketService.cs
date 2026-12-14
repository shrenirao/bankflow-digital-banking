using BankFlow.Application.Tickets.DTOs;

namespace BankFlow.Application.Tickets;

public interface ITicketService
{
    Task<TicketResponse> CreateTicketAsync(
        Guid customerId, CreateTicketRequest request);

    Task<List<TicketResponse>> GetMyTicketsAsync(Guid customerId);

    Task<List<TicketResponse>> GetAllTicketsAsync();

    Task<TicketResponse?> UpdateTicketAsync(
        Guid ticketId, Guid agentId, UpdateTicketRequest request);
}
