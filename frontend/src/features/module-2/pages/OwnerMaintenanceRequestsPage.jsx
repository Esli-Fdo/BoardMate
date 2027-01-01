
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronRight,
  ClipboardList,
  Clock,
  CheckCircle2,
  Building2,
  X,
} from 'lucide-react'

import {
  SummaryCard,
  StatusBadge,
  PriorityBadge,
  RequestHistory,
} from '../components/MaintenanceComponents'

import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  MAINTENANCE_STATUS,
  MAX_UPDATE_MESSAGE_LENGTH,
  getEnumLabel,
  getNextStatus,
  formatDate,
  formatTime,
  readApiResponse,
  getErrorMessage,
} from '../utils/maintenanceUtils'

import {
  createMaintenanceService,
} from '../services/maintenanceService'

// Sample records for development testing only.
const PREVIEW_REQUESTS = [
  {
    id: 'preview-1',
    studentId: 'preview-student-1',
    propertyId: 'preview-property-1',
    propertyName: 'Green View Residence',
    unit: 'Studio #2B',
    title: 'Leaking tap in bathroom',
    description: 'Water is leaking under the washbasin.',
    category: 0,
    priority: 1,
    status: MAINTENANCE_STATUS.OPEN,
    createdAt: '2026-12-28T09:00:00+05:30',
    imagePath: null,
    updates: [
      {
        id: 'update-1',
        status: MAINTENANCE_STATUS.OPEN,
        message: 'Maintenance request submitted.',
        createdAt: '2026-12-28T09:00:00+05:30',
      },
    ],
  },
  {
    id: 'preview-2',
    studentId: 'preview-student-2',
    propertyId: 'preview-property-1',
    propertyName: 'Green View Residence',
    unit: 'Room #3A',
    title: 'AC not working',
    description: 'The air conditioner is blowing warm air.',
    category: 2,
    priority: 2,
    status: MAINTENANCE_STATUS.IN_PROGRESS,
    createdAt: '2026-12-27T10:00:00+05:30',
    imagePath: null,
    updates: [
      {
        id: 'update-2',
        status: MAINTENANCE_STATUS.OPEN,
        message: 'Maintenance request submitted.',
        createdAt: '2026-12-27T10:00:00+05:30',
      },
      {
        id: 'update-3',
        status: MAINTENANCE_STATUS.IN_PROGRESS,
        message: 'Technician scheduled for inspection.',
        createdAt: '2026-12-27T12:00:00+05:30',
      },
    ],
  },
  {
    id: 'preview-3',
    studentId: 'preview-student-3',
    propertyId: 'preview-property-2',
    propertyName: 'Campus View Annex',
    unit: 'Room #1',
    title: 'Broken study chair',
    description: 'The chair wheel needs replacement.',
    category: 3,
    priority: 0,
    status: MAINTENANCE_STATUS.RESOLVED,
    createdAt: '2026-12-26T08:00:00+05:30',
    resolvedAt: '2026-12-27T10:00:00+05:30',
    imagePath: null,
    updates: [
      {
        id: 'update-4',
        status: MAINTENANCE_STATUS.OPEN,
        message: 'Maintenance request submitted.',
        createdAt: '2026-12-26T08:00:00+05:30',
      },
      {
        id: 'update-5',
        status: MAINTENANCE_STATUS.IN_PROGRESS,
        message: 'Replacement wheel ordered.',
        createdAt: '2026-12-26T12:00:00+05:30',
      },
      {
        id: 'update-6',
        status: MAINTENANCE_STATUS.RESOLVED,
        message: 'Chair repaired successfully.',
        createdAt: '2026-12-27T10:00:00+05:30',
      },
    ],
  },
]

const ALL_FILTER = 'All'

const INPUT_STYLE =
  'w-full rounded-control border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none'

// Retrieve and display an authorized maintenance photo.
function OwnerRequestPhoto({ service, requestId }) {
  const [photoUrl, setPhotoUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl = ''

    async function loadPhoto() {
      try {
        const photo = await service.getRequestPhoto(requestId)

        if (!(photo instanceof Blob) || photo.size === 0) {
          throw new Error('Invalid photo.')
        }

        if (active) {
          objectUrl = URL.createObjectURL(photo)
          setPhotoUrl(objectUrl)
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, 'Unable to load the photo.')
          )
        }
      }
    }

    loadPhoto()

    return () => {
      active = false

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [service, requestId])

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )
  }

  if (!photoUrl) {
    return (
      <p className="text-sm text-muted">
        Loading photo...
      </p>
    )
  }

  return (
    <img
      src={photoUrl}
      alt="Reported maintenance issue"
      className="max-h-64 max-w-full rounded-xl border border-line object-contain"
    />
  )
}

// Display request details and manage permitted status updates.
function OwnerRequestDetails({
  request,
  service,
  isPreview,
  onUpdated,
  onClose,
}) {
  const [history, setHistory] = useState(
    isPreview ? request.updates ?? [] : []
  )

  const [historyLoading, setHistoryLoading] =
    useState(!isPreview)

  const [historyError, setHistoryError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const nextStatus = getNextStatus(request.status)

  // Reload history when the selected request status changes.
  useEffect(() => {
    if (!service) return

    let active = true

    async function loadHistory() {
      try {
        const response =
          await service.getRequestHistory(request.id)

        const data = readApiResponse(response)

        if (!Array.isArray(data)) {
          throw new Error('Invalid history data.')
        }

        if (active) {
          setHistory(
            [...data].sort(
              (a, b) =>
                new Date(a.createdAt) -
                new Date(b.createdAt)
            )
          )

          setHistoryError('')
        }
      } catch (err) {
        if (active) {
          setHistoryError(
            getErrorMessage(
              err,
              'Unable to load resolution history.'
            )
          )
        }
      } finally {
        if (active) {
          setHistoryLoading(false)
        }
      }
    }

    loadHistory()

    return () => {
      active = false
    }
  }, [service, request.id, request.status])

  // Submit only the next permitted status and a required note.
  async function handleStatusUpdate(event) {
    event.preventDefault()

    if (submitting || nextStatus === null) return

    const trimmedMessage = message.trim()

    if (!trimmedMessage) {
      setError('Please enter a progress note.')
      return
    }

    if (trimmedMessage.length > MAX_UPDATE_MESSAGE_LENGTH) {
      setError('The progress note is too long.')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      let updatedRequest

      if (isPreview) {
        const now = new Date().toISOString()

        const update = {
          id: crypto.randomUUID(),
          status: nextStatus,
          message: trimmedMessage,
          createdAt: now,
        }

        const updatedHistory = [...history, update]

        updatedRequest = {
          ...request,
          status: nextStatus,
          updatedAt: now,
          resolvedAt:
            nextStatus === MAINTENANCE_STATUS.RESOLVED
              ? now
              : null,
          updates: updatedHistory,
        }

        setHistory(updatedHistory)
      } else {
        const response = await service.updateStatus(
          request.id,
          nextStatus,
          trimmedMessage
        )

        updatedRequest = readApiResponse(response)

        if (updatedRequest.id !== request.id) {
          throw new Error('Invalid update response.')
        }

        setHistoryLoading(true)
      }

      onUpdated(updatedRequest)
      setMessage('')
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'The update could not be confirmed. Refresh the requests before trying again.'
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-request-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-line bg-white p-6 shadow-xl">

        {/* Request header */}
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div className="min-w-0">
            <h2
              id="owner-request-title"
              className="break-words text-lg font-bold text-ink"
            >
              {request.title}
            </h2>

            <p className="mt-1 break-words text-sm text-muted">
              {request.propertyName || request.propertyId}
              {' · '}
              {request.unit || request.roomId || 'Property-wide'}
            </p>

            <p className="mt-1 text-xs text-muted">
              Submitted on {formatDate(request.createdAt)}
              {' at '}
              {formatTime(request.createdAt)}
            </p>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close request details"
            className="shrink-0 text-muted hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 space-y-5">

          {/* Request status and priority */}
          <div className="flex flex-wrap gap-3">
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">
              Category
            </h3>

            <p className="mt-1 text-sm text-muted">
              {getEnumLabel(CATEGORIES, request.category)}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-ink">
              Description
            </h3>

            <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-warm/40 p-3 text-sm text-muted">
              {request.description}
            </p>
          </div>

          {/* Protected maintenance photo */}
          {service && request.imagePath && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink">
                Attached Photo
              </h3>

              <OwnerRequestPhoto
                key={request.id}
                service={service}
                requestId={request.id}
              />
            </div>
          )}

          {/* Owner status update form */}
          {nextStatus !== null ? (
            <form
              onSubmit={handleStatusUpdate}
              className="space-y-3 rounded-xl border border-line p-4"
            >
              <h3 className="font-bold text-ink">
                Update Request Status
              </h3>

              <div className="flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge status={request.status} />

                <span className="text-muted">→</span>

                <StatusBadge status={nextStatus} />
              </div>

              <label
                htmlFor="progress-note"
                className="block text-sm font-semibold text-ink"
              >
                Progress Note
              </label>

              <textarea
                id="progress-note"
                rows={4}
                required
                disabled={submitting}
                maxLength={MAX_UPDATE_MESSAGE_LENGTH}
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                placeholder="Describe the work completed or the next repair action..."
                className={INPUT_STYLE}
              />

              <p className="text-right text-xs text-muted">
                {message.length} / {MAX_UPDATE_MESSAGE_LENGTH}
              </p>

              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !message.trim()}
                className="w-full rounded-control bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? 'Updating...'
                  : nextStatus === MAINTENANCE_STATUS.IN_PROGRESS
                    ? 'Start Repair'
                    : 'Mark as Resolved'}
              </button>
            </form>
          ) : (
            <div className="rounded-xl bg-warm/40 p-4 text-sm">
              {getEnumLabel(STATUSES, request.status) === 'Resolved'
                ? 'This request has been resolved.'
                : 'No valid status update is available.'}
            </div>
          )}

          {/* Complete resolution history */}
          <div className="border-t border-line pt-4">
            <h3 className="mb-4 font-bold text-ink">
              Resolution Timeline
            </h3>

            <RequestHistory
              history={history}
              loading={historyLoading}
              error={historyError}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-line pt-4">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-control border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-warm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// Connect the page to the authenticated API client.
export default function OwnerMaintenanceRequestsPage({
  apiClient,
  ownerId,
}) {
  const service = useMemo(
    () =>
      apiClient
        ? createMaintenanceService(apiClient)
        : null,
    [apiClient]
  )

  const isPreview =
    import.meta.env.DEV &&
    !apiClient &&
    !ownerId

  if (!isPreview && (!service || !ownerId)) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6">
        <h1 className="text-xl font-bold text-ink">
          Maintenance Management
        </h1>

        <p className="mt-2 text-sm text-muted">
          A connected owner account is required to access
          maintenance requests.
        </p>
      </div>
    )
  }

  return (
    <OwnerMaintenance
      key={isPreview ? 'preview' : ownerId}
      service={service}
      isPreview={isPreview}
    />
  )
}

// Manage the owner's request list, filters and statistics.
function OwnerMaintenance({ service, isPreview }) {
  const [requests, setRequests] = useState(
    isPreview ? PREVIEW_REQUESTS : []
  )

  const [statusFilter, setStatusFilter] =
    useState(ALL_FILTER)

  const [priorityFilter, setPriorityFilter] =
    useState(ALL_FILTER)

  const [propertyFilter, setPropertyFilter] =
    useState(ALL_FILTER)

  const [selectedRequestId, setSelectedRequestId] =
    useState(null)

  const [loading, setLoading] = useState(!isPreview)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState('')
  const [refreshCount, setRefreshCount] = useState(0)

  // Retrieve requests belonging to the authenticated owner.
  useEffect(() => {
    if (!service) return

    let active = true

    async function loadRequests() {
      try {
        const response = await service.getOwnerRequests()
        const data = readApiResponse(response)

        if (!Array.isArray(data)) {
          throw new Error('Invalid maintenance data.')
        }

        if (active) {
          setRequests(data)
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(
              err,
              'Unable to load maintenance requests.'
            )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadRequests()

    return () => {
      active = false
    }
  }, [service, refreshCount])

  // Remove temporary success notifications.
  useEffect(() => {
    if (!notification) return

    const timer = setTimeout(
      () => setNotification(''),
      3500
    )

    return () => clearTimeout(timer)
  }, [notification])

  // Generate property options without duplicate IDs.
  const properties = useMemo(() => {
    const propertyMap = new Map()

    requests.forEach((request) => {
      propertyMap.set(
        request.propertyId,
        request.propertyName || request.propertyId
      )
    })

    return Array.from(
      propertyMap,
      ([id, name]) => ({ id, name })
    )
  }, [requests])

  // Apply all selected filters.
  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const status = getEnumLabel(
        STATUSES,
        request.status
      )

      const priority = getEnumLabel(
        PRIORITIES,
        request.priority
      )

      return (
        (statusFilter === ALL_FILTER ||
          status === statusFilter) &&
        (priorityFilter === ALL_FILTER ||
          priority === priorityFilter) &&
        (propertyFilter === ALL_FILTER ||
          String(request.propertyId) === propertyFilter)
      )
    })
  }, [
    requests,
    statusFilter,
    priorityFilter,
    propertyFilter,
  ])

  // Calculate ticket counts from the current request list.
  const stats = useMemo(() => {
    const countByStatus = (status) =>
      requests.filter(
        (request) =>
          getEnumLabel(STATUSES, request.status) === status
      ).length

    return {
      open: countByStatus('Open'),
      inProgress: countByStatus('In Progress'),
      resolved: countByStatus('Resolved'),
    }
  }, [requests])

  const selectedRequest = requests.find(
    (request) => request.id === selectedRequestId
  )

  // Replace the updated request without mutating state.
  function handleRequestUpdated(updatedRequest) {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === updatedRequest.id
          ? { ...request, ...updatedRequest }
          : request
      )
    )

    setNotification(
      isPreview
        ? 'Preview updated. No changes were sent to the server.'
        : 'Maintenance request updated successfully.'
    )
  }

  function handleRefresh() {
    setLoading(true)
    setError('')
    setSelectedRequestId(null)
    setRefreshCount((previous) => previous + 1)
  }

  function resetFilters() {
    setStatusFilter(ALL_FILTER)
    setPriorityFilter(ALL_FILTER)
    setPropertyFilter(ALL_FILTER)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 md:py-6">

      {/* Success notification */}
      {notification && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-xl"
        >
          <CheckCircle2 size={18} />
          {notification}
        </div>
      )}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-muted"
      >
        <Link
          to="/owner/dashboard"
          className="hover:text-primary"
        >
          Home
        </Link>

        <ChevronRight size={14} />

        <span className="font-medium text-ink">
          Maintenance Management
        </span>
      </nav>

      {/* Page header */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink md:text-3xl">
            Maintenance Management
          </h1>

          <p className="mt-1 text-sm text-muted">
            Manage maintenance issues and track repairs
            across your properties.
          </p>
        </div>

        {!isPreview && (
          <button
            type="button"
            disabled={loading}
            onClick={handleRefresh}
            className="rounded-control border border-line px-4 py-2 text-sm font-semibold text-primary disabled:opacity-50"
          >
            {error ? 'Try Again' : 'Refresh Requests'}
          </button>
        )}
      </div>

      {isPreview && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Development preview — Sample requests only.
          Updates are not saved to the server.
          Refreshing the page clears your changes.
        </div>
      )}

      {loading && (
        <p role="status" className="mt-6 text-sm text-muted">
          Loading maintenance requests...
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          {/* Summary cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Open Requests"
              value={stats.open}
              description="awaiting action"
              icon={ClipboardList}
              iconStyle="bg-amber-50 text-amber-600"
            />

            <SummaryCard
              title="In Progress"
              value={stats.inProgress}
              description="being repaired"
              icon={Clock}
              iconStyle="bg-blue-50 text-blue-600"
            />

            <SummaryCard
              title="Resolved"
              value={stats.resolved}
              description="completed"
              icon={CheckCircle2}
              iconStyle="bg-teal-50 text-teal-600"
            />
          </div>

          {/* Request filters */}
          <div className="mt-6 rounded-2xl border border-line bg-white p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="property-filter"
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  Property
                </label>

                <select
                  id="property-filter"
                  value={propertyFilter}
                  onChange={(event) =>
                    setPropertyFilter(event.target.value)
                  }
                  className={INPUT_STYLE}
                >
                  <option value={ALL_FILTER}>
                    All Properties
                  </option>

                  {properties.map((property) => (
                    <option
                      key={property.id}
                      value={property.id}
                    >
                      {property.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="status-filter"
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  Status
                </label>

                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  className={INPUT_STYLE}
                >
                  <option value={ALL_FILTER}>
                    All Statuses
                  </option>

                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="priority-filter"
                  className="mb-1 block text-xs font-semibold text-muted"
                >
                  Priority
                </label>

                <select
                  id="priority-filter"
                  value={priorityFilter}
                  onChange={(event) =>
                    setPriorityFilter(event.target.value)
                  }
                  className={INPUT_STYLE}
                >
                  <option value={ALL_FILTER}>
                    All Priorities
                  </option>

                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 text-xs font-bold text-primary hover:underline"
            >
              Reset Filters
            </button>
          </div>

          {/* Maintenance request table */}
          <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="border-b border-line bg-warm/40 text-muted">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Issue</th>
                    <th className="p-4">Property &amp; Unit</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {filteredRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="hover:bg-warm/20"
                    >
                      <td className="whitespace-nowrap p-4">
                        <p className="font-semibold text-ink">
                          {formatDate(request.createdAt)}
                        </p>

                        <p className="mt-1 text-muted">
                          {formatTime(request.createdAt)}
                        </p>
                      </td>

                      <td className="max-w-xs p-4">
                        <p className="break-words font-bold text-ink">
                          {request.title}
                        </p>

                        <p className="mt-1 line-clamp-1 text-muted">
                          {request.description}
                        </p>
                      </td>

                      <td className="max-w-48 p-4">
                        <div className="flex items-center gap-2">
                          <Building2
                            size={15}
                            className="shrink-0 text-primary"
                          />

                          <span className="break-all font-semibold text-ink">
                            {request.propertyName ||
                              request.propertyId}
                          </span>
                        </div>

                        <p className="mt-1 break-all text-muted">
                          {request.unit ||
                            request.roomId ||
                            'Property-wide'}
                        </p>
                      </td>

                      <td className="p-4">
                        <PriorityBadge
                          priority={request.priority}
                        />
                      </td>

                      <td className="p-4">
                        <StatusBadge status={request.status} />
                      </td>

                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedRequestId(request.id)
                          }
                          className="whitespace-nowrap rounded-control border border-line px-3 py-2 font-bold text-primary hover:border-primary"
                        >
                          {getNextStatus(request.status) === null
                            ? 'View Details'
                            : 'Manage Request'}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-10 text-center text-sm text-muted"
                      >
                        No maintenance requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-line p-4 text-xs text-muted">
              Showing {filteredRequests.length} of{' '}
              {requests.length} requests
            </div>
          </div>
        </>
      )}

      {selectedRequest && (
        <OwnerRequestDetails
          key={selectedRequest.id}
          request={selectedRequest}
          service={service}
          isPreview={isPreview}
          onUpdated={handleRequestUpdated}
          onClose={() => setSelectedRequestId(null)}
        />
      )}
    </div>
  )
}
