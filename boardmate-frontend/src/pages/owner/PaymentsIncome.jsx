import { useState } from 'react'
import {
  Building2,
  ChevronDown,
  Clock3,
  CreditCard,
  Landmark,
  TrendingUp,
} from 'lucide-react'
import Badge from '../../components/common/Badge'
import Card from '../../components/common/Card'
import OwnerManagementTabs from './OwnerManagementTabs'

const transactions = [
  {
    date: '12 Apr 2025',
    tenant: 'Piyu Hansi',
    initials: 'PH',
    property: 'Sunrise House - Rm 108',
    amount: 25000,
    status: 'Paid',
    avatar: 'bg-primary-soft text-primary',
  },
  {
    date: '10 Apr 2025',
    tenant: 'Dinuka Silva',
    initials: 'DS',
    property: 'Greenfield Lodge - Rm 04',
    amount: 22000,
    status: 'Paid',
    avatar: 'bg-sky-100 text-sky-700',
  },
  {
    date: '08 Apr 2025',
    tenant: 'Kasun Alwis',
    initials: 'KA',
    property: 'Sunrise House - Rm 202',
    amount: 18000,
    status: 'Pending',
    avatar: 'bg-orange-100 text-orange-700',
  },
  {
    date: '05 Apr 2025',
    tenant: 'Nadeesha Jayawardena',
    initials: 'NJ',
    property: 'Lakeview Annex - Studio B',
    amount: 35000,
    status: 'Paid',
    avatar: 'bg-pink-100 text-pink-700',
  },
  {
    date: '03 Apr 2025',
    tenant: 'Kaveen Senanayake',
    initials: 'KS',
    property: 'Sunrise House - Rm 105',
    amount: 17000,
    status: 'Pending',
    avatar: 'bg-indigo-100 text-indigo-700',
  },
  {
    date: '01 Apr 2025',
    tenant: 'Chamath Perera',
    initials: 'CP',
    property: 'Greenfield Lodge - Rm 02',
    amount: 33000,
    status: 'Paid',
    avatar: 'bg-slate-100 text-slate-700',
  },
]

const formatCurrency = (amount) => `Rs. ${amount.toLocaleString('en-US')}`

function PaymentsIncome() {
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const filteredTransactions =
    statusFilter === 'All Statuses'
      ? transactions
      : transactions.filter((transaction) => transaction.status === statusFilter)

  return (
    <div className="space-y-5">
      <OwnerManagementTabs />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Payments &amp; Income
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track revenue streams, invoice status, and transaction breakdown
          across properties.
        </p>
      </div>

      <section
        aria-label="Payments and income summary"
        className="grid gap-3 lg:grid-cols-3"
      >
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Total Income
              </p>
              <p className="mt-1 text-2xl font-bold leading-tight text-ink">
                Rs. 150,000
              </p>
              <p className="mt-1 text-[10px] text-muted">This month (Apr 2025)</p>
            </div>
            <span className="rounded-control bg-primary-soft p-2 text-primary">
              <TrendingUp size={17} />
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Pending Payments
              </p>
              <p className="mt-1 text-2xl font-bold leading-tight text-ink">
                Rs. 35,000
              </p>
              <p className="mt-1 text-[10px] text-warning">
                2 outstanding invoices
              </p>
            </div>
            <span className="rounded-control bg-warning-soft p-2 text-warning">
              <Clock3 size={17} />
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                Platform Fees
              </p>
              <p className="mt-1 text-2xl font-bold leading-tight text-ink">
                Rs. 5,000
              </p>
              <p className="mt-1 text-[10px] text-muted">
                Standard platform commission
              </p>
            </div>
            <span className="rounded-control bg-warm p-2 text-muted">
              <Landmark size={17} />
            </span>
          </div>
        </Card>
      </section>

      <Card padding={false} className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">Transaction History</h2>
            <Badge variant="neutral">{filteredTransactions.length} Total</Badge>
          </div>
          <label className="relative self-start">
            <span className="sr-only">Filter transaction status</span>
            <select
              aria-label="Filter transaction status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="appearance-none rounded-control border border-line bg-white py-2 pl-3 pr-8 text-xs text-ink outline-none focus:border-primary"
            >
              <option>All Statuses</option>
              <option>Paid</option>
              <option>Pending</option>
            </select>
            <ChevronDown
              size={13}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead className="bg-page text-[10px] font-medium uppercase tracking-wide text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Tenant Name</th>
                <th className="px-4 py-3 font-medium">Property</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
                <th className="px-4 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.date} className="hover:bg-page/60">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">
                    {transaction.date}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex min-w-[170px] items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${transaction.avatar}`}
                      >
                        {transaction.initials}
                      </span>
                      <span className="text-xs font-semibold text-ink">
                        {transaction.tenant}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 size={13} className="shrink-0 text-muted/70" />
                      {transaction.property}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold text-ink">
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge
                      variant={transaction.status === 'Paid' ? 'success' : 'warning'}
                      dot
                    >
                      {transaction.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted">
                    No transactions match this status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2 border-t border-line px-4 py-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing {filteredTransactions.length ? '1' : '0'} to{' '}
            {filteredTransactions.length} of {filteredTransactions.length}{' '}
            transactions
          </span>
          <span className="inline-flex items-center gap-1">
            <CreditCard size={12} />
            Sample transaction data for the frontend preview
          </span>
        </div>
      </Card>
    </div>
  )
}

export default PaymentsIncome
