const MAINTENANCE_ENDPOINT = '/api/maintenance';
const MAX_INTEGER_ID = 2147483647;

// Validate and normalize IDs to match the backend integer type.
function normalizeId(value, fieldName) {
  const isNumericValue =
    typeof value === 'number' ||
    (typeof value === 'string' && /^\d+$/.test(value.trim()));

  const id = isNumericValue ? Number(value) : NaN;

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    id > MAX_INTEGER_ID
  ) {
    throw new Error(
      `${fieldName} must be a positive integer within the supported range.`
    );
  }

  return id;
}

// Create reusable maintenance API functions.
export function createMaintenanceService(apiClient) {
  return {
    // Submit a new maintenance request.
    async createRequest(request) {
      const propertyId = normalizeId(
        request.propertyId,
        'Property ID'
      );

      const formData = new FormData();

      formData.append('PropertyId', String(propertyId));
      formData.append('Title', request.title);
      formData.append('Description', request.description);
      formData.append('Category', request.category);
      formData.append('Priority', request.priority);

      if (
        request.roomId !== null &&
        request.roomId !== undefined &&
        request.roomId !== ''
      ) {
        const roomId = normalizeId(
          request.roomId,
          'Room ID'
        );

        formData.append('RoomId', String(roomId));
      }

      if (request.photo) {
        formData.append('Photo', request.photo);
      }

      const response = await apiClient.post(
        MAINTENANCE_ENDPOINT,
        formData
      );

      return response.data;
    },

    // Retrieve requests belonging to the logged-in student.
    async getStudentRequests() {
      const response = await apiClient.get(
        `${MAINTENANCE_ENDPOINT}/student`
      );

      return response.data;
    },

    // Retrieve requests for properties owned by the logged-in owner.
    async getOwnerRequests() {
      const response = await apiClient.get(
        `${MAINTENANCE_ENDPOINT}/owner`
      );

      return response.data;
    },

    // Retrieve a specific maintenance request.
    async getRequestById(requestId) {
      const id = normalizeId(requestId, 'Request ID');

      const response = await apiClient.get(
        `${MAINTENANCE_ENDPOINT}/${id}`
      );

      return response.data;
    },

    // Allow an authorized owner to update request status.
    async updateStatus(requestId, status, message) {
      const id = normalizeId(requestId, 'Request ID');

      const response = await apiClient.patch(
        `${MAINTENANCE_ENDPOINT}/${id}/status`,
        {
          status,
          message,
        }
      );

      return response.data;
    },

    // Retrieve the status update history.
    async getRequestHistory(requestId) {
      const id = normalizeId(requestId, 'Request ID');

      const response = await apiClient.get(
        `${MAINTENANCE_ENDPOINT}/${id}/history`
      );

      return response.data;
    },

    // Retrieve a protected maintenance photo.
    async getRequestPhoto(requestId) {
      const id = normalizeId(requestId, 'Request ID');

      const response = await apiClient.get(
        `${MAINTENANCE_ENDPOINT}/${id}/photo`,
        {
          responseType: 'blob',
        }
      );

      return response.data;
    },
  };
}