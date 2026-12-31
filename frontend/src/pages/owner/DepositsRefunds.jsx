import { useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Landmark,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import OwnerManagementTabs from './OwnerManagementTabs'

const deposits = [
  {
    tenant: 'Piyu Hansi',
    university: 'University of Moratuwa',
    initials: 'PH',
    property: 'Green View Residence',
    room: 'Studio #2B',
    amount: 22000,
    heldSince: '15 Jan 2025',
    moveOut: '14 Jan 2026',
    status: 'Held in Escrow',
    avatar: 'bg-primary-soft text-primary',
  },
  {
    tenant: 'Kavindu Silva',
    university: 'University of Colombo',
    initials: 'KS',
    property: 'Sunrise Boarding House',
    room: 'Unit 3',
    amount: 16000,
    heldSince: '01 Aug 2024',
    moveOut: '30 Jul 2025',
    status: 'Refunded',
    avatar: 'bg-orange-100 text-orange-700',
  },
  {
    tenant: 'Nethmi Fernando',
    university: 'SLIIT',
    initials: 'NF',
    property: 'Maple Lodge',
    room: 'Room 28',
    amount: 18500,
    heldSince: '10 Nov 2024',
    moveOut: '09 May 2025',
    status: 'Pending Inspection',
    avatar: 'bg-emerald-100 text-emerald-700',
  },
  {
    tenant: 'Danuka Perera',
    university: 'University of Kelaniya',
    initials: 'DP',
    property: 'City Nest',
    room: 'Room 4A',
    amount: 24000,
    heldSince: '05 Feb 2025',
    moveOut: '04 Feb 2026',
    status: 'Held in Escrow',
    avatar: 'bg-slate-100 text-slate-700',
  },
]

const formatCurrency = (amount) => `Rs. ${amount.toLocaleString('en-US')}`

function DepositsRefunds() {
  const [notice, setNotice] = useState('')

  const handleAction = (deposit, action) => {
    if (action === 'refund') {
      setNotice(
        `A refund for ${deposit.tenant} requires backend/payment-provider integration; no funds were moved.`,
      )
    } else if (action === 'receipt') {
      setNotice(`Receipt access for ${deposit.tenant} is not connected yet.`)
    } else {
      setNotice(`Inspection details for ${deposit.tenant} are not connected yet.`)
    }
  }

  return (
    <div className="space-y-5">
      <OwnerManagementTabs />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Deposits &amp; Refunds
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Manage security deposits held in escrow and process student
            move-out refunds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={Wallet}
            onClick={() =>
              setNotice('Subscription management is not connected yet.')
            }
          >
            Manage Subscriptions
          </Button>
          <div className="flex items-center gap-2 rounded-control border border-primary/10 bg-primary-soft px-3 py-2 text-xs">
            <ShieldCheck size={15} className="text-primary" />
            <span className="text-muted">Escrow Balance</span>
            <strong className="text-primary">Rs. 80,500</strong>
          </div>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-control border border-primary/10 bg-primary-soft px-4 py-3 text-sm text-primary"
        >
          {notice}
        </p>
      )}

      <Card padding={false} className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">Escrow Accounts</h2>
            <Badge variant="success">4 Active Tenancies</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Held in Trust
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Released/Settled
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-page text-[9px] font-medium uppercase tracking-wide text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-3 font-medium">Tenant Name</th>
                <th className="px-4 py-3 font-medium">Property &amp; Room</th>
                <th className="px-4 py-3 font-medium">Deposit Amount</th>
                <th className="px-4 py-3 font-medium">Deposit Date &amp; Term</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {deposits.map((deposit) => (
                <tr key={deposit.tenant} className="hover:bg-page/60">
                  <td className="px-4 py-3">
                    <div className="flex min-w-[145px] items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${deposit.avatar}`}
                      >
                        {deposit.initials}
                      </span>
                      <span>
                        <span className="block text-xs font-semibold text-ink">
                          {deposit.tenant}
                        </span>
                        <span className="block text-[9px] text-muted">
                          {deposit.university}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block text-xs font-medium text-ink">
                      {deposit.property}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {deposit.room}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-ink">
                    {formatCurrency(deposit.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-start gap-1.5">
                      <CalendarDays
                        size={12}
                        className="mt-0.5 shrink-0 text-muted"
                      />
                      <span className="text-[10px] leading-4 text-ink">
                        <span className="block">Held since {deposit.heldSince}</span>
                        <span className="block text-muted">
                          Move-out {deposit.moveOut}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {deposit.status === 'Held in Escrow' ? (
                      <Badge variant="warning" dot>
                        Held in Escrow
                      </Badge>
                    ) : deposit.status === 'Refunded' ? (
                      <Badge variant="success" dot>
                        Refunded
                      </Badge>
                    ) : (
                      <Badge variant="neutral" dot>
                        Pending Inspection
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {deposit.status === 'Held in Escrow' ? (
                      <Button
                        size="sm"
                        leftIcon={Landmark}
                        className="px-2.5 py-1.5 text-[10px]"
                        onClick={() => handleAction(deposit, 'refund')}
                      >
                        Process Refund
                      </Button>
                    ) : deposit.status === 'Refunded' ? (
                      <button
                        type="button"
                        onClick={() => handleAction(deposit, 'receipt')}
                        className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted hover:text-primary"
                      >
                        <FileText size={13} />
                        View Receipt
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAction(deposit, 'inspection')}
                        className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted hover:text-primary"
                      >
                        <ClipboardCheck size={13} />
                        Check Inspection
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-line px-4 py-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>Showing 4 active deposit records</span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={12} className="shrink-0 text-primary" />
            Sample deposit data; connect escrow and payment services before
            processing live funds.
          </span>
        </div>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted">
        <ShieldCheck size={14} className="shrink-0 text-primary" />
        Deposits and refund actions shown here are frontend demo data.
      </p>
    </div>
  )
}

export default DepositsRefunds
