using System.Security.Claims;
using BankFlow.Application.Documents;
using BankFlow.Application.Documents.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BankFlow.API.Controllers;

[ApiController]
[Route("api/applications/{applicationId:guid}/documents")]
[Authorize(Roles = "Customer")]
public class DocumentsController : ControllerBase
{
    private readonly IDocumentService _documentService;

    public DocumentsController(IDocumentService documentService)
    {
        _documentService = documentService;
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<IActionResult> UploadDocument(
        Guid applicationId,
        [FromForm] UploadDocumentRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var customerId))
            return Unauthorized();

        try
        {
            var result = await _documentService.UploadDocumentAsync(
                customerId, applicationId, request);

            if (result == null)
                return NotFound(new
                {
                    message = "Application not found."
                });

            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}