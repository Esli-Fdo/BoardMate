import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Plus,
  ClipboardList,
  Clock,
  CheckCircle2,
  X,
  Upload,
  Building2,
} from 'lucide-react'

import { createMaintenanceService } from '../services/maintenanceService'

// These values match the backend C# enums.
const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Air Conditioning',
  'Furniture',
  'Internet / Wi-Fi',
  'Cleaning',
  'Other',
]

const PRIORITIES = [
  'Low',
  'Medium',
  'High',
  'Emergency',
]

const STATUSES = [
  'Open',
  'In Progress',
  'Resolved',
]

// Validation rules
const MAX_TITLE_LENGTH = 150
const MAX_DESCRIPTION_LENGTH = 2000
const MAX_PHOTO_SIZE = 5 * 1024 * 1024

const ALLOWED_PHOTO_TYPES = [
  'image/jpeg',
  'image/png',
]

// Initial form values
const EMPTY_FORM = {
  stay: '',
  title: '',
  description: '',
  category: '0',
  priority: '1',
  photo: null,
}

// Development preview data.
// These records are used only during development
// when authentication has not been connected.
const PREVIEW_STAYS = [
  {
    propertyId: 'preview-property-1',
    roomId: 'preview-room-1',
    propertyName: 'Green View Residence',
    unit: 'Studio #2B',
  },
]

const PREVIEW_REQUESTS = [
  {
    id: 'preview-1',
    propertyId: 'preview-property-1',
    roomId: 'preview-room-1',
    title: 'Leaking tap in bathroom',
    description:
      'Water dripping under the washbasin and causing dampness on the bathroom floor.',
    category: 0,
    priority: 1,
    status: 0,
    createdAt: '2025-04-12T10:30:00+05:30',
    resolvedAt: null,
    imagePath: null,
    updates: [
      {
        id: 'update-1',
        status: 0,
        message: 'Maintenance request submitted.',
        createdAt: '2025-04-12T10:30:00+05:30',
      },
    ],
  },
  {
    id: 'preview-2',
    propertyId: 'preview-property-1',
    roomId: 'preview-room-1',
    title: 'AC cooling not functioning',
    description:
      'The air conditioner is blowing warm air.',
    category: 2,
    priority: 2,
    status: 1,
    createdAt: '2025-04-10T14:15:00+05:30',
    resolvedAt: null,
    imagePath: null,
    updates: [
      {
        id: 'update-2',
        status: 0,
        message: 'Maintenance request submitted.',
        createdAt: '2025-04-10T14:15:00+05:30',
      },
      {
        id: 'update-3',
        status: 1,
        message: 'Technician scheduled for inspection.',
        createdAt: '2025-04-10T16:00:00+05:30',
      },
    ],
  },
  {
    id: 'preview-3',
    propertyId: 'preview-property-1',
    roomId: 'preview-room-1',
    title: 'Study desk chair wheel replacement',
    description:
      'The rear wheel of the study chair is broken.',
    category: 3,
    priority: 0,
    status: 2,
    createdAt: '2025-03-28T09:00:00+05:30',
    resolvedAt: '2025-03-29T11:30:00+05:30',
    imagePath: null,
    updates: [
      {
        id: 'update-4',
        status: 0,
        message: 'Maintenance request submitted.',
        createdAt: '2025-03-28T09:00:00+05:30',
      },
      {
        id: 'update-5',
        status: 1,
        message: 'Replacement wheel ordered.',
        createdAt: '2025-03-28T12:00:00+05:30',
      },
      {
        id: 'update-6',
        status: 2,
        message: 'Chair wheel replaced successfully.',
        createdAt: '2025-03-29T11:30:00+05:30',
      },
    ],
  },
]

// Convert backend enum values into readable text.
function getEnumLabel(labels, value) {
  if (value === null || value === undefined) {
    return 'Unknown'
  }

  if (labels[value] !== undefined) {
    return labels[value]
  }

  const normalize = (text) =>
    String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')

  return (
    labels.find(
      (label) => normalize(label) === normalize(value)
    ) ?? 'Unknown'
  )
}

// Format the date for the user.
function formatDate(value) {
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

// Format the time for the user.
function formatTime(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Read the standard BoardMate API response.
function readApiResponse(response) {
  if (!response?.success || response.data == null) {
    throw new Error('Invalid API response.')
  }

  return response.data
}

// Convert API errors into user-friendly messages.
function getErrorMessage(error, fallbackMessage) {
  const status = error.response?.status

  switch (status) {
    case 400:
      return 'Please check your request details and photo.'

    case 401:
      return 'Your session has expired. Please sign in again.'

    case 403:
      return 'You do not have permission for this request.'

    case 404:
      return 'The requested information was not found.'

    case 413:
      return 'The uploaded photo is too large.'

    default:
      return fallbackMessage
  }
}

// Create a unique value for a property and room.
function getStayKey(stay) {
  return `${stay.propertyId}:${stay.roomId ?? ''}`
}

// Display uploaded photos and release unused preview URLs.
function MaintenancePhoto({ file }) {
  const [photoUrl, setPhotoUrl] = useState('')

  useEffect(() => {
    if (!file) return

    const url = URL.createObjectURL(file)

    setPhotoUrl(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [file])

  if (!photoUrl) return null

  return (
    <img
      src={photoUrl}
      alt="Maintenance issue"
      className="max-h-56 max-w-full rounded-xl border border-line object-contain"
    />
  )
}

// Reusable summary card component.
function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  iconStyle,
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-line bg-white p-5 shadow-card">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
          {title}
        </span>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <span className="text-2xl font-black text-ink">
            {value}
          </span>

          <span className="text-xs text-muted">
            {subtitle}
          </span>
        </div>
      </div>

      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
      >
        {icon}
      </div>
    </div>
  )
}

// Display priority using different colours.
function PriorityBadge({ priority }) {
  const styles = {
    Low: 'border-slate-200 bg-slate-50 text-slate-700',
    Medium: 'border-amber-200 bg-amber-50 text-amber-800',
    High: 'border-red-200 bg-red-50 text-red-700',
    Emergency: 'border-red-300 bg-red-100 text-red-800',
  }

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        styles[priority] ?? 'border-line bg-warm text-muted'
      }`}
    >
      {priority}
    </span>
  )
}

// Display maintenance request status.
function StatusBadge({ status }) {
  const styles = {
    Open: 'border-amber-200 bg-amber-50 text-amber-800',
    'In Progress': 'border-blue-200 bg-blue-50 text-blue-800',
    Resolved: 'border-teal-200 bg-teal-50 text-teal-800',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
        styles[status] ?? 'border-line bg-warm text-muted'
      }`}
    >
      {status === 'Resolved' ? (
        <CheckCircle2 size={12} />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}

      {status}
    </span>
  )
}

// Retrieve maintenance history and protected photos.
function RequestHistory({ request, service }) {
  const [history, setHistory] = useState(
    service ? null : request.updates ?? []
  )

  const [historyError, setHistoryError] = useState('')
  const [photo, setPhoto] = useState(request.photo ?? null)
  const [photoError, setPhotoError] = useState('')

  useEffect(() => {
    if (!service) return

    let active = true

    async function loadHistory() {
      try {
        const response = await service.getRequestHistory(
          request.id
        )

        const data = readApiResponse(response)

        if (!Array.isArray(data)) {
          throw new Error('Invalid history data.')
        }

        const sortedHistory = [...data].sort(
          (a, b) =>
            new Date(a.createdAt) - new Date(b.createdAt)
        )

        if (active) {
          setHistory(sortedHistory)
        }
      } catch (error) {
        if (active) {
          setHistoryError(
            getErrorMessage(
              error,
              'Unable to load maintenance history.'
            )
          )
        }
      }
    }

    async function loadPhoto() {
      try {
        const file = await service.getRequestPhoto(
          request.id
        )

        if (!(file instanceof Blob) || file.size === 0) {
          throw new Error('Invalid photo.')
        }

        if (active) {
          setPhoto(file)
        }
      } catch (error) {
        if (active) {
          setPhotoError(
            getErrorMessage(
              error,
              'Unable to load the attached photo.'
            )
          )
        }
      }
    }

    loadHistory()

    if (request.imagePath) {
      loadPhoto()
    }

    return () => {
      active = false
    }
  }, [service, request.id, request.imagePath])

  return (
    <>
      {/* Attached Photo */}
      {(photo || request.imagePath) && (
        <div>
          <h4 className="mb-2 font-bold text-ink">
            Attached Photo
          </h4>

          {photo ? (
            <MaintenancePhoto file={photo} />
          ) : (
            <p className="text-xs text-muted">
              {photoError || 'Loading photo...'}
            </p>
          )}
        </div>
      )}

      {/* Maintenance History */}
      <div>
        <h4 className="font-bold text-ink">
          Resolution Timeline
        </h4>

        {historyError && (
          <p role="alert" className="mt-2 text-red-600">
            {historyError}
          </p>
        )}

        {!history && !historyError && (
          <p className="mt-2 text-muted">
            Loading history...
          </p>
        )}

        {history?.length === 0 && (
          <p className="mt-2 text-muted">
            No updates available.
          </p>
        )}

        <div className="ml-1 mt-4 space-y-4 border-l border-line pl-4">
          {history?.map((update) => (
            <div
              key={update.id}
              className="relative"
            >
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />

              <p className="font-bold text-ink">
                {getEnumLabel(
                  STATUSES,
                  update.status
                )}
              </p>

              <p className="mt-1 whitespace-pre-wrap break-words text-muted">
                {update.message}
              </p>

              <span className="mt-1 block text-[10px] text-muted">
                {formatDate(update.createdAt)}
                {' • '}
                {formatTime(update.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// Main page component.
// The authenticated API client and eligible accommodation
// records will be supplied during integration.
function MaintenanceRequestsPage({
  apiClient,
  studentId,
  stays = [],
}) {
  const service = useMemo(() => {
    if (!apiClient) {
      return null
    }

    return createMaintenanceService(apiClient)
  }, [apiClient])

  // Allow sample data only during local development.
  const isPreview =
    import.meta.env.DEV &&
    !apiClient &&
    !studentId

  if (!isPreview && (!service || !studentId)) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
        <h2 className="text-lg font-bold text-ink">
          Maintenance Requests
        </h2>

        <p className="mt-2 text-sm text-muted">
          A connected student account is required to
          access maintenance requests.
        </p>
      </div>
    )
  }

  return (
    <StudentMaintenance
      key={isPreview ? 'preview' : studentId}
      service={service}
      stays={isPreview ? PREVIEW_STAYS : stays}
      isPreview={isPreview}
    />
  )
}

// Student maintenance functionality.
function StudentMaintenance({
  service,
  stays,
  isPreview,
}) {
  const [requests, setRequests] = useState(
    isPreview ? PREVIEW_REQUESTS : []
  )

  const [activeFilter, setActiveFilter] =
    useState('All')

  const [selectedRequestId, setSelectedRequestId] =
    useState(null)

  const [createModalOpen, setCreateModalOpen] =
    useState(false)

  const [formData, setFormData] =
    useState(EMPTY_FORM)

  const [loading, setLoading] =
    useState(!isPreview)

  const [submitting, setSubmitting] =
    useState(false)

  const [error, setError] = useState('')

  const [formError, setFormError] =
    useState('')

  const [toastMessage, setToastMessage] =
    useState('')

  const [refreshCount, setRefreshCount] =
    useState(0)

  // Load requests from the backend.
  useEffect(() => {
    if (!service) return

    let active = true

    async function loadRequests() {
      try {
        const response =
          await service.getStudentRequests()

        const data = readApiResponse(response)

        if (!Array.isArray(data)) {
          throw new Error('Invalid request data.')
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

  // Automatically hide the success message.
  useEffect(() => {
    if (!toastMessage) return

    const timer = setTimeout(() => {
      setToastMessage('')
    }, 3500)

    return () => clearTimeout(timer)
  }, [toastMessage])

  // Convert backend data into display values.
  const displayRequests = useMemo(() => {
    return requests.map((request) => {
      const stay = stays.find(
        (item) =>
          item.propertyId === request.propertyId &&
          (item.roomId ?? null) ===
            (request.roomId ?? null)
      )

      return {
        ...request,

        propertyName:
          stay?.propertyName ||
          request.propertyName ||
          request.propertyId,

        unit:
          stay?.unit ||
          request.unit ||
          request.roomId ||
          'Property-wide',

        category: getEnumLabel(
          CATEGORIES,
          request.category
        ),

        priority: getEnumLabel(
          PRIORITIES,
          request.priority
        ),

        status: getEnumLabel(
          STATUSES,
          request.status
        ),

        date: formatDate(request.createdAt),

        time: formatTime(request.createdAt),
      }
    })
  }, [requests, stays])

  // Find the currently selected request.
  const selectedRequest = displayRequests.find(
    (request) =>
      request.id === selectedRequestId
  )

  // Filter requests by status.
  const filteredRequests = useMemo(() => {
    if (activeFilter === 'All') {
      return displayRequests
    }

    return displayRequests.filter(
      (request) =>
        request.status === activeFilter
    )
  }, [displayRequests, activeFilter])

  // Calculate summary statistics.
  const stats = useMemo(() => {
    const active = displayRequests.filter(
      (request) =>
        request.status === 'Open' ||
        request.status === 'In Progress'
    ).length

    const resolvedRequests = displayRequests.filter(
      (request) => request.status === 'Resolved'
    )

    const resolutionHours = resolvedRequests
      .filter(
        (request) =>
          request.createdAt && request.resolvedAt
      )
      .map((request) => {
        const created = new Date(request.createdAt)
        const resolved = new Date(request.resolvedAt)

        return (
          (resolved.getTime() - created.getTime()) /
          3600000
        )
      })
      .filter(
        (hours) =>
          Number.isFinite(hours) && hours >= 0
      )

    const average =
      resolutionHours.length > 0
        ? (
            resolutionHours.reduce(
              (total, hours) => total + hours,
              0
            ) / resolutionHours.length
          ).toFixed(1) + ' hrs'
        : '—'

    return {
      active,
      resolved: resolvedRequests.length,
      average,
    }
  }, [displayRequests])

  // Refresh requests from the backend.
  function handleRefresh() {
    setLoading(true)
    setError('')
    setSelectedRequestId(null)
    setRefreshCount((previous) => previous + 1)
  }

  // Close the form and clear its values.
  function closeCreateModal() {
    setCreateModalOpen(false)
    setFormData(EMPTY_FORM)
    setFormError('')
  }

  // Validate the selected photo.
  function handlePhotoUpload(event) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) return

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setFormError(
        'Only JPEG and PNG images are allowed.'
      )

      setFormData((previous) => ({
        ...previous,
        photo: null,
      }))

      return
    }

    if (file.size === 0 || file.size > MAX_PHOTO_SIZE) {
      setFormError(
        'Please select a non-empty image up to 5 MB.'
      )

      setFormData((previous) => ({
        ...previous,
        photo: null,
      }))

      return
    }

    setFormError('')

    setFormData((previous) => ({
      ...previous,
      photo: file,
    }))
  }

  // Submit a new maintenance request.
  async function handleSubmit(event) {
    event.preventDefault()

    if (submitting) return

    setFormError('')

    const selectedStay = stays.find(
      (stay) =>
        getStayKey(stay) === formData.stay
    )

    if (!selectedStay) {
      setFormError(
        'Please select your accommodation.'
      )
      return
    }

    const title = formData.title.trim()
    const description = formData.description.trim()

    if (!title || !description) {
      setFormError(
        'Title and description are required.'
      )
      return
    }

    if (title.length > MAX_TITLE_LENGTH) {
      setFormError(
        'Title cannot exceed 150 characters.'
      )
      return
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
      setFormError(
        'Description cannot exceed 2000 characters.'
      )
      return
    }

    const requestData = {
      propertyId: selectedStay.propertyId,
      roomId: selectedStay.roomId ?? null,
      title,
      description,
      category: Number(formData.category),
      priority: Number(formData.priority),
      photo: formData.photo,
    }

    setSubmitting(true)

    try {
      let newRequest

      if (isPreview) {
        // Create a temporary record for UI testing.
        const now = new Date().toISOString()

        newRequest = {
          ...requestData,
          id: `preview-${Date.now()}`,
          status: 0,
          createdAt: now,
          resolvedAt: null,
          imagePath: null,
          updates: [
            {
              id: `update-${Date.now()}`,
              status: 0,
              message:
                'Request created in development preview.',
              createdAt: now,
            },
          ],
        }
      } else {
        // Submit the request to the real API.
        const response =
          await service.createRequest(requestData)

        newRequest = readApiResponse(response)

        if (!newRequest.id) {
          throw new Error('Invalid request response.')
        }
      }

      setRequests((previous) => [
        newRequest,
        ...previous.filter(
          (request) => request.id !== newRequest.id
        ),
      ])

      setActiveFilter('All')

      closeCreateModal()

      setToastMessage(
        isPreview
          ? 'Preview created. No request was sent.'
          : 'Maintenance request submitted successfully.'
      )
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          'Submission could not be confirmed. Check your requests before trying again.'
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  // Status filter tabs.
  const tabs = [
    {
      id: 'All',
      label: 'All Requests',
      count: displayRequests.length,
    },
    ...STATUSES.map((status) => ({
      id: status,
      label: status,
      count: displayRequests.filter(
        (request) => request.status === status
      ).length,
    })),
  ]

  const inputStyle =
    'mt-1 w-full rounded-control border border-line bg-white p-2.5 text-ink focus:border-primary focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 md:py-6">
      {/* Success Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-ink px-4 py-3 text-xs font-semibold text-white shadow-xl"
        >
          <CheckCircle2
            size={16}
            className="text-emerald-400"
          />

          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <nav
        className="flex items-center gap-2 text-xs text-muted"
        aria-label="Breadcrumb"
      >
        <Link
          to="/student/dashboard"
          className="transition-colors hover:text-primary"
        >
          Home
        </Link>

        <ChevronRight size={13} />

        <span className="font-medium text-ink">
          Maintenance Requests
        </span>
      </nav>

      {/* Page Header */}
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
            Maintenance Requests
          </h1>

          <p className="mt-1 text-xs text-muted">
            Log maintenance issues for your room and
            track resolution status with your landlord.
          </p>
        </div>

        <button
          type="button"
          disabled={
            loading ||
            Boolean(error) ||
            stays.length === 0
          }
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-control bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={15} />
          New Request
        </button>
      </div>

      {/* Development Preview Notice */}
      {isPreview && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          Development preview — Sample data only.
          Requests are not sent to the server.
          Refreshing the page clears your changes.
        </div>
      )}

      {/* Accommodation Availability */}
      {!isPreview && stays.length === 0 && (
        <p className="mt-4 rounded-xl bg-warm p-3 text-sm text-muted">
          No eligible accommodation is currently
          available for a new maintenance request.
        </p>
      )}

      {/* Refresh Requests */}
      {!isPreview && !loading && (
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 text-xs font-bold text-primary hover:underline"
        >
          {error ? 'Try Again' : 'Refresh Requests'}
        </button>
      )}

      {/* Loading State */}
      {loading && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-8 text-center text-sm text-muted">
          Loading maintenance requests...
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Summary Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              title="Active Tickets"
              value={stats.active}
              subtitle="unresolved"
              icon={<ClipboardList size={22} />}
              iconStyle="bg-amber-50 text-amber-600"
            />

            <SummaryCard
              title="Avg. Turnaround"
              value={stats.average}
              subtitle="to resolution"
              icon={<Clock size={22} />}
              iconStyle="bg-emerald-50 text-emerald-600"
            />

            <SummaryCard
              title="Resolved Tickets"
              value={stats.resolved}
              subtitle="in total"
              icon={<CheckCircle2 size={22} />}
              iconStyle="bg-teal-50 text-teal-600"
            />
          </div>

          {/* Filter Tabs */}
          <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-line pb-2 text-xs font-semibold">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                aria-pressed={activeFilter === tab.id}
                className={`flex items-center gap-1.5 pb-2 transition-colors ${
                  activeFilter === tab.id
                    ? 'border-b-2 border-primary font-bold text-primary'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>

                <span className="rounded-full bg-warm px-1.5 py-0.5 text-[10px] font-bold text-ink">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Requests Table */}
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-warm/40 text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="p-4">Date</th>
                    <th className="p-4">Issue</th>
                    <th className="p-4">
                      Property &amp; Unit
                    </th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line/70">
                  {filteredRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="transition-colors hover:bg-warm/20"
                    >
                      {/* Date */}
                      <td className="whitespace-nowrap p-4 align-top">
                        <p className="font-semibold text-ink">
                          {request.date}
                        </p>

                        <span className="text-[11px] text-muted">
                          {request.time}
                        </span>
                      </td>

                      {/* Issue */}
                      <td className="max-w-xs p-4 align-top">
                        <p className="break-words font-bold text-ink">
                          {request.title}
                        </p>

                        <p className="mt-0.5 line-clamp-1 break-words text-[11px] text-muted">
                          {request.description}
                        </p>
                      </td>

                      {/* Property and Room */}
                      <td className="max-w-48 p-4 align-top">
                        <div className="flex items-center gap-1.5 font-semibold text-ink">
                          <Building2
                            size={14}
                            className="shrink-0 text-primary"
                          />

                          <span className="break-all">
                            {request.propertyName}
                          </span>
                        </div>

                        <span className="mt-1 block break-all text-[11px] text-muted">
                          {request.unit}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="p-4 align-top">
                        <PriorityBadge
                          priority={request.priority}
                        />
                      </td>

                      {/* Status */}
                      <td className="p-4 align-top">
                        <StatusBadge
                          status={request.status}
                        />
                      </td>

                      {/* View Details */}
                      <td className="p-4 text-right align-top">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedRequestId(
                              request.id
                            )
                          }
                          className="whitespace-nowrap rounded-control border border-line px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:border-primary hover:bg-warm"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* Empty State */}
                  {filteredRequests.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-10 text-center text-sm text-muted"
                      >
                        {displayRequests.length === 0
                          ? 'You have no maintenance requests yet.'
                          : 'No requests match this filter.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-warm/30 p-3.5 text-xs text-muted">
              <span>
                Showing {filteredRequests.length} of{' '}
                {displayRequests.length} requests
              </span>
            </div>
          </div>
        </>
      )}

      {/* Create Maintenance Request Modal */}
      {createModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-request-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3
                  id="create-request-title"
                  className="text-base font-bold text-ink"
                >
                  Submit Maintenance Request
                </h3>

                <p className="mt-1 text-xs text-muted">
                  Describe the issue and attach an
                  optional photo.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                disabled={submitting}
                onClick={closeCreateModal}
                className="text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-4 text-xs"
            >
              <fieldset
                disabled={submitting}
                className="min-w-0 space-y-4"
              >
                {/* Property and Room */}
                <div>
                  <label
                    htmlFor="maintenance-stay"
                    className="font-semibold text-ink"
                  >
                    Property &amp; Room
                  </label>

                  <select
                    id="maintenance-stay"
                    required
                    value={formData.stay}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        stay: event.target.value,
                      })
                    }
                    className={inputStyle}
                  >
                    <option value="">
                      Select your accommodation
                    </option>

                    {stays.map((stay) => (
                      <option
                        key={getStayKey(stay)}
                        value={getStayKey(stay)}
                      >
                        {stay.propertyName}
                        {' — '}
                        {stay.unit ||
                          stay.roomId ||
                          'Property-wide'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category and Priority */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="maintenance-category"
                      className="font-semibold text-ink"
                    >
                      Category
                    </label>

                    <select
                      id="maintenance-category"
                      value={formData.category}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          category: event.target.value,
                        })
                      }
                      className={inputStyle}
                    >
                      {CATEGORIES.map(
                        (category, index) => (
                          <option
                            key={category}
                            value={index}
                          >
                            {category}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="maintenance-priority"
                      className="font-semibold text-ink"
                    >
                      Priority
                    </label>

                    <select
                      id="maintenance-priority"
                      value={formData.priority}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          priority: event.target.value,
                        })
                      }
                      className={inputStyle}
                    >
                      {PRIORITIES.map(
                        (priority, index) => (
                          <option
                            key={priority}
                            value={index}
                          >
                            {priority}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                {/* Issue Title */}
                <div>
                  <label
                    htmlFor="maintenance-title"
                    className="font-semibold text-ink"
                  >
                    Issue Title
                  </label>

                  <input
                    id="maintenance-title"
                    type="text"
                    required
                    maxLength={MAX_TITLE_LENGTH}
                    value={formData.title}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        title: event.target.value,
                      })
                    }
                    placeholder="e.g. Leaking tap in bathroom"
                    className={inputStyle}
                  />

                  <p className="mt-1 text-right text-[10px] text-muted">
                    {formData.title.length} /{' '}
                    {MAX_TITLE_LENGTH}
                  </p>
                </div>

                {/* Issue Description */}
                <div>
                  <label
                    htmlFor="maintenance-description"
                    className="font-semibold text-ink"
                  >
                    Detailed Description
                  </label>

                  <textarea
                    id="maintenance-description"
                    rows={4}
                    required
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    value={formData.description}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        description: event.target.value,
                      })
                    }
                    placeholder="Describe the issue, when it started and how it affects you..."
                    className={inputStyle}
                  />

                  <p className="mt-1 text-right text-[10px] text-muted">
                    {formData.description.length} /{' '}
                    {MAX_DESCRIPTION_LENGTH}
                  </p>
                </div>

                {/* Photo Upload */}
                <div>
                  <p className="font-semibold text-ink">
                    Attach Photo of Issue (Optional)
                  </p>

                  <p className="mt-1 text-[11px] text-muted">
                    JPEG or PNG only. Maximum file size
                    is 5 MB.
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-control border border-dashed border-line bg-warm/30 px-4 py-3 font-semibold text-primary hover:border-primary">
                      <Upload size={15} />

                      <span>Choose Image</span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>

                    {formData.photo && (
                      <div className="relative max-w-40">
                        <MaintenancePhoto
                          file={formData.photo}
                        />

                        <button
                          type="button"
                          aria-label="Remove photo"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              photo: null,
                            })
                          }
                          className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                  </div>

                  {formData.photo && (
                    <p className="mt-2 break-all text-[11px] text-muted">
                      {formData.photo.name}
                    </p>
                  )}
                </div>

                {/* Form Validation Error */}
                {formError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
                  >
                    {formError}
                  </div>
                )}

                {/* Modal Actions */}
                <div className="flex justify-end gap-3 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="rounded-control border border-line px-4 py-2 font-semibold text-muted hover:bg-warm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-control bg-primary px-4 py-2 font-bold text-white shadow-xs hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting...'
                      : isPreview
                        ? 'Create Preview'
                        : 'Submit Request'}
                  </button>
                </div>
              </fieldset>
            </form>
          </div>
        </div>
      )}

      {/* View Maintenance Request Details */}
      {selectedRequest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    id="request-details-title"
                    className="break-words text-base font-bold text-ink"
                  >
                    {selectedRequest.title}
                  </h3>

                  <PriorityBadge
                    priority={selectedRequest.priority}
                  />
                </div>

                <p className="mt-1 break-words text-xs text-muted">
                  {selectedRequest.propertyName}
                  {' • '}
                  {selectedRequest.unit}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Logged on {selectedRequest.date}
                  {' at '}
                  {selectedRequest.time}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close request details"
                onClick={() =>
                  setSelectedRequestId(null)
                }
                className="shrink-0 text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-5 text-xs">
              {/* Current Status */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-warm/40 p-3">
                <div>
                  <span className="text-[11px] text-muted">
                    Current Status
                  </span>

                  <div className="mt-1">
                    <StatusBadge
                      status={selectedRequest.status}
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-muted">
                    Category
                  </span>

                  <p className="mt-1 font-bold text-ink">
                    {selectedRequest.category}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-bold text-ink">
                  Description
                </h4>

                <p className="mt-1 whitespace-pre-wrap break-words rounded-lg border border-line/60 bg-warm/20 p-3 leading-relaxed text-muted">
                  {selectedRequest.description}
                </p>
              </div>

              {/* Resolution Date */}
              {selectedRequest.resolvedAt && (
                <div className="rounded-lg border border-teal-200 bg-teal-50 p-3 text-teal-800">
                  <p className="font-bold">
                    Issue Resolved
                  </p>

                  <p className="mt-1">
                    {formatDate(
                      selectedRequest.resolvedAt
                    )}
                    {' at '}
                    {formatTime(
                      selectedRequest.resolvedAt
                    )}
                  </p>
                </div>
              )}

              {/* Photo and History */}
              <RequestHistory
                key={selectedRequest.id}
                request={selectedRequest}
                service={service}
              />
            </div>

            {/* Close Details */}
            <div className="mt-6 flex justify-end border-t border-line pt-3">
              <button
                type="button"
                onClick={() =>
                  setSelectedRequestId(null)
                }
                className="rounded-control bg-primary px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-primary-dark"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MaintenanceRequestsPage