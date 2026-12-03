using BankFlow.Application.Tickets;
using BankFlow.Application.Tickets.DTOs;
using BankFlow.Domain.Entities;
using BankFlow.Domain.Enums;
using BankFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BankFlow.Infrastructure.Services;

public class TicketService : ITicketService
{
    private readonly BankFlowDbContext _context;

    public TicketService(BankFlowDbContext context)
    {
        _context = context;
    }

    public async Task<TicketResponse> CreateTicketAsync(
        Guid customerId, CreateTicketRequest request)
    {
        var ticket = new SupportTicket
        {
            CustomerId = customerId,
            TicketNumber = "TKT-" + Guid.NewGuid().ToString("N")[..8].ToUpper(),
            Subject = request.Subject,
            Description = request.Description,
            Status = TicketStatus.Open,
            Priority = TicketPriority.Medium
        };

        _context.SupportTickets.Add(ticket);
        await _context.SaveChangesAsync();

        return MapToResponse(ticket);
    }

    public async Task<List<TicketResponse>> GetMyTicketsAsync(
        Guid customerId)
    {
        var tickets = await _context.SupportTickets
            .Where(t => t.CustomerId == customerId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();

        return tickets.Select(MapToResponse).ToList();
    }

    public async Task<List<TicketResponse>> GetAllTicketsAsync()
    {
        var tickets = await _context.SupportTickets
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();

        return tickets.Select(MapToResponse).ToList();
    }

    public async Task<TicketResponse?> UpdateTicketAsync(
        Guid ticketId, Guid agentId, UpdateTicketRequest request)
    {
        var ticket = await _context.SupportTickets
            .FirstOrDefaultAsync(t => t.Id == ticketId);

        if (ticket == null)
            return null;

        var agentExists = await _context.Users.AnyAsync(u =>
            u.Id == agentId && u.Role == UserRole.Agent && u.IsActive);

        if (!agentExists)
            throw new InvalidOperationException("Active agent not found.");

        if (ticket.AssignedAgentId != null &&
            ticket.AssignedAgentId != agentId)
            throw new InvalidOperationException(
                "This ticket is assigned to another agent.");

        if (!Enum.IsDefined(request.Status) ||
            !Enum.IsDefined(request.Priority))
            throw new InvalidOperationException(
                "Invalid ticket status or priority.");

        ticket.AssignedAgentId = agentId;
        ticket.Status = request.Status;
        ticket.Priority = request.Priority;
        ticket.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToResponse(ticket);
    }

    private static TicketResponse MapToResponse(SupportTicket ticket)
    {
        return new TicketResponse
        {
            Id = ticket.Id,
            TicketNumber = ticket.TicketNumber,
            Subject = ticket.Subject,
            Description = ticket.Description,
            Status = ticket.Status,
            Priority = ticket.Priority,
            CreatedAt = ticket.CreatedAt,
            AssignedAgentId = ticket.AssignedAgentId
        };
    }
}
