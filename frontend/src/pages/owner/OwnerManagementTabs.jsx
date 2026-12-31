import { NavLink } from 'react-router-dom'

const tabs = [
  { label: 'Tenants & Rent', to: '/owner/tenants' },
  { label: 'Payments & Income', to: '/owner/tenants/payments' },
  { label: 'Deposits & Refunds', to: '/owner/tenants/deposits' },
]

function OwnerManagementTabs() {
  return (
    <nav
      aria-label="Tenant and finance sections"
      className="-mt-2 mb-5 flex overflow-x-auto border-b border-line"
    >
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) =>
            `shrink-0 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${
              isActive
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-ink'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default OwnerManagementTabs
