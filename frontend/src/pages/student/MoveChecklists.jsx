import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  DoorOpen,
  KeyRound,
  PackageCheck,
  ShieldCheck,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'

const checklistPhases = {
  moveIn: {
    label: 'Move-in',
    title: 'Move-in checklist',
    description:
      'Record the room condition together before the tenancy begins. This gives both sides a shared reference for the end-of-tenancy inspection.',
    timing: 'Complete on or before your move-in date',
    icon: DoorOpen,
    items: [
      {
        id: 'room-condition',
        title: 'Inspect the room and furniture',
        detail: 'Note existing marks, damage, and the condition of supplied items.',
      },
      {
        id: 'photos',
        title: 'Take condition photos',
        detail: 'Keep clear, dated photos of the room and any existing damage.',
      },
      {
        id: 'utilities',
        title: 'Record meter readings',
        detail: 'Write down relevant electricity or water readings, if applicable.',
      },
      {
        id: 'keys',
        title: 'Confirm keys and access',
        detail: 'Check the number of keys and how to access shared areas.',
      },
      {
        id: 'safety',
        title: 'Check safety and essential facilities',
        detail: 'Confirm doors, windows, lights, and agreed appliances work.',
      },
      {
        id: 'agreement',
        title: 'Review the rental agreement',
        detail: 'Make sure both parties have the agreed dates, rent, and deposit details.',
      },
    ],
  },
  moveOut: {
    label: 'Move-out',
    title: 'Move-out checklist',
    description:
      'Use this near the end of the tenancy to compare the room with the move-in record and document anything that needs follow-up.',
    timing: 'Start before your agreed move-out date',
    icon: PackageCheck,
    items: [
      {
        id: 'belongings',
        title: 'Remove personal belongings',
        detail: 'Clear the room and any storage or shared areas you used.',
      },
      {
        id: 'cleaning',
        title: 'Clean the room',
        detail: 'Leave the room and supplied furniture in the agreed condition.',
      },
      {
        id: 'condition',
        title: 'Review room condition together',
        detail: 'Compare the room with the move-in notes and photos.',
      },
      {
        id: 'final-readings',
        title: 'Record final meter readings',
        detail: 'Note final readings if utilities are billed separately.',
      },
      {
        id: 'return-keys',
        title: 'Return keys and access items',
        detail: 'Confirm all keys and access cards have been returned.',
      },
      {
        id: 'rent-deposit',
        title: 'Review final rent and deposit',
        detail: 'Check outstanding amounts and agree any deposit follow-up separately.',
      },
    ],
  },
}

function MoveChecklists({ bookings }) {
  const { bookingId } = useParams()
  const booking = bookings.find((item) => item.id === bookingId)
  const [activePhase, setActivePhase] = useState('moveIn')
  const [completedItems, setCompletedItems] = useState({ moveIn: [], moveOut: [] })
  const [notes, setNotes] = useState({ moveIn: '', moveOut: '' })
  const [notice, setNotice] = useState('')

  if (!booking || booking.status !== 'Confirmed') {
    const message = booking
      ? `This booking is ${booking.status.toLowerCase()}. Checklists are available after the owner confirms a booking.`
      : 'This booking could not be found. It may have been removed.'

    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Checklist unavailable
        </h1>
        <Card>
          <p className="text-sm text-muted">{message}</p>
          <Button
            as={Link}
            to="/student/bookings"
            variant="outline"
            size="sm"
            className="mt-4"
          >
            Back to My Bookings
          </Button>
        </Card>
      </div>
    )
  }

  const phase = checklistPhases[activePhase]
  const doneItems = completedItems[activePhase]
  const progress = Math.round((doneItems.length / phase.items.length) * 100)
  const isComplete = doneItems.length === phase.items.length

  const toggleItem = (itemId) => {
    setCompletedItems((current) => ({
      ...current,
      [activePhase]: current[activePhase].includes(itemId)
        ? current[activePhase].filter((id) => id !== itemId)
        : [...current[activePhase], itemId],
    }))
    setNotice('')
  }

  const markReady = () => {
    setNotice(
      `${phase.label} checklist is ready for the owner to review. This demo does not send or save it.`,
    )
  }

  const PhaseIcon = phase.icon

  return (
    <div className="space-y-6">
      <Link
        to="/student/bookings"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft size={16} />
        Back to My Bookings
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Rental checklists
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            In a live system, these checklists should unlock after a booking is
            confirmed: record room condition at move-in, then compare and review
            it again near move-out.
          </p>
        </div>
        <Badge variant="neutral" dot>Demo checklist</Badge>
      </div>

      <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="rounded-control bg-primary-soft p-2.5 text-primary">
            <ClipboardCheck size={20} />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">
              {booking.propertyName}
            </p>
            <p className="mt-1 text-xs text-muted">
              Booking {booking.id} · Confirmed · Move-in {booking.moveInDate}
            </p>
          </div>
        </div>
        <Button
          as={Link}
          to="/student/rental-agreement"
          variant="outline"
          size="sm"
          leftIcon={ShieldCheck}
          className="shrink-0"
        >
          View rental agreement
        </Button>
      </Card>

      <div
        role="tablist"
        aria-label="Move checklist type"
        className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-card bg-warm p-1"
      >
        {Object.entries(checklistPhases).map(([key, item]) => (
          <button
            key={key}
            id={`${key}-tab`}
            type="button"
            role="tab"
            aria-selected={activePhase === key}
            aria-controls="checklist-panel"
            onClick={() => {
              setActivePhase(key)
              setNotice('')
            }}
            className={`shrink-0 rounded-control px-4 py-2 text-sm font-semibold transition-colors ${
              activePhase === key
                ? 'bg-white text-primary shadow-card'
                : 'text-muted hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section
        id="checklist-panel"
        role="tabpanel"
        aria-labelledby={`${activePhase}-tab`}
        className="space-y-5"
      >
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="rounded-control bg-primary-soft p-2.5 text-primary">
                <PhaseIcon size={20} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-ink">{phase.title}</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted">
                  {phase.description}
                </p>
                <p className="mt-2 text-xs font-medium text-primary">
                  {phase.timing}
                </p>
              </div>
            </div>
            <div className="min-w-32 rounded-control bg-page px-3 py-2 text-sm">
              <p className="font-semibold text-ink">
                {doneItems.length} of {phase.items.length} complete
              </p>
              <p className="mt-0.5 text-xs text-muted">{progress}% complete</p>
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-warm">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </Card>

        <Card padding={false}>
          <ul className="divide-y divide-line">
            {phase.items.map((item) => {
              const checked = doneItems.includes(item.id)
              return (
                <li key={item.id}>
                  <label className="flex cursor-pointer gap-3 px-5 py-4 hover:bg-page/60">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-primary"
                    />
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-ink">
                        {item.title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted">
                        {item.detail}
                      </span>
                    </span>
                    {checked && (
                      <Check
                        size={17}
                        aria-label="Completed"
                        className="mt-0.5 shrink-0 text-primary"
                      />
                    )}
                  </label>
                </li>
              )
            })}
          </ul>

          <div className="space-y-3 border-t border-line bg-page/50 p-5">
            <label
              htmlFor={`${activePhase}-notes`}
              className="block text-sm font-semibold text-ink"
            >
              Notes for the owner
            </label>
            <textarea
              id={`${activePhase}-notes`}
              value={notes[activePhase]}
              onChange={(event) =>
                setNotes((current) => ({
                  ...current,
                  [activePhase]: event.target.value,
                }))
              }
              rows={3}
              placeholder="Record existing damage, missing items, or anything both parties should follow up on."
              className="w-full resize-y rounded-control border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {notice && (
              <p role="status" className="rounded-control bg-primary-soft px-3 py-2 text-sm text-primary">
                {notice}
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                Checklist progress and notes are temporary demo data and reset
                when you leave or refresh this page.
              </p>
              <Button
                size="sm"
                leftIcon={Check}
                disabled={!isComplete}
                onClick={markReady}
                className="shrink-0"
              >
                Mark ready for owner review
              </Button>
            </div>
          </div>
        </Card>
      </section>

      <p className="flex items-start gap-2 text-xs leading-5 text-muted">
        <KeyRound size={14} className="mt-0.5 shrink-0 text-primary" />
        In a live system, both parties would confirm the checklist, attach
        condition photos, and keep the signed record with the tenancy. A
        move-out inspection can inform deposit review, but should not
        automatically trigger a deduction or refund.
      </p>
    </div>
  )
}

export default MoveChecklists
