import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Download,
  FileCheck2,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  Signature,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import { useModule3 } from '../../context/useModule3'

function RentalAgreement() {
  const { rentalAgreement } = useModule3()
  const [signatureName, setSignatureName] = useState(rentalAgreement.tenantName)
  const [agreed, setAgreed] = useState(false)
  const [notice, setNotice] = useState('')
  const [propertyName, propertyUnit] = rentalAgreement.property.split(' • ')
  const monthlyRent = Number(rentalAgreement.monthlyRent)
  const securityDeposit = Number(rentalAgreement.securityDeposit)
  const termMonths = Number(rentalAgreement.termMonths)
  const leaseStart = new Date(`${rentalAgreement.leaseStartDate}T00:00:00`)
  const leaseEnd = new Date(
    leaseStart.getFullYear(),
    leaseStart.getMonth() + termMonths,
    leaseStart.getDate() - 1,
  )
  const formatAgreementDate = (date) =>
    date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  const terms = [
    {
      number: '1',
      title: 'Tenancy Period & Occupancy',
      text: `Valid for a fixed period of ${termMonths} months starting ${formatAgreementDate(leaseStart)} to ${formatAgreementDate(leaseEnd)}. Assigned to primary tenant ${rentalAgreement.tenantName} exclusively for personal residential and educational lodging.`,
    },
    {
      number: '2',
      title: 'Rent & Utilities',
      text: `Recurring rent of Rs. ${monthlyRent.toLocaleString()} is payable on or before the 5th day of each calendar month via BoardMate secure escrow. Electricity and water consumption are tracked via dedicated sub-meters and billed at statutory utility rates.`,
    },
    {
      number: '3',
      title: 'Security Deposit',
      text: `A security deposit of Rs. ${securityDeposit.toLocaleString()} is held securely in institutional BoardMate escrow. The deposit is fully refundable within 14 business days following check-out inspection, subject to standard wear and tear assessments.`,
    },
  ]

  const handleSign = (event) => {
    event.preventDefault()
    setNotice(
      'This frontend preview cannot sign or submit a legal agreement. Connect a secure e-signature service to complete signing.',
    )
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs text-muted">
            <Link to="/student/bookings" className="hover:text-primary">
              Bookings
            </Link>
            <ChevronRight size={13} />
            <span>Rental Agreement</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Rental Agreement
          </h1>
          <p className="mt-1 text-sm text-muted">
            Review the tenancy agreement and signature process for your booking.
          </p>
        </div>
        <Badge
          variant={
            rentalAgreement.status === 'Signed'
              ? 'success'
              : rentalAgreement.status === 'Draft'
                ? 'neutral'
                : 'warning'
          }
          dot
        >
          {rentalAgreement.status}
        </Badge>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-primary-soft p-2.5 text-primary">
              <Building2 size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-muted">Property &amp; Unit</p>
              <p className="truncate text-xs font-semibold text-ink">
                {propertyName}
              </p>
              <p className="text-[10px] text-muted">{propertyUnit}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-warm p-2.5 text-muted">
              <Wallet size={18} />
            </span>
            <div>
              <p className="text-[10px] text-muted">Monthly Rent</p>
              <p className="text-xs font-semibold text-ink">
                Rs. {monthlyRent.toLocaleString()} / mo
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-warm p-2.5 text-muted">
              <LockKeyhole size={18} />
            </span>
            <div>
              <p className="text-[10px] text-muted">Security Deposit</p>
              <p className="text-xs font-semibold text-ink">
                Rs. {securityDeposit.toLocaleString()} (1 mo)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-primary-soft p-2.5 text-primary">
              <ShieldCheck size={18} />
            </span>
            <div>
              <p className="text-[10px] text-muted">Landlord Details</p>
              <p className="text-xs font-semibold text-ink">Ruwan Perera</p>
              <p className="inline-flex items-center gap-1 text-[10px] text-primary">
                Verified <CheckCircle2 size={11} />
              </p>
            </div>
          </div>
        </div>
      </Card>

      {notice && (
        <p
          role="status"
          className="rounded-control border border-warning/20 bg-warning-soft/40 px-4 py-3 text-sm text-ink"
        >
          {notice}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Tenancy Terms &amp; Conditions
              </h2>
              <p className="mt-1 text-[10px] text-muted">
                Ref: #BM-2025-8842 · February 2025
              </p>
            </div>
            <Badge variant="neutral">Standard Lease</Badge>
          </div>

          <div className="space-y-3">
            {terms.map((term) => (
              <section
                key={term.number}
                  id={term.number === '1' ? 'terms' : undefined}
                className="rounded-card border border-line bg-page p-4"
              >
                <h3 className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[10px] font-bold text-primary">
                    {term.number}
                  </span>
                  {term.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {term.text}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={Download}
              onClick={handlePrint}
            >
              Print / Save as PDF
            </Button>
            <span className="text-[10px] text-muted">Preview copy</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Sign &amp; Accept</h2>
            <p className="mt-1 text-xs text-muted">
              Review and provide your digital signature to complete your
              booking.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary-soft p-1.5 text-primary">
                <GraduationCap size={14} />
              </span>
              <span className="text-xs font-semibold text-ink">
                {rentalAgreement.tenantName}
              </span>
            </div>
            <span className="text-[10px] text-muted">
              {rentalAgreement.university}
            </span>
          </div>

          <form onSubmit={handleSign} className="mt-4 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="agreement-signature"
                  className="text-xs font-semibold text-ink"
                >
                  Digital Signature
                </label>
                <button
                  type="button"
                  onClick={() => setSignatureName('')}
                  className="text-[10px] text-muted hover:text-primary"
                >
                  Clear / Redraw
                </button>
              </div>
              <input
                id="agreement-signature"
                value={signatureName}
                onChange={(event) => setSignatureName(event.target.value)}
                placeholder="Type your full name as a signature"
                className="w-full rounded-control border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <div className="mt-2 flex min-h-24 flex-col items-center justify-center rounded-control border border-dashed border-line bg-page px-4 py-3 text-center">
                {signatureName.trim() ? (
                  <>
                    <span className="font-serif text-3xl italic text-primary">
                      {signatureName.trim()}
                    </span>
                    <span className="mt-1 text-[9px] uppercase tracking-wide text-muted">
                      Signature preview — not submitted
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-muted">
                    Enter your name above to preview your signature.
                  </span>
                )}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 accent-primary"
              />
              <span>
                I have read and agree to the{' '}
                <a href="#terms" className="font-semibold text-primary underline">
                  Tenancy Terms &amp; Conditions
                </a>{' '}
                and BoardMate Community Standards.
              </span>
            </label>

            <Button
              type="submit"
              fullWidth
              leftIcon={Signature}
              disabled={!agreed || !signatureName.trim()}
            >
              Sign &amp; Accept Agreement
            </Button>
          </form>

          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() =>
                setNotice(
                  'Your change request has not been sent. Connect agreement messaging to contact the landlord.',
                )
              }
              className="text-[11px] font-medium text-muted hover:text-primary"
            >
              Decline or Request Changes
            </button>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-control bg-primary-soft/60 p-3 text-[10px] leading-relaxed text-muted">
            <FileCheck2 size={14} className="mt-0.5 shrink-0 text-primary" />
            Sample agreement preview only; signing, delivery, and legal
            validation are not connected to a backend. Review actual lease terms
            with the landlord before signing.
          </div>
        </Card>
      </div>
    </div>
  )
}

export default RentalAgreement
