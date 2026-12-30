using BoardMate.Api.Common;
using BoardMate.Api.Modules.Module4.Dtos;
using BoardMate.Api.Modules.Module4.Services;
using Microsoft.AspNetCore.Mvc;

namespace BoardMate.Api.Modules.Module4.Controllers;

// Exposes REST API endpoints for property reviews, multi-criteria ratings, and owner replies.
[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase
{
    private readonly IReviewService _reviewService;

    public ReviewsController(IReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    // GET /api/reviews/property/1?verifiedOnly=false&page=1&pageSize=10
    [HttpGet("property/{propertyId:int}")]
    public async Task<IActionResult> GetByProperty(
        int propertyId,
        [FromQuery] bool verifiedOnly = false, //default false to include all reviews, not just verified stays
        [FromQuery] int page = Module4Constants.DefaultPageNumber,
        [FromQuery] int pageSize = Module4Constants.DefaultPageSize)
    {
        var result = await _reviewService.GetPropertyReviewsAsync(propertyId, verifiedOnly, page, pageSize);

        if (!result.Success || result.Data is null)
            return ToErrorResponse(result);

        return Ok(ApiResponse<PropertyReviewsResponseDto>.Succeeded(result.Data));
    }

    // GET /api/reviews/1
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _reviewService.GetReviewByIdAsync(id);

        if (!result.Success || result.Data is null)
            return ToErrorResponse(result);

        return Ok(ApiResponse<ReviewDto>.Succeeded(result.Data));
    }

    // POST /api/reviews/property/1
    [HttpPost("property/{propertyId:int}")]
    public async Task<IActionResult> Create(int propertyId, [FromBody] CreateReviewDto dto)
    {
        var result = await _reviewService.CreateReviewAsync(propertyId, dto);

        if (!result.Success || result.Data is null)
            return ToErrorResponse(result);

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Data.Id },
            ApiResponse<ReviewDto>.Succeeded(result.Data, result.Message));
    }

    // POST /api/reviews/1/reply
    [HttpPost("{reviewId:int}/reply")]
    public async Task<IActionResult> AddOwnerReply(int reviewId, [FromBody] OwnerReplyDto dto)
    {
        var result = await _reviewService.AddOwnerReplyAsync(reviewId, dto);

        if (!result.Success || result.Data is null)
            return ToErrorResponse(result);

        return Ok(ApiResponse<ReviewDto>.Succeeded(result.Data, result.Message));
    }

    // Helper avoids repeating error formatting across endpoints
    private IActionResult ToErrorResponse<T>(ServiceResult<T> result) =>
        StatusCode(result.StatusCode, ApiResponse<object>.Failed(result.Message ?? "Request failed."));
}