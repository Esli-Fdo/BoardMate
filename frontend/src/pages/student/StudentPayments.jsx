import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
} from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Modal from '../../components/common/Modal'

const paymentStats = [
  {
    title: 'Total Paid',
    value: 245000,
    subtitle: 'Last 6 months · 5 transactions',
    icon: CheckCircle2,
    iconClass: 'bg-primary-soft text-primary',
  },
  {
    title: 'Pending Payments',
    value: 35000,
    subtitle: 'Due on 15 Apr 2025 · 1 invoice',
    icon: Clock3,
    iconClass: 'bg-warning-soft text-warning',
  },
  {
    title: 'Late Penalties',
    value: 5000,
    subtitle: '1 late notice pending review',
    icon: AlertCircle,
    iconClass: 'bg-danger-soft text-danger',
  },
]

const initialTransactions = [
  {
    id: 'STX-01',
    date: '12 Apr 2025',
    title: 'Monthly Rent (April 2025)',
    subtitle: 'Inv #BM-88419',
    property: 'Green View Residence – Room #2B',
    amount: 18000,
    status: 'Paid',
    category: 'Rent',
  },
  {
    id: 'STX-02',
    date: '05 Apr 2025',
    title: 'Security Deposit',
    subtitle: 'Refundable Tenancy Bond',
    property: 'Green View Residence',
    amount: 36000,
    status: 'Pending',
    category: 'Security Deposit',
  },
  {
    id: 'STX-03',
    date: '28 Mar 2025',
    title: 'Monthly Rent (March 2025)',
    subtitle: 'Inv #BM-86512',
    property: 'Green View Residence',
    amount: 18000,
    status: 'Paid',
    category: 'Rent',
  },
  {
    id: 'STX-04',
    date: '15 Mar 2025',
    title: 'Late Payment Fee',
    subtitle: 'Overdue Tenancy Surcharge',
    property: 'Sunrise Boarding House',
    amount: 2000,
    status: 'Paid',
    category: 'Late Fees',
  },
  {
    id: 'STX-05',
    date: '10 Mar 2025',
    title: 'Monthly Rent (February 2025)',
    subtitle: 'Inv #BM-82103',
    property: 'Sunrise Boarding House',
    amount: 14000,
    status: 'Paid',
    category: 'Rent',
  },
]

const filters = [
  { id: 'all', label: 'All Transactions' },
  { id: 'Rent', label: 'Rent' },
  { id: 'Security Deposit', label: 'Security Deposit' },
  { id: 'Late Fees', label: 'Late Fees' },
]

const formatCurrency = (amount) =>
  `Rs. ${amount.toLocaleString('en-US')}`

function StudentPayments() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [payModalOpen, setPayModalOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const filteredTransactions =
    activeFilter === 'all'
      ? initialTransactions
      : initialTransactions.filter(
          (transaction) => transaction.category === activeFilter,
        )

  const exportStatement = () => {
    const rows = [
      ['Date', 'Description', 'Property', 'Amount', 'Status'],
      ...filteredTransactions.map((transaction) => [
        transaction.date,
        transaction.title,
        transaction.property,
        formatCurrency(transaction.amount),
        transaction.status,
      ]),
    ]
    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'boardmate-payment-statement.csv'
    link.click()
    URL.revokeObjectURL(url)
    setNotice('Your filtered payment statement was downloaded as a CSV.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Payments</h1>
          <p className="mt-1 text-sm text-muted">
            View your rent payment history, upcoming dues, and download receipts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" leftIcon={Download} onClick={exportStatement}>
            Export Statement
          </Button>
          <Button size="sm" leftIcon={CreditCard} onClick={() => setPayModalOpen(true)}>
            Pay Due Amount
          </Button>
        </div>
      </div>

      {notice && (
        <p role="status" className="rounded-control bg-primary-soft px-4 py-3 text-sm text-primary">
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {paymentStats.map(({ title, value, subtitle, icon: Icon, iconClass }) => (
          <Card key={title} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  {title}
                </p>
                <p className="text-2xl font-bold tracking-tight text-ink">
                  {formatCurrency(value)}
                </p>
                <p className="mt-2 text-xs font-medium text-muted">{subtitle}</p>
              </div>
              <span className={`rounded-control p-2.5 ${iconClass}`}>
                <Icon size={20} />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card padding={false} className="overflow-hidden">
        <div className="flex flex-col justify-between gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
          <div
            aria-label="Filter transactions"
            className="flex max-w-full gap-1 overflow-x-auto rounded-card bg-warm p-1"
            role="tablist"
          >
            {filters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`shrink-0 rounded-control px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeFilter === filter.id
                    ? 'bg-white text-primary shadow-card'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-xs font-medium text-muted">
            Showing {filteredTransactions.length} of {initialTransactions.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-page">
              <tr className="border-b border-line">
                {['Date', 'Description', 'Property', 'Amount', 'Status'].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-muted"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="transition-colors hover:bg-page/70">
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold text-ink">
                    {transaction.date}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-ink">{transaction.title}</p>
                    <p className="mt-0.5 text-xs text-muted">{transaction.subtitle}</p>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-muted">
                    {transaction.property}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-ink">
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td className="px-5 py-4">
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
                  <td colSpan="5" className="px-5 py-12 text-center text-sm text-muted">
                    No transactions in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-line bg-page px-5 py-3 text-xs text-muted sm:flex-row sm:items-center">
          <span>
            Demo transaction history. Payments are not connected to a payment provider.
          </span>
          <span className="font-semibold text-ink">Page 1 of 1</span>
        </div>
      </Card>

      <Modal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title="Pay Due Tenancy Rent"
        size="md"
      >
        <div className="space-y-4">
          <div className="space-y-2 rounded-card border border-line bg-page p-4">
            <div className="flex justify-between gap-4 text-xs">
              <span className="text-muted">Property:</span>
              <span className="text-right font-semibold text-ink">
                Green View Residence – Studio #2B
              </span>
            </div>
            <div className="flex justify-between gap-4 text-xs">
              <span className="text-muted">Due Date:</span>
              <span className="font-semibold text-warning">15 Apr 2025</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-sm">
              <span className="font-bold text-ink">Total Due:</span>
              <span className="text-base font-bold text-primary">
                {formatCurrency(35000)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-ink">Payment Method</p>
            <div className="flex items-center justify-between gap-3 rounded-control border border-primary bg-primary-soft/50 p-3 text-xs font-semibold text-primary">
              <span>Direct Bank Transfer (LANKAQR / CEFTS)</span>
              <CheckCircle2 size={16} />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
            <Button variant="ghost" size="sm" onClick={() => setPayModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPayModalOpen(false)
                setNotice('Demo only: no payment was processed.')
              }}
            >
              Authorize Payment (Rs. 35,000)
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default StudentPayments
