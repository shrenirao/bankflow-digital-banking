
using System.Security.Claims;
using BankFlow.Application.Documents;
using BankFlow.Application.Documents.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/admin/documents")]
[Authorize(Roles = "Admin")]
public class AdminDocumentsController : ControllerBase
{
    private readonly IDocumentService _documentService;

    public AdminDocumentsController(IDocumentService documentService)
    {
        _documentService = documentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllDocuments()
    {
        var documents = await _documentService.GetAllDocumentsAsync();
        return Ok(documents);
    }

    [HttpGet("{id:guid}/file")]
    public async Task<IActionResult> GetDocumentFile(Guid id)
    {
        var result = await _documentService.GetDocumentFileAsync(id);

        if (result == null)
            return NotFound(new { message = "Document or file not found." });

        return File(
            result.Value.FileBytes,
            result.Value.ContentType,
            result.Value.FileName,
            enableRangeProcessing: true
        );
    }

    [HttpPatch("{id:guid}/review")]
    public async Task<IActionResult> ReviewDocument(
        Guid id,
        ReviewDocumentRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var adminId))
            return Unauthorized();

        try
        {
            var result = await _documentService.ReviewDocumentAsync(
                id, adminId, request);

            if (result == null)
                return NotFound(new { message = "Document not found." });

            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
