using BankFlow.Application.Products.DTOs;

namespace BankFlow.Application.Products;

public interface IProductService
{
    Task<List<ProductResponse>> GetAllProductsAsync();

    Task<ProductResponse?> GetProductByIdAsync(Guid id);
}