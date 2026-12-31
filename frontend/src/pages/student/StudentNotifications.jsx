import { useMemo, useState } from 'react'
import {
  BellRing,
  Check,
  CheckCheck,
  CreditCard,
  SearchCheck,
  ShieldCheck,
  UserRoundCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'

const initialNotifications = [
  {
    id: 'booking-approved',
    title: 'Booking Request Approved: Green View Residence',
    description:
      'Landlord Ruwan Perera has accepted your booking request for Single Room #204. Your lease agreement is ready for e-signature.',
    time: '10 mins ago',
    category: 'Bookings',
    action: 'View Agreement',
    to: '/student/rental-agreement',
    icon: Check,
    tone: 'bg-primary-soft text-primary',
    unread: true,
    important: true,
  },
  {
    id: 'new-message',
    title: 'New message from Sunil Perera',
    description:
      'Regarding Sunrise Boarding House: “Hi Piyu, you can come for the physical room walkthrough tomorrow at 4:00 PM.”',
    time: '1 hour ago',
    category: 'Messages',
    action: 'Reply',
    to: '/student/messages',
    icon: BellRing,
    tone: 'bg-sky-100 text-sky-700',
    unread: true,
  },
  {
    id: 'payment-receipt',
    title: 'Payment Receipt Issued: Rs. 18,000',
    description:
      'Your monthly rent deposit for May 2025 has been safely processed via BoardMate Escrow. Receipt #BM-9482 is available.',
    time: 'Yesterday at 6:30 PM',
    category: 'Payments',
    action: 'Download Receipt',
    to: '/student/payments',
    icon: CreditCard,
    tone: 'bg-primary-soft text-primary',
  },
  {
    id: 'listing-match',
    title: '2 New Listings Match: Kottawa (Max Rs. 15,000)',
    description:
      'New verified student boarding rooms near University of Moratuwa were just listed matching your saved criteria.',
    time: '2 days ago',
    category: 'Saved Searches',
    action: 'View Matches',
    to: '/student/properties',
    icon: SearchCheck,
    tone: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'identity-verified',
    title: 'Student Identity Verified Successfully',
    description:
      'Your Moratuwa University student credentials have been confirmed by BoardMate Trust & Safety team. You now have full verified member privileges.',
    time: '3 days ago',
    category: 'Account & Safety',
    action: 'View Profile',
    to: '/student/profile',
    icon: UserRoundCheck,
    tone: 'bg-slate-100 text-slate-700',
  },
]

const filters = ['All Notifications', 'Bookings', 'Messages', 'Payments']

function StudentNotifications() {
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
            Stay updated on your booking inquiries, landlord responses, and
            account alerts.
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

export default StudentNotifications
