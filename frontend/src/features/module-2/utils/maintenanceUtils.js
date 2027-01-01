
 // Maintenance categories match the backend enum values.
export const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Air Conditioning',
  'Furniture',
  'Internet / Wi-Fi',
  'Cleaning',
  'Other',
]

export const PRIORITIES = [
  'Low',
  'Medium',
  'High',
  'Emergency',
]

export const STATUSES = [
  'Open',
  'In Progress',
  'Resolved',
]

// Numeric values match the backend MaintenanceStatus enum.
export const MAINTENANCE_STATUS = Object.freeze({
  OPEN: 0,
  IN_PROGRESS: 1,
  RESOLVED: 2,
})

// Shared validation rules.
export const MAX_TITLE_LENGTH = 150
export const MAX_DESCRIPTION_LENGTH = 2000
export const MAX_UPDATE_MESSAGE_LENGTH = 1000
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024

export const ALLOWED_PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
]

// Convert numeric or named enum values into readable labels.
export function getEnumLabel(labels, value) {
  if (value === null || value === undefined) {
    return 'Unknown'
  }

  const normalize = (text) =>
    String(text).toLowerCase().replace(/[^a-z0-9]/g, '')

  const index = Number(value)

  if (
    String(value).trim() !== '' &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < labels.length
  ) {
    return labels[index]
  }

  return (
    labels.find(
      (label) => normalize(label) === normalize(value)
    ) ?? 'Unknown'
  )
}

// Return only the next permitted maintenance status.
export function getNextStatus(currentStatus) {
  const status = getEnumLabel(STATUSES, currentStatus)

  switch (status) {
    case 'Open':
      return MAINTENANCE_STATUS.IN_PROGRESS

    case 'In Progress':
      return MAINTENANCE_STATUS.RESOLVED

    default:
      return null
  }
}

// Format a date for display.
export function formatDate(value) {
  if (!value) return 'Unknown date'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown date'
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// Format a time for display.
export function formatTime(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Extract data from the standard BoardMate API response.
export function readApiResponse(response) {
  if (!response?.success || response.data == null) {
    throw new Error('Invalid API response.')
  }

  return response.data
}

// Convert HTTP errors into user-friendly messages.
export function getErrorMessage(error, fallbackMessage) {
  const status = error?.response?.status

  switch (status) {
    case 400:
      return 'Please check the information you entered.'

    case 401:
      return 'Your session has expired. Please sign in again.'

    case 403:
      return 'You do not have permission for this request.'

    case 404:
      return 'The requested information was not found.'

    case 409:
      return 'This request may have changed. Refresh and try again.'

    case 413:
      return 'The uploaded photo is too large.'

    default:
      return fallbackMessage
  }
}
