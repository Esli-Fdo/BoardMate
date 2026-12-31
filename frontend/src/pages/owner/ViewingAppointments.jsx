import { useMemo, useState } from 'react'
import {
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  MapPin,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Modal from '../../components/common/Modal'

const initialAppointments = [
  {
    id: 'view-001',
    date: '2025-04-12',
    time: '10:30 AM',
    studentName: 'Piyu Hansi',
    university: 'University of Moratuwa • Faculty of IT',
    property: 'Green View Residence • Studio #2B',
    phone: '+94 74 678 9100',
    status: 'Pending Confirmation',
  },
  {
    id: 'view-002',
    date: '2025-04-12',
    time: '02:00 PM',
    studentName: 'Kavindu Silva',
    university: 'SLIIT • Computing Faculty',
    property: 'Sunrise Boarding House • Single Room #1A',
    phone: '+94 77 123 4567',
    status: 'Confirmed',
  },
  {
    id: 'view-003',
    date: '2025-04-12',
    time: '04:30 PM',
    studentName: 'Nethmi Fernando',
    university: 'University of Colombo • Faculty of Science',
    property: 'Green View Residence • Deluxe Balcony Unit',
    phone: '+94 71 987 6543',
    status: 'Pending Confirmation',
  },
  {
    id: 'view-004',
    date: '2025-04-15',
    time: '11:00 AM',
    studentName: 'Dinuka Perera',
    university: 'University of Kelaniya',
    property: 'Maple Lodge • Room 2R',
    phone: '+94 76 555 0182',
    status: 'Pending Confirmation',
  },
]

const visitedAppointments = [
  {
    id: 'visited-001',
    studentName: 'Kavindu Silva',
    university: 'SLIIT • Computing',
    property: 'Sunrise Boarding House • Single Room #1A',
    viewedAt: 'Yesterday, 11 Apr 2025 at 2:00 PM',
  },
  {
    id: 'visited-002',
    studentName: 'Nethmi Fernando',
    university: 'University of Colombo • Faculty of Science',
    property: 'Green View Residence • Deluxe Balcony Unit',
    viewedAt: '10 Apr 2025 at 11:30 AM',
  },
]

const toDateKey = (date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function ViewingAppointments() {
  const [appointments, setAppointments] = useState(initialAppointments)
  const [selectedDate, setSelectedDate] = useState(new Date(2025, 3, 12))
  const [viewMonth, setViewMonth] = useState(new Date(2025, 3, 1))
  const [pendingOnly, setPendingOnly] = useState(false)
  const [reschedulingId, setReschedulingId] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')
  const [selectedVisit, setSelectedVisit] = useState(null)

  const days = useMemo(() => {
    const year = viewMonth.getFullYear()
    const month = viewMonth.getMonth()
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ]
  }, [viewMonth])

  const selectedDateKey = toDateKey(selectedDate)
  const appointmentsOnSelectedDate = appointments.filter(
    (appointment) =>
      appointment.date === selectedDateKey &&
      (!pendingOnly || appointment.status === 'Pending Confirmation'),
  )
  const upcomingAppointments = appointments.filter(
    (appointment) =>
      appointment.date > selectedDateKey &&
      (!pendingOnly || appointment.status === 'Pending Confirmation'),
  )
  const pendingCount = appointments.filter(
    (appointment) => appointment.status === 'Pending Confirmation',
  ).length
  const appointmentDates = new Set(appointments.map((appointment) => appointment.date))
  const activeReschedule = appointments.find(
    (appointment) => appointment.id === reschedulingId,
  )

  const changeMonth = (amount) => {
    const nextMonth = new Date(
      viewMonth.getFullYear(),
      viewMonth.getMonth() + amount,
      1,
    )
    const lastDay = new Date(
      nextMonth.getFullYear(),
      nextMonth.getMonth() + 1,
      0,
    ).getDate()

    setViewMonth(nextMonth)
    setSelectedDate(
      new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth(),
        Math.min(selectedDate.getDate(), lastDay),
      ),
    )
  }

  const selectDay = (day) => {
    setSelectedDate(
      new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day),
    )
  }

  const approveAppointment = (id) => {
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status: 'Confirmed' }
          : appointment,
      ),
    )
  }

  const openReschedule = (appointment) => {
    setReschedulingId(appointment.id)
    setRescheduleDate(appointment.date)
    setRescheduleTime(appointment.time)
  }

  const saveReschedule = () => {
    if (!reschedulingId || !rescheduleDate || !rescheduleTime) return

    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === reschedulingId
          ? {
              ...appointment,
              date: rescheduleDate,
              time: rescheduleTime,
              status: 'Pending Confirmation',
            }
          : appointment,
      ),
    )

    const newDate = new Date(`${rescheduleDate}T00:00:00`)
    setSelectedDate(newDate)
    setViewMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1))
    setReschedulingId(null)
  }

  const renderAppointment = (appointment) => (
    <div
      key={appointment.id}
      className="flex flex-col gap-4 border-b border-line p-4 last:border-b-0 lg:flex-row lg:items-center"
    >
      <div className="rounded-control bg-warm px-2 py-2 text-center text-xs font-semibold text-muted lg:w-20 lg:shrink-0">
        <Clock className="mx-auto mb-1 h-4 w-4 text-primary" />
        {appointment.time}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
            {appointment.studentName
              .split(' ')
              .map((part) => part[0])
              .join('')}
          </span>
          <h3 className="font-semibold text-ink">{appointment.studentName}</h3>
          <Badge
            variant={
              appointment.status === 'Confirmed' ? 'success' : 'warning'
            }
          >
            {appointment.status}
          </Badge>
        </div>
        <p className="text-sm text-muted">{appointment.university}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
          <Building2 size={14} />
          {appointment.property}
        </p>
        <p className="mt-1 text-xs text-muted">{appointment.phone}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
        {appointment.status === 'Pending Confirmation' ? (
          <Button
            size="sm"
            leftIcon={Check}
            onClick={() => approveAppointment(appointment.id)}
          >
            Approve
          </Button>
        ) : (
          <Badge variant="success" dot>
            Approved
          </Badge>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => openReschedule(appointment)}
        >
          Reschedule
        </Button>
      </div>
    </div>
  )

  const selectedVisitTitle = selectedVisit
    ? `${selectedVisit.studentName}'s viewing`
    : 'Viewing details'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link to="/owner/dashboard" className="hover:text-primary">
              Portal
            </Link>
            <span>›</span>
            <Link to="/owner/booking-requests" className="hover:text-primary">
              Bookings &amp; Viewings
            </Link>
            <span>›</span>
            <span className="font-medium text-primary">Viewing Appointments</span>
          </div>
          <h1 className="text-2xl font-bold text-ink">Viewing Appointments</h1>
          <p className="mt-1 text-sm text-muted">
            Manage and respond to student viewing requests for your listed properties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="success" dot>
            {appointments.length} Today &amp; Upcoming · {pendingCount} require action
          </Badge>
          <Button
            variant={pendingOnly ? 'primary' : 'outline'}
            leftIcon={Filter}
            aria-pressed={pendingOnly}
            onClick={() => setPendingOnly((current) => !current)}
          >
            {pendingOnly ? 'Pending only' : 'Filter'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-1">
          <Card className="p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-ink">
                <CalendarDays size={17} className="text-primary" />
                {viewMonth.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => changeMonth(-1)}
                  className="rounded-control p-1.5 text-muted hover:bg-warm"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => changeMonth(1)}
                  className="rounded-control p-1.5 text-muted hover:bg-warm"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>

            <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold uppercase text-muted">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <span key={day} className="py-2">
                  {day}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {days.map((day, index) => {
                if (day === null) return <span key={`empty-${index}`} />

                const date = new Date(
                  viewMonth.getFullYear(),
                  viewMonth.getMonth(),
                  day,
                )
                const isSelected = toDateKey(date) === selectedDateKey
                const hasAppointments = appointmentDates.has(toDateKey(date))

                return (
                  <button
                    key={`${viewMonth.getMonth()}-${day}-${index}`}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={date.toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                    onClick={() => selectDay(day)}
                    className={`relative flex h-9 items-center justify-center rounded-full text-xs ${
                      isSelected
                        ? 'bg-primary font-semibold text-white'
                        : 'text-ink hover:bg-primary-soft'
                    }`}
                  >
                    {day}
                    {hasAppointments && !isSelected && (
                      <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 border-t border-line pt-3 text-xs text-muted">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-primary" />
              Showing {appointments.filter((item) => item.date === selectedDateKey).length}{' '}
              appointments{' '}
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
              })}
            </div>
          </Card>

          <Card className="flex items-start gap-3 p-4">
            <div className="rounded-control bg-primary-soft p-2 text-primary">
              <Building2 size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Green View Residence</h3>
              <p className="mt-1 text-xs text-muted">
                Colombo 05 • 2 slots left this week
              </p>
              <Badge className="mt-2" variant="success" dot>
                Active for viewing
              </Badge>
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-ink">
                Appointments for Selected Date
              </h2>
              <div className="flex items-center gap-3">
                <Badge variant="success">
                  {selectedDate.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </Badge>
                <span className="text-xs text-muted">
                  {appointmentsOnSelectedDate.length} scheduled
                </span>
              </div>
            </div>
            <Card padding={false} className="overflow-hidden">
              {appointmentsOnSelectedDate.length > 0 ? (
                appointmentsOnSelectedDate.map(renderAppointment)
              ) : (
                <p className="p-6 text-center text-sm text-muted">
                  No viewing appointments for this date.
                </p>
              )}
            </Card>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-ink">Upcoming Next Week</h2>
              <span className="text-xs text-muted">
                {upcomingAppointments.length > 0
                  ? new Date(`${upcomingAppointments[0].date}T00:00:00`).toLocaleDateString(
                      'en-US',
                      { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' },
                    )
                  : 'No upcoming appointments'}
              </span>
            </div>
            {upcomingAppointments.length > 0 ? (
              <Card padding={false} className="overflow-hidden">
                {upcomingAppointments.map(renderAppointment)}
              </Card>
            ) : (
              <Card className="text-sm text-muted">
                No upcoming appointments scheduled.
              </Card>
            )}
          </section>
        </div>
      </div>

      <section>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-ink">Visited — Ready for Agreement</h2>
          <Badge variant="success">{visitedAppointments.length} completed</Badge>
        </div>
        <p className="mb-3 text-xs text-muted">
          Students who have completed their property viewing and are ready to proceed with a rental agreement.
        </p>
        <div className="grid gap-4 xl:grid-cols-2">
          {visitedAppointments.map((visit) => (
            <Card key={visit.id} className="space-y-4">
              <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warm text-sm font-bold text-ink">
                {visit.studentName
                  .split(' ')
                  .map((part) => part[0])
                  .join('')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink">{visit.studentName}</h3>
                  <Badge variant="success" dot>
                    Visited
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{visit.university}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <MapPin size={13} />
                  {visit.property}
                </p>
                <p className="mt-2 text-xs font-medium text-primary">
                  Viewed: {visit.viewedAt}
                </p>
              </div>
              </div>
              <div className="flex flex-col-reverse gap-2 border-t border-line pt-3 sm:flex-row sm:justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={Eye}
                  className="w-full sm:w-auto"
                  onClick={() => setSelectedVisit(visit)}
                >
                  View Details
                </Button>
                <Button
                  as={Link}
                  to="/owner/generate-agreement"
                  state={{
                    tenantName: visit.studentName,
                    university: visit.university,
                    property: visit.property,
                    viewedAt: visit.viewedAt,
                  }}
                  size="sm"
                  variant="dark"
                  leftIcon={Check}
                  className="w-full sm:w-auto"
                >
                  Create Agreement
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <Modal
        open={Boolean(activeReschedule)}
        onClose={() => setReschedulingId(null)}
        title="Reschedule viewing"
        footer={
          <>
            <Button variant="outline" onClick={() => setReschedulingId(null)}>
              Cancel
            </Button>
            <Button onClick={saveReschedule}>Save new time</Button>
          </>
        }
      >
        {activeReschedule && (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Choose a new appointment time for {activeReschedule.studentName}.
            </p>
            <label className="block text-sm font-medium text-ink">
              Date
              <input
                className="mt-1 w-full rounded-control border border-line px-3 py-2 text-sm"
                type="date"
                value={rescheduleDate}
                onChange={(event) => setRescheduleDate(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-ink">
              Time
              <select
                className="mt-1 w-full rounded-control border border-line px-3 py-2 text-sm"
                value={rescheduleTime}
                onChange={(event) => setRescheduleTime(event.target.value)}
              >
                {['09:00 AM', '10:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'].map(
                  (time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ),
                )}
              </select>
            </label>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selectedVisit)}
        onClose={() => setSelectedVisit(null)}
        title={selectedVisitTitle}
      >
        {selectedVisit && (
          <div className="space-y-2 text-sm text-muted">
            <p>
              <span className="font-medium text-ink">Student:</span>{' '}
              {selectedVisit.studentName}
            </p>
            <p>
              <span className="font-medium text-ink">University:</span>{' '}
              {selectedVisit.university}
            </p>
            <p>
              <span className="font-medium text-ink">Property:</span>{' '}
              {selectedVisit.property}
            </p>
            <p>
              <span className="font-medium text-ink">Viewed:</span>{' '}
              {selectedVisit.viewedAt}
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ViewingAppointments
