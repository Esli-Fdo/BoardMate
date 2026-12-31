import { Navigate } from 'react-router-dom'
import PagePlaceholder from '../pages/home/PagePlaceholder'
import ViewingAppointments from '../pages/owner/ViewingAppointments'
import GenerateAgreement from '../pages/owner/GenerateAgreement'
import TenantsRent from '../pages/owner/TenantsRent'
import PaymentsIncome from '../pages/owner/PaymentsIncome'
import DepositsRefunds from '../pages/owner/DepositsRefunds'
import OwnerMessages from '../pages/owner/OwnerMessages'
import OwnerNotifications from '../pages/owner/OwnerNotifications'

// Pages shown inside OwnerLayout. Paths are relative to /owner
export const ownerRoutes = [
  { index: true, element: <Navigate to="dashboard" replace /> },
  { path: 'dashboard', element: <PagePlaceholder /> },
  { path: 'properties', element: <PagePlaceholder /> },
  { path: 'bookings', element: <Navigate to="/owner/booking-requests" replace /> },
  { path: 'viewing-appointments', element: <ViewingAppointments /> },
  { path: 'generate-agreement', element: <GenerateAgreement /> },
  { path: 'tenants', element: <TenantsRent /> },
  { path: 'tenants/payments', element: <PaymentsIncome /> },
  { path: 'tenants/deposits', element: <DepositsRefunds /> },
  { path: 'messages', element: <OwnerMessages /> },
  { path: 'notifications', element: <OwnerNotifications /> },
  { path: 'maintenance', element: <PagePlaceholder /> },
  { path: 'reviews', element: <PagePlaceholder /> },
  { path: 'analytics', element: <PagePlaceholder /> },
  { path: 'profile', element: <PagePlaceholder /> },
  { path: 'help', element: <PagePlaceholder /> },
]