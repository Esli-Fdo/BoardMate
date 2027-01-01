
import { CheckCircle2 } from 'lucide-react'

import {
  PRIORITIES,
  STATUSES,
  getEnumLabel,
  formatDate,
  formatTime,
} from '../utils/maintenanceUtils'

// Centralized styles for maintenance status badges.
const STATUS_STYLES = {
  Open: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Resolved: 'bg-teal-50 text-teal-700 border-teal-200',
}

// Centralized styles for maintenance priority badges.
const PRIORITY_STYLES = {
  Low: 'bg-slate-50 text-slate-700 border-slate-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-red-50 text-red-700 border-red-200',
  Emergency: 'bg-red-100 text-red-800 border-red-300',
}

const DEFAULT_BADGE_STYLE =
  'bg-gray-50 text-gray-600 border-gray-200'

// Display maintenance summary statistics.
export function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle = 'bg-emerald-50 text-emerald-700',
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {title}
          </p>

          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">
              {value}
            </span>

            {description && (
              <span className="text-sm text-gray-500">
                {description}
              </span>
            )}
          </div>
        </div>

        {Icon && (
          <div className={`rounded-xl p-3 ${iconStyle}`}>
            <Icon size={22} aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  )
}

// Display a readable maintenance status.
export function StatusBadge({ status }) {
  const label = getEnumLabel(STATUSES, status)

  const style =
    STATUS_STYLES[label] ?? DEFAULT_BADGE_STYLE

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {label === 'Resolved' ? (
        <CheckCircle2 size={13} aria-hidden="true" />
      ) : (
        <span
          className="h-2 w-2 rounded-full bg-current"
          aria-hidden="true"
        />
      )}

      {label}
    </span>
  )
}

// Display a readable maintenance priority.
export function PriorityBadge({ priority }) {
  const label = getEnumLabel(PRIORITIES, priority)

  const style =
    PRIORITY_STYLES[label] ?? DEFAULT_BADGE_STYLE

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  )
}

// Display the chronological maintenance update history.
export function RequestHistory({
  history = [],
  loading = false,
  error = '',
}) {
  if (loading) {
    return (
      <p role="status" className="text-sm text-gray-500">
        Loading resolution history...
      </p>
    )
  }

  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )
  }

  if (history.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No resolution history available.
      </p>
    )
  }

  return (
    <ol className="space-y-5">
      {history.map((update) => (
        <li
          key={update.id}
          className="relative border-l border-gray-200 pl-5"
        >
          <span
            className="absolute -left-1.5 top-2 h-3 w-3 rounded-full bg-emerald-700"
            aria-hidden="true"
          />

          <StatusBadge status={update.status} />

          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-700">
            {update.message}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {formatDate(update.createdAt)}
            {' · '}
            {formatTime(update.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  )
}
