using BoardMate.Api.Modules.Module2.Dtos;

namespace BoardMate.Api.Modules.Module2.Services;

public interface IMaintenanceService
{
    Task<MaintenanceRequestResponseDto> CreateRequestAsync(
        string studentId,
        CreateMaintenanceRequestDto dto);

    Task<List<MaintenanceRequestResponseDto>> GetStudentRequestsAsync(
        string studentId);

    Task<List<MaintenanceRequestResponseDto>> GetOwnerRequestsAsync(
        string ownerId);

    Task<MaintenanceRequestResponseDto?> GetRequestByIdAsync(
        Guid requestId,
        string userId);

    Task<MaintenanceRequestResponseDto> UpdateStatusAsync(
        Guid requestId,
        string ownerId,
        UpdateMaintenanceStatusDto dto);

    Task<List<MaintenanceUpdateResponseDto>> GetRequestHistoryAsync(
        Guid requestId,
        string userId);
}