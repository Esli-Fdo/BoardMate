import { useMemo, useState } from 'react'
import {
  CalendarCheck,
  CalendarDays,
  CheckCheck,
  CreditCard,
  FileText,
  MessageSquare,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'

const initialNotifications = [
  {
    id: 'new-booking-request',
    title: 'New booking request from Kavindu Silva',
    description:
      'Kavindu submitted a request for Twin Room #12 at Sunrise Boarding House for a six-month stay.',
    time: '10 mins ago',
    category: 'Bookings',
    action: 'Review request',
    to: '/owner/booking-requests',
    icon: CalendarDays,
    tone: 'bg-primary-soft text-primary',
    unread: true,
    important: true,
  },
  {
    id: 'viewing-request',
    title: 'Viewing requested for Green View Residence',
    description:
      'Piyu Hansi requested a viewing for Single Room #204. Review the proposed date and confirm availability.',
    time: '45 mins ago',
    category: 'Viewings',
    action: 'View appointment',
    to: '/owner/viewing-appointments',
    icon: CalendarCheck,
    tone: 'bg-sky-100 text-sky-700',
    unread: true,
  },
  {
    id: 'tenant-message',
    title: 'New message from Dinuka Silva',
    description:
      'Dinuka sent a message about a recent rent payment for Greenfield Lodge.',
    time: '2 hours ago',
    category: 'Messages',
    action: 'Reply',
    to: '/owner/messages',
    icon: MessageSquare,
    tone: 'bg-violet-100 text-violet-700',
    unread: true,
  },
  {
    id: 'rent-payment',
    title: 'Rent payment received: Rs. 18,500',
    description:
      'A tenant payment for May 2025 was recorded for Green View Residence. Review your income summary.',
    time: 'Yesterday at 4:20 PM',
    category: 'Payments & Deposits',
    action: 'View payments',
    to: '/owner/tenants/payments',
    icon: CreditCard,
    tone: 'bg-primary-soft text-primary',
  },
  {
    id: 'deposit-review',
    title: 'Deposit review requested',
    description:
      'A move-out inspection is ready for review. Check the documented condition before deciding on any deposit action.',
    time: 'Yesterday at 11:10 AM',
    category: 'Payments & Deposits',
    action: 'Review deposit',
    to: '/owner/tenants/deposits',
    icon: CreditCard,
    tone: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'agreement-update',
    title: 'Rental agreement needs your attention',
    description:
      'Review the agreement details for the upcoming tenancy at Sunrise Boarding House.',
    time: '2 days ago',
    category: 'Agreements',
    action: 'View agreement',
    to: '/owner/generate-agreement',
    icon: FileText,
    tone: 'bg-slate-100 text-slate-700',
  },
  {
    id: 'maintenance-request',
    title: 'New maintenance request',
    description:
      'A tenant reported an air-conditioning issue in Room 108 at Sunrise Boarding House.',
    time: '3 days ago',
    category: 'Maintenance',
    action: 'Review request',
    to: '/owner/maintenance',
    icon: Wrench,
    tone: 'bg-orange-100 text-orange-700',
  },
]

const filters = [
  'All Notifications',
  'Bookings',
  'Viewings',
  'Messages',
  'Payments & Deposits',
  'Agreements',
  'Maintenance',
]

function OwnerNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications)
  const [activeFilter, setActiveFilter] = useState('All Notifications')
  const unreadCount = notifications.filter((notification) => notification.unread).length
  const filteredNotifications = useMemo(
    () =>
      activeFilter === 'All Notifications'
        ? notifications
        : notifications.filter(
            (notification) => notification.category === activeFilter,
          ),
    [activeFilter, notifications],
  )

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false })),
    )
  }

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, unread: false } : notification,
      ),
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <Badge variant="success">{unreadCount} new</Badge>
            )}
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Keep up with booking requests, viewings, tenant messages, payments,
            agreements, and maintenance updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label>
            <span className="sr-only">Filter notifications</span>
            <select
              aria-label="Filter notifications"
              value={activeFilter}
              onChange={(event) => setActiveFilter(event.target.value)}
              className="rounded-control border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-primary"
            >
              {filters.map((filter) => (
                <option key={filter}>{filter}</option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            size="sm"
            leftIcon={CheckCheck}
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </Button>
        </div>
      </div>

      <Card padding={false} className="overflow-hidden">
        <div className="divide-y divide-line">
          {filteredNotifications.map((notification) => {
            const Icon = notification.icon
            return (
              <article
                key={notification.id}
                className={`grid gap-3 px-4 py-4 transition-colors sm:grid-cols-[12px_36px_minmax(0,1fr)_auto] sm:items-start sm:px-5 ${
                  notification.unread ? 'bg-primary-soft/15' : 'bg-white'
                }`}
              >
                <span className="hidden pt-3 sm:block">
                  {notification.unread && (
                    <span
                      aria-label="Unread"
                      className="block h-2 w-2 rounded-full bg-primary"
                    />
                  )}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${notification.tone}`}
                >
                  <Icon size={16} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-ink">
                      {notification.title}
                    </h2>
                    {notification.important && (
                      <Badge variant="success">Important</Badge>
                    )}
                    {notification.unread && (
                      <span className="sr-only">Unread notification</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {notification.description}
                  </p>
                  <p className="mt-1.5 text-[10px] text-muted">
                    {notification.time} · {notification.category}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <Link
                    to={notification.to}
                    onClick={() => markAsRead(notification.id)}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    {notification.action} →
                  </Link>
                  {notification.unread && (
                    <button
                      type="button"
                      onClick={() => markAsRead(notification.id)}
                      className="text-[10px] text-muted hover:text-primary"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </article>
            )
          })}
          {filteredNotifications.length === 0 && (
            <p className="px-5 py-12 text-center text-sm text-muted">
              There are no notifications in this category.
            </p>
          )}
        </div>
        <div className="border-t border-line bg-warm/60 px-5 py-3 text-[10px] text-muted">
          Showing {filteredNotifications.length} of {notifications.length} recent
          notifications
        </div>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted">
        <ShieldCheck size={14} className="shrink-0 text-primary" />
        Notifications are sample data for the frontend preview.
      </p>
    </div>
  )
}

export default OwnerNotifications
