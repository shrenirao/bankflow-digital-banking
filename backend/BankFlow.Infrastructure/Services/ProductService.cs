using BankFlow.Application.Products;
using BankFlow.Application.Products.DTOs;
using BankFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BankFlow.Infrastructure.Services;

public class ProductService : IProductService
{
    private readonly BankFlowDbContext _context;

    public ProductService(BankFlowDbContext context)
    {
        _context = context;
    }

    public async Task<List<ProductResponse>> GetAllProductsAsync()
    {
        return await _context.Products
            .Where(p => p.IsActive)
            .Select(p => new ProductResponse
            {
                Id = p.Id,
                Name = p.Name,
                ProductType = p.ProductType,
                Description = p.Description
            })
            .ToListAsync();
    }

    public async Task<ProductResponse?> GetProductByIdAsync(Guid id)
    {
        return await _context.Products
            .Where(p => p.Id == id && p.IsActive)
            .Select(p => new ProductResponse
            {
                Id = p.Id,
                Name = p.Name,
                ProductType = p.ProductType,
                Description = p.Description
            })
            .FirstOrDefaultAsync();
    }
}