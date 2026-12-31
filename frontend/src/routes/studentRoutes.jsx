import { Navigate } from 'react-router-dom'
import PagePlaceholder from '../pages/home/PagePlaceholder'
import StudentPayments from '../pages/student/StudentPayments'
import StudentMessages from '../pages/student/StudentMessages'
import StudentNotifications from '../pages/student/StudentNotifications'
import RentalAgreement from '../pages/student/RentalAgreement'

// Pages shown inside StudentLayout. Paths are relative to /student
export const studentRoutes = [
  { index: true, element: <Navigate to="dashboard" replace /> },
  { path: 'dashboard', element: <PagePlaceholder /> },
  { path: 'properties', element: <PagePlaceholder /> },
  { path: 'comparison', element: <PagePlaceholder /> },
  { path: 'saved-searches', element: <PagePlaceholder /> },
  { path: 'recently-viewed', element: <PagePlaceholder /> },
  { path: 'maintenance', element: <PagePlaceholder /> },
  { path: 'payments', element: <StudentPayments /> },
  { path: 'messages', element: <StudentMessages /> },
  { path: 'notifications', element: <StudentNotifications /> },
  { path: 'rental-agreement', element: <RentalAgreement /> },
  { path: 'profile', element: <PagePlaceholder /> },
  { path: 'help', element: <PagePlaceholder /> },
]