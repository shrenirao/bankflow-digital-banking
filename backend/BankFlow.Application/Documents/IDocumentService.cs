using BankFlow.Application.Documents.DTOs;

namespace BankFlow.Application.Documents;

public interface IDocumentService
{
    Task<DocumentResponse?> UploadDocumentAsync(
        Guid customerId,
        Guid applicationId,
        UploadDocumentRequest request);
    Task<List<DocumentResponse>> GetAllDocumentsAsync();

Task<DocumentResponse?> ReviewDocumentAsync(
    Guid documentId,
    Guid adminId,
    ReviewDocumentRequest request);
}