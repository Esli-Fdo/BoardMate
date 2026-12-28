import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import PublicLayout from './layouts/PublicLayout'
import AuthLayout from './layouts/AuthLayout'
import StudentLayout from './layouts/StudentLayout'
import OwnerLayout from './layouts/OwnerLayout'
import AdminLayout from './layouts/AdminLayout'

import { publicRoutes } from './routes/publicRoutes'
import { authRoutes } from './routes/authRoutes'
import { studentRoutes } from './routes/studentRoutes'
import { ownerRoutes } from './routes/ownerRoutes'
import { adminRoutes } from './routes/adminRoutes'

import ComponentShowcase from './pages/dev/ComponentShowcase'
import RequestBooking from './pages/student/RequestBooking'
import MyBookings from './pages/student/MyBookings'
import MoveChecklists from './pages/student/MoveChecklists'
import ScheduleViewing from './pages/student/ScheduleViewing'
import BookingRequests from './pages/owner/BookingRequests'

const initialBookings = [
  {
    id: 'BKG-001',
    propertyName: 'Green View Residence - Single Room #204',
    location: 'Kottawa, Colombo',
    studentName: 'Piyu Hansi',
    university: 'University of Moratuwa',
    moveInDate: '2025-05-15',
    duration: '10 Months Tenancy',
    status: 'Confirmed',
    requestedDate: '2025-05-10',
    message: 'Hello, I am a 2nd year CS student at UoM looking for a quiet study space...',
  },
  {
    id: 'BKG-002',
    propertyName: 'Sunrise Boarding House - Twin Room #12',
    location: 'Welikada, Moratuwa',
    studentName: 'Kavindu Silva',
    university: 'University of Moratuwa',
    moveInDate: '2025-06-01',
    duration: '6 Months Tenancy',
    status: 'Pending',
    requestedDate: '2025-05-08',
    message: 'I am looking for a shared room near campus for the next semester.',
  },
  {
    id: 'BKG-003',
    propertyName: 'Maple Lodge - Studio Unit 3B',
    location: 'Dehiwala, Colombo',
    studentName: 'Nethmi Fernando',
    university: 'SLIIT',
    moveInDate: '2025-01-10',
    moveOutDate: '2025-11-10',
    duration: '1 Academic Year',
    status: 'Completed',
    requestedDate: '2024-12-20',
    message: 'I need accommodation for the full academic year.',
  },
  {
    id: 'BKG-004',
    propertyName: 'City Nest Residence - Room #108',
    location: 'Wellawatte, Colombo',
    studentName: 'Danuka Perera',
    university: 'University of Colombo',
    moveInDate: '2025-02-20',
    statusDate: '2025-02-12',
    statusDetail: 'Cancelled by student',
    duration: 'Academic Term',
    status: 'Cancelled',
    requestedDate: '2025-02-05',
    message: 'I am interested in booking this room for the upcoming term.',
  },
]

function App() {
  const [bookings, setBookings] = useState(initialBookings)

  const addBooking = (newBooking) => {
    setBookings((currentBookings) => [newBooking, ...currentBookings])
  }

  const updateBookingStatus = (id, newStatus) => {
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id ? { ...booking, status: newStatus } : booking,
      ),
    )
  }

  const updateBooking = (id, updates) => {
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id ? { ...booking, ...updates } : booking,
      ),
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        {import.meta.env.DEV && <Route path="/dev/components" element={<ComponentShowcase />} />}

        <Route
          path="/request-booking"
          element={<Navigate to="/student/bookings/request" replace />}
        />
        <Route
          path="/my-bookings"
          element={<Navigate to="/student/bookings" replace />}
        />
        <Route
          path="/viewing-appointments"
          element={<Navigate to="/student/viewings" replace />}
        />

        <Route element={<PublicLayout />}>
          {publicRoutes.map((r) => (
            <Route key={r.path} {...r} />
          ))}
        </Route>

        <Route element={<AuthLayout />}>
          {authRoutes.map((r) => (
            <Route key={r.path} {...r} />
          ))}
        </Route>

        <Route path="/student" element={<StudentLayout />}>
          {studentRoutes.map((r) => (
            <Route key={r.path ?? 'index'} {...r} />
          ))}
          <Route
            path="bookings"
            element={<MyBookings bookings={bookings} />}
          />
          <Route
            path="bookings/:bookingId/checklists"
            element={<MoveChecklists bookings={bookings} />}
          />
          <Route
            path="bookings/:bookingId/edit"
            element={
              <RequestBooking
                bookings={bookings}
                updateBooking={updateBooking}
              />
            }
          />
          <Route
            path="bookings/request"
            element={<RequestBooking addBooking={addBooking} />}
          />
          <Route path="viewings" element={<ScheduleViewing />} />
        </Route>

        <Route path="/owner" element={<OwnerLayout />}>
          {ownerRoutes.map((r) => (
            <Route key={r.path ?? 'index'} {...r} />
          ))}
          <Route
            path="booking-requests"
            element={
              <BookingRequests
                bookings={bookings}
                updateBookingStatus={updateBookingStatus}
              />
            }
          />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          {adminRoutes.map((r) => (
            <Route key={r.path ?? 'index'} {...r} />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App