import { useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  ReceiptText,
  Search,
  Send,
  TriangleAlert,
} from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import OwnerManagementTabs from './OwnerManagementTabs'

const tenants = [
  {
    name: 'Dinuka Silva',
    contact: 'dinuka@gmail.com • 077 412 8890',
    property: 'Green View Residence',
    room: 'Room 204',
    due: '05 May 2025',
    amount: 18000,
    status: 'Paid',
  },
  {
    name: 'Anuki Kaluharachchi',
    contact: 'anuki.k@gmail.com • 071 980 1245',
    property: 'Sunrise Boarding House',
    room: 'Room 108',
    due: '01 May 2025',
    amount: 12000,
    status: 'Paid',
  },
  {
    name: 'Tharindu Perera',
    contact: 'tharindu.p@gmail.com • 075 221 4489',
    property: 'City Nest Studio',
    room: 'Unit 3B',
    due: '25 Apr 2025',
    amount: 45000,
    status: 'Overdue (4 days)',
  },
  {
    name: 'Nadeesha Jayawardena',
    contact: 'nadeesha.j@gmail.com • 077 334 1928',
    property: 'Maple Lodge',
    room: 'Room 101',
    due: '28 Apr 2025',
    amount: 16000,
    status: 'Overdue (1 day)',
  },
  {
    name: 'Kaveen Senanayake',
    contact: 'kaveen.s@gmail.com • 077 718 9031',
    property: 'Green View Residence',
    room: 'Room 302',
    due: '05 May 2025',
    amount: 18000,
    status: 'Paid',
  },
  {
    name: 'Malsha Fonseka',
    contact: 'fonseka.malsha@gmail.com • 072 110 5642',
    property: 'Sunrise Boarding House',
    room: 'Room 210',
    due: '10 May 2025',
    amount: 14000,
    status: 'Paid',
  },
  {
    name: 'Piyu Hansi',
    contact: 'piyu.hansi@gmail.com • 074 678 9100',
    property: 'Green View Residence',
    room: 'Studio 2B',
    due: '12 May 2025',
    amount: 22000,
    status: 'Paid',
  },
  {
    name: 'Kasun Alwis',
    contact: 'kasun.alwis@gmail.com • 071 483 2250',
    property: 'Sunrise Boarding House',
    room: 'Room 202',
    due: '15 May 2025',
    amount: 18000,
    status: 'Pending',
  },
  {
    name: 'Nethmi Fernando',
    contact: 'nethmi.f@gmail.com • 071 987 6543',
    property: 'Maple Lodge',
    room: 'Room 10F',
    due: '16 May 2025',
    amount: 18500,
    status: 'Paid',
  },
  {
    name: 'Chamath Perera',
    contact: 'chamath.p@gmail.com • 076 449 1820',
    property: 'Green View Residence',
    room: 'Room 105',
    due: '18 May 2025',
    amount: 20000,
    status: 'Pending',
  },
  {
    name: 'Dinuka Jayasinghe',
    contact: 'dinuka.j@gmail.com • 077 128 4770',
    property: 'City Nest Studio',
    room: 'Unit 5A',
    due: '20 May 2025',
    amount: 24000,
    status: 'Paid',
  },
  {
    name: 'Sanduni Silva',
    contact: 'sanduni.s@gmail.com • 075 503 6244',
    property: 'Maple Lodge',
    room: 'Room 205',
    due: '22 May 2025',
    amount: 17500,
    status: 'Paid',
  },
  {
    name: 'Thilini Rodrigo',
    contact: 'thilini.r@gmail.com • 072 900 3366',
    property: 'Sunrise Boarding House',
    room: 'Room 305',
    due: '24 May 2025',
    amount: 15000,
    status: 'Pending',
  },
  {
    name: 'Ravindu Lakshan',
    contact: 'ravindu.l@gmail.com • 071 234 5021',
    property: 'Green View Residence',
    room: 'Room 401',
    due: '25 May 2025',
    amount: 21000,
    status: 'Paid',
  },
  {
    name: 'Imesha Perera',
    contact: 'imesha.p@gmail.com • 077 290 1045',
    property: 'City Nest Studio',
    room: 'Unit 2C',
    due: '26 May 2025',
    amount: 19000,
    status: 'Paid',
  },
  {
    name: 'Shehan Fernando',
    contact: 'shehan.f@gmail.com • 076 715 2277',
    property: 'Maple Lodge',
    room: 'Room 12A',
    due: '27 May 2025',
    amount: 16000,
    status: 'Pending',
  },
  {
    name: 'Hasini Peris',
    contact: 'hasini.p@gmail.com • 070 338 7754',
    property: 'Green View Residence',
    room: 'Room 208',
    due: '28 May 2025',
    amount: 22000,
    status: 'Paid',
  },
  {
    name: 'Akila Bandara',
    contact: 'akila.b@gmail.com • 071 561 4390',
    property: 'Sunrise Boarding House',
    room: 'Room 111',
    due: '30 May 2025',
    amount: 13000,
    status: 'Paid',
  },
]

const formatCurrency = (amount) => `Rs. ${amount.toLocaleString('en-US')}`
const initials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')

function TenantsRent() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Statuses')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const pageSize = 6

  const filteredTenants = tenants.filter((tenant) => {
    const query = search.trim().toLowerCase()
    const matchesSearch =
      !query ||
      tenant.name.toLowerCase().includes(query) ||
      tenant.property.toLowerCase().includes(query)
    const matchesStatus =
      statusFilter === 'All Statuses' ||
      (statusFilter === 'Overdue'
        ? tenant.status.startsWith('Overdue')
        : tenant.status === statusFilter)
    return matchesSearch && matchesStatus
  })
  const pageCount = Math.max(1, Math.ceil(filteredTenants.length / pageSize))
  const visibleTenants = filteredTenants.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  const exportTenants = () => {
    const rows = [
      ['Tenant Name', 'Property', 'Room', 'Due Date', 'Amount', 'Status'],
      ...filteredTenants.map((tenant) => [
        tenant.name,
        tenant.property,
        tenant.room,
        tenant.due,
        formatCurrency(tenant.amount),
        tenant.status,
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
    link.download = 'boardmate-tenant-rent.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('The filtered tenant list was exported as a CSV demo report.')
  }

  const showActionNotice = (message) => setNotice(message)

  return (
    <div className="space-y-5">
      <OwnerManagementTabs />

      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Tenants &amp; Rent Tracking
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Monitor monthly rent collections, payment status, and send payment
            reminders to tenants.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 sm:w-64">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              aria-label="Search tenant or property"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search tenant or property..."
              className="w-full rounded-control border border-line bg-white py-2 pl-9 pr-3 text-xs text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
          <select
            aria-label="Filter tenants by status"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-control border border-line bg-white px-3 py-2 text-xs text-ink outline-none focus:border-primary"
          >
            <option>All Statuses</option>
            <option>Paid</option>
            <option>Pending</option>
            <option>Overdue</option>
          </select>
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            onClick={exportTenants}
          >
            Export
          </Button>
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

      <section
        aria-label="Rent collection summary"
        className="grid gap-3 lg:grid-cols-3"
      >
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">May 2025 Expected</p>
              <p className="mt-1 text-lg font-bold text-ink">Rs. 123,000</p>
            </div>
            <span className="rounded-control bg-warm p-2 text-muted">
              <CreditCard size={17} />
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Collected to Date</p>
              <p className="mt-1 text-lg font-bold text-primary">Rs. 62,000</p>
            </div>
            <span className="rounded-control bg-primary-soft p-2 text-primary">
              <CheckCircle2 size={17} />
            </span>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted">Overdue Outstanding</p>
              <p className="mt-1 text-lg font-bold text-danger">Rs. 61,000</p>
            </div>
            <span className="rounded-control bg-danger-soft p-2 text-danger">
              <TriangleAlert size={17} />
            </span>
          </div>
        </Card>
      </section>

      <Card padding={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead className="bg-page text-[10px] font-medium text-muted">
              <tr className="border-b border-line">
                <th className="px-4 py-3 font-medium">Tenant Name</th>
                <th className="px-4 py-3 font-medium">Property Name</th>
                <th className="px-4 py-3 font-medium">Room</th>
                <th className="px-4 py-3 font-medium">Due Date</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleTenants.map((tenant, index) => {
                const overdue = tenant.status.startsWith('Overdue')
                return (
                  <tr key={tenant.name} className="align-middle hover:bg-page/60">
                    <td className="px-4 py-3">
                      <div className="flex min-w-[190px] items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                            ['bg-primary-soft text-primary', 'bg-warning-soft text-warning', 'bg-danger-soft text-danger'][index % 3]
                          }`}
                        >
                          {initials(tenant.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-ink">
                            {tenant.name}
                          </span>
                          <span className="block truncate text-[9px] text-muted">
                            {tenant.contact}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="max-w-32 px-4 py-3 text-xs text-ink">
                      {tenant.property}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-page px-2 py-1 text-[10px] text-muted">
                        {tenant.room}
                      </span>
                    </td>
                    <td
                      className={`px-4 py-3 text-xs ${
                        overdue ? 'font-medium text-danger' : 'text-ink'
                      }`}
                    >
                      {tenant.due}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-ink">
                      {formatCurrency(tenant.amount)}
                    </td>
                    <td className="px-4 py-3">
                      {overdue ? (
                        <Badge variant="danger" dot>
                          {tenant.status}
                        </Badge>
                      ) : (
                        <Badge
                          variant={tenant.status === 'Paid' ? 'success' : 'warning'}
                          dot
                        >
                          {tenant.status}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {overdue ? (
                        <Button
                          size="sm"
                          leftIcon={Send}
                          className="px-2.5 py-1.5 text-[10px]"
                          onClick={() =>
                            showActionNotice(
                              `A payment reminder for ${tenant.name} is ready. Connect messaging to send it.`,
                            )
                          }
                        >
                          Send Reminder
                        </Button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            showActionNotice(
                              `Receipt access for ${tenant.name} will be available when billing is connected.`,
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted hover:text-primary"
                        >
                          <ReceiptText size={13} />
                          Receipt
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
              {visibleTenants.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-muted">
                    No tenants match your search or status filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-line px-4 py-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            Showing{' '}
            {filteredTenants.length === 0
              ? '0'
              : `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, filteredTenants.length)}`}{' '}
            of {filteredTenants.length} tenants
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous tenant page"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded border border-line p-1.5 text-muted hover:bg-page disabled:opacity-40"
            >
              <ChevronLeft size={13} />
            </button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  type="button"
                  key={pageNumber}
                  aria-label={`Tenant page ${pageNumber}`}
                  aria-current={page === pageNumber ? 'page' : undefined}
                  onClick={() => setPage(pageNumber)}
                  className={`h-7 min-w-7 rounded border px-2 text-[10px] ${
                    page === pageNumber
                      ? 'border-primary bg-primary text-white'
                      : 'border-line text-muted hover:bg-page'
                  }`}
                >
                  {pageNumber}
                </button>
              ),
            )}
            <button
              type="button"
              aria-label="Next tenant page"
              disabled={page === pageCount}
              onClick={() =>
                setPage((current) => Math.min(pageCount, current + 1))
              }
              className="rounded border border-line p-1.5 text-muted hover:bg-page disabled:opacity-40"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </Card>
      <p className="text-xs text-muted">
        Sample tenant and rent data for the frontend preview.
      </p>
    </div>
  )
}

export default TenantsRent
