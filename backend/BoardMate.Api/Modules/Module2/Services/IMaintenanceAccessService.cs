namespace BoardMate.Api.Modules.Module2.Services;

public interface IMaintenanceAccessService
{
    Task<bool> CanCreateRequestAsync(
        string studentId,
        int propertyId,
        int? roomId);

    Task<List<int>> GetOwnedPropertyIdsAsync(
        string ownerId);

    Task<bool> IsPropertyOwnerAsync(
        string ownerId,
        int propertyId);
}