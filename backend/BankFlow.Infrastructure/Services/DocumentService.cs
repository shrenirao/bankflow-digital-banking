using BankFlow.Application.Documents;
using BankFlow.Application.Documents.DTOs;
using BankFlow.Domain.Entities;
using BankFlow.Domain.Enums;
using BankFlow.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;


namespace BankFlow.Infrastructure.Services;

public class DocumentService : IDocumentService
{
    private readonly BankFlowDbContext _context;
    private readonly IWebHostEnvironment _environment;
    public async Task<List<DocumentResponse>> GetAllDocumentsAsync()
{
    return await _context.KycDocuments
        .OrderByDescending(d => d.UploadedAt)
        .Select(d => new DocumentResponse
        {
            Id = d.Id,
            ApplicationId = d.ApplicationId,
            FileName = d.FileName,
            DocumentType = d.DocumentType,
            Status = d.Status,
            FileSize = d.FileSize,
            UploadedAt = d.UploadedAt,
            ReviewReason = d.ReviewReason
        })
        .ToListAsync();
}
    public DocumentService(
        BankFlowDbContext context,
        IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }
    public async Task<(byte[] FileBytes, string ContentType, string FileName)?> GetDocumentFileAsync(
    Guid documentId)
{
    var document = await _context.KycDocuments
        .FirstOrDefaultAsync(d => d.Id == documentId);

    if (document == null)
        return null;

    if (!System.IO.File.Exists(document.FilePath))
        return null;

    var fileBytes = await System.IO.File.ReadAllBytesAsync(document.FilePath);

    return (
        fileBytes,
        document.ContentType,
        document.FileName
    );
}
    public async Task<DocumentResponse?> ReviewDocumentAsync(
    Guid documentId,
    Guid adminId,
    ReviewDocumentRequest request)
{
    var document = await _context.KycDocuments
        .FirstOrDefaultAsync(d => d.Id == documentId);

    if (document == null)
        return null;

    if (request.Status != DocumentStatus.Verified &&
        request.Status != DocumentStatus.Rejected)
    {
        throw new InvalidOperationException(
            "Document can only be Verified or Rejected.");
    }

    if (document.Status != DocumentStatus.Pending)
    {
        throw new InvalidOperationException(
            "Only pending documents can be reviewed.");
    }

    document.Status = request.Status;
    document.ReviewReason = request.Reason;

    await _context.SaveChangesAsync();

    return new DocumentResponse
    {
        Id = document.Id,
        ApplicationId = document.ApplicationId,
        FileName = document.FileName,
        DocumentType = document.DocumentType,
        Status = document.Status,
        FileSize = document.FileSize,
        UploadedAt = document.UploadedAt,
        ReviewReason = document.ReviewReason
    };
}

    public async Task<DocumentResponse?> UploadDocumentAsync(
        Guid customerId,
        Guid applicationId,
        UploadDocumentRequest request)
    {
        var application = await _context.Applications
            .FirstOrDefaultAsync(a =>
                a.Id == applicationId &&
                a.CustomerId == customerId);

        if (application == null)
            return null;

        var file = request.File;

        if (file == null || file.Length == 0)
            throw new InvalidOperationException("Please select a file.");

        if (file.Length > 5 * 1024 * 1024)
            throw new InvalidOperationException("File size cannot exceed 5 MB.");

        var allowedTypes = new[] 
        {
            "application/pdf",
            "image/jpeg",
            "image/png"
        };

        if (!allowedTypes.Contains(file.ContentType))
            throw new InvalidOperationException(
                "Only PDF, JPG and PNG files are allowed.");

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png" };

        if (!allowedExtensions.Contains(extension))
            throw new InvalidOperationException("Invalid file extension.");

        var uploadFolder = Path.Combine(
            _environment.ContentRootPath,
            "uploads",
            "kyc");

        Directory.CreateDirectory(uploadFolder);

        var storedFileName = $"{Guid.NewGuid()}{extension}";
        var fullPath = Path.Combine(uploadFolder, storedFileName);

        await using (var stream = new FileStream(fullPath, FileMode.CreateNew))
        {
            await file.CopyToAsync(stream);
        }

        var document = new KycDocument
        {
            ApplicationId = applicationId,
            UploadedBy = customerId,
            FileName = Path.GetFileName(file.FileName),
            StoredFileName = storedFileName,
            FilePath = fullPath,
            ContentType = file.ContentType,
            FileSize = file.Length,
            DocumentType = request.DocumentType,
            Status = DocumentStatus.Pending
        };

        _context.KycDocuments.Add(document);
        await _context.SaveChangesAsync();

        return new DocumentResponse
        {
            Id = document.Id,
            ApplicationId = document.ApplicationId,
            FileName = document.FileName,
            DocumentType = document.DocumentType,
            Status = document.Status,
            FileSize = document.FileSize,
            UploadedAt = document.UploadedAt
        };
    }
}