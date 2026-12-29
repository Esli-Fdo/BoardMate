using BoardMate.Api.Modules.Module4.Dtos;

namespace BoardMate.Api.Modules.Module4.Services;

 // Contract for review business logic. Enables dependency injection and unit testing with mocks.
public interface IReviewService
{
    Task<ServiceResult<PropertyReviewsResponseDto>> GetPropertyReviewsAsync(
        int propertyId,
        bool verifiedOnly,
        int page,
        int pageSize);

    Task<ServiceResult<ReviewDto>> GetReviewByIdAsync(int reviewId);

    Task<ServiceResult<ReviewDto>> CreateReviewAsync(int propertyId, CreateReviewDto dto);

    Task<ServiceResult<ReviewDto>> AddOwnerReplyAsync(int reviewId, OwnerReplyDto dto);
}