import { useState } from 'react'
import {
  CalendarDays,
  Check,
  FileText,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import { useModule3 } from '../../context/useModule3'

const applicants = [
  {
    name: 'Piyu Hansi',
    university: 'University of Moratuwa',
    property: 'Green View Residence • Deluxe Single Room #204',
    monthlyRent: '22000',
  },
  {
    name: 'Kavindu Silva',
    university: 'SLIIT • Computing',
    property: 'Sunrise Boarding House • Single Room #1A',
    monthlyRent: '18500',
  },
  {
    name: 'Nethmi Fernando',
    university: 'University of Colombo • Faculty of Science',
    property: 'Green View Residence • Deluxe Balcony Unit',
    monthlyRent: '22000',
  },
  {
    name: 'Dinuka Perera',
    university: 'University of Kelaniya',
    property: 'Maple Lodge • Room 2R',
    monthlyRent: '20000',
  },
]

function GenerateAgreement() {
  const { generateAgreement, saveAgreementDraft } = useModule3()
  const { state } = useLocation()
  const initialApplicant = applicants.find(
    (applicant) => applicant.name === state?.tenantName,
  )
  const [tenantName, setTenantName] = useState(state?.tenantName ?? '')
  const [property, setProperty] = useState(
    state?.property ?? initialApplicant?.property ?? applicants[0].property,
  )
  const [leaseStartDate, setLeaseStartDate] = useState('2025-05-01')
  const [monthlyRent, setMonthlyRent] = useState(
    initialApplicant?.monthlyRent ?? '22000',
  )
  const [termMonths, setTermMonths] = useState('12')
  const [includeHouseRules, setIncludeHouseRules] = useState(true)
  const [enableRentCollection, setEnableRentCollection] = useState(true)
  const [notice, setNotice] = useState('')

  const applicant = applicants.find(
    (item) => item.name === tenantName,
  )
  const termStart = new Date(`${leaseStartDate}T00:00:00`)
  const getTermRange = (months) => {
    const termEnd = new Date(
      termStart.getFullYear(),
      termStart.getMonth() + months,
      0,
    )
    return `${termStart.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })} – ${termEnd.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })}`
  }

  const updateTenant = (name) => {
    const selectedApplicant = applicants.find((item) => item.name === name)
    setTenantName(name)
    if (selectedApplicant) {
      setProperty(selectedApplicant.property)
      setMonthlyRent(selectedApplicant.monthlyRent)
    }
    setNotice('')
  }

  const agreementDetails = () => ({
    tenantName,
    university: applicant?.university ?? '',
    property,
    leaseStartDate,
    monthlyRent: Number(monthlyRent),
    securityDeposit: Number(monthlyRent),
    termMonths: Number(termMonths),
    includeHouseRules,
    enableRentCollection,
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    generateAgreement(agreementDetails())
    setNotice(
      `Agreement draft for ${tenantName} is available in the student preview. Sending it requires backend integration.`,
    )
  }

  const handleSaveDraft = () => {
    saveAgreementDraft(agreementDetails())
    setNotice(`Draft for ${tenantName} is saved in this app preview only.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted">
            <Link to="/owner/booking-requests" className="hover:text-primary">
              Bookings
            </Link>
            <span>›</span>
            <span className="font-medium text-ink">Generate Agreement</span>
          </div>
          <h1 className="text-2xl font-bold text-ink">Generate Agreement</h1>
          <p className="mt-1 text-sm text-muted">
            Create a rental agreement draft from approved student booking
            details. Sending it requires backend integration.
          </p>
        </div>
        <Badge variant="success" dot>
          Standard Lease 2025
        </Badge>
      </div>

      <Card padding={false} className="mx-auto max-w-5xl overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-control bg-primary-soft p-2.5 text-primary">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-ink">
                New Rental Agreement Details
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Review the details before saving a draft. Sending it requires
                backend integration.
              </p>
            </div>
          </div>
          <Badge variant="success">Step 1 of 1</Badge>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="agreement-tenant"
              className="text-sm font-medium text-ink"
            >
              Select Tenant <span className="text-danger">*</span>
            </label>
            <span className="text-xs text-muted">
              {applicants.length} Pending Final Agreements
            </span>
          </div>
          <select
            id="agreement-tenant"
            required
            value={tenantName}
            onChange={(event) => updateTenant(event.target.value)}
            className="w-full rounded-control border border-line bg-warm px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="" disabled>
              Choose verified applicant...
            </option>
            {applicants.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name} — {item.university}
              </option>
            ))}
          </select>
          <p className="-mt-3 text-xs text-muted">
            Only approved applicants awaiting formal documentation are listed.
          </p>

          {applicant && (
            <div className="-mt-2 rounded-control bg-primary-soft px-3 py-2 text-xs text-primary">
              Selected applicant: {applicant.university}
            </div>
          )}

          <div>
            <label
              htmlFor="agreement-property"
              className="mb-1.5 block text-sm font-medium text-ink"
            >
              Select Property &amp; Unit <span className="text-danger">*</span>
            </label>
            <select
              id="agreement-property"
              required
              value={property}
              onChange={(event) => setProperty(event.target.value)}
              className="w-full rounded-control border border-line bg-warm px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {applicants.map((item) => (
                <option key={item.property} value={item.property}>
                  {item.property}
                </option>
              ))}
              {state?.property &&
                !applicants.some((item) => item.property === state.property) && (
                  <option value={state.property}>{state.property}</option>
                )}
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Input
                label={
                  <>
                    Lease Start Date <span className="text-danger">*</span>
                  </>
                }
                type="date"
                required
                value={leaseStartDate}
                onChange={(event) => setLeaseStartDate(event.target.value)}
              />
              <p className="mt-1 text-xs text-muted">
                Official move-in &amp; hand-over date.
              </p>
            </div>
            <div>
              <label
                htmlFor="monthly-rent"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Monthly Rent Amount (LKR) <span className="text-danger">*</span>
              </label>
              <div className="flex overflow-hidden rounded-control border border-line bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <span className="flex items-center border-r border-line bg-warm px-3 text-sm text-muted">
                  Rs.
                </span>
                <input
                  id="monthly-rent"
                  className="min-w-0 flex-1 px-3 py-2.5 text-sm text-ink outline-none"
                  type="number"
                  min="1"
                  required
                  value={monthlyRent}
                  onChange={(event) => setMonthlyRent(event.target.value)}
                />
              </div>
              <p className="mt-1 text-xs text-muted">
                Security deposit (1 mo. = Rs. {Number(monthlyRent || 0).toLocaleString()}
                ) applied automatically.
              </p>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">
              Agreement Term Duration <span className="text-danger">*</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { months: '12', title: '12-Month Academic Term', note: 'Full Year' },
                { months: '6', title: '6-Month Semester Term', note: 'Semester' },
              ].map((term) => (
                <label
                  key={term.months}
                  className={`flex cursor-pointer items-start gap-3 rounded-control border p-3 transition-colors ${
                    termMonths === term.months
                      ? 'border-primary bg-primary-soft'
                      : 'border-line bg-warm hover:border-primary/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="termMonths"
                    value={term.months}
                    checked={termMonths === term.months}
                    onChange={(event) => setTermMonths(event.target.value)}
                    className="mt-1 accent-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">
                      {term.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {getTermRange(Number(term.months))} ({term.note})
                    </span>
                  </span>
                  <CalendarDays size={17} className="mt-0.5 shrink-0 text-primary" />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-3 rounded-card bg-warm p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={includeHouseRules}
                onChange={(event) => setIncludeHouseRules(event.target.checked)}
                className="mt-1 accent-primary"
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Include Standard Utility &amp; Quiet Hours Clauses
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  Applies standard university housing bylaws (quiet hours
                  10:00 PM – 6:00 AM, sub-metered water/electricity billing).
                </span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={enableRentCollection}
                onChange={(event) => setEnableRentCollection(event.target.checked)}
                className="mt-1 accent-primary"
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Enable Automated Rent Collection
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  Automated reminders and bank transfers are not connected in
                  this preview.
                </span>
              </span>
            </label>
          </div>

          {notice && (
            <p
              role="status"
              className="rounded-control bg-primary-soft p-3 text-sm text-primary"
            >
              {notice}
            </p>
          )}

          <div className="space-y-3 border-t border-line pt-5">
            <Button
              type="submit"
              fullWidth
              size="lg"
              leftIcon={Check}
              disabled={!tenantName || !property || !leaseStartDate || !monthlyRent}
            >
              Generate Agreement Draft
            </Button>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
              <Button
                type="button"
                variant="ghost"
                onClick={handleSaveDraft}
                disabled={!tenantName || !property || !leaseStartDate || !monthlyRent}
              >
                Save as Draft
              </Button>
              <span className="self-center text-muted">•</span>
              <Button as={Link} to="/owner/viewing-appointments" variant="ghost">
                Cancel &amp; Exit
              </Button>
            </div>
          </div>
        </form>
      </Card>

      <p className="flex items-center justify-center gap-2 text-center text-xs text-muted">
        <LockKeyhole size={14} className="text-primary" />
        This is a local preview only. Legal review, e-signature, and dispatch
        require backend integration.
        <ShieldCheck size={14} className="text-primary" />
      </p>
    </div>
  )
}

export default GenerateAgreement
