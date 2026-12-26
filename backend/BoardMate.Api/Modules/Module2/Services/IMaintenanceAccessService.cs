namespace BoardMate.Api.Modules.Module2.Services;

public interface IMaintenanceAccessService
{
    Task<bool> CanCreateRequestAsync(
        string studentId,
        Guid propertyId,
        Guid? roomId);

    Task<List<Guid>> GetOwnedPropertyIdsAsync(
        string ownerId);

    Task<bool> IsPropertyOwnerAsync(
        string ownerId,
        Guid propertyId);
}