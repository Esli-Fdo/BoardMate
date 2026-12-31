import { useState } from 'react'
import { Module3Context } from './module3Context'

const initialViewings = [
  {
    id: 'view-001',
    date: '2025-04-12',
    time: '10:30 AM',
    studentName: 'Piyu Hansi',
    university: 'University of Moratuwa • Faculty of IT',
    property: 'Green View Residence • Studio #2B',
    phone: '+94 74 678 9100',
    status: 'Pending Confirmation',
  },
  {
    id: 'view-002',
    date: '2025-04-12',
    time: '02:00 PM',
    studentName: 'Kavindu Silva',
    university: 'SLIIT • Computing Faculty',
    property: 'Sunrise Boarding House • Single Room #1A',
    phone: '+94 77 123 4567',
    status: 'Confirmed',
  },
  {
    id: 'view-003',
    date: '2025-04-12',
    time: '04:30 PM',
    studentName: 'Nethmi Fernando',
    university: 'University of Colombo • Faculty of Science',
    property: 'Green View Residence • Deluxe Balcony Unit',
    phone: '+94 71 987 6543',
    status: 'Pending Confirmation',
  },
  {
    id: 'view-004',
    date: '2025-04-15',
    time: '11:00 AM',
    studentName: 'Dinuka Perera',
    university: 'University of Kelaniya',
    property: 'Maple Lodge • Room 2R',
    phone: '+94 76 555 0182',
    status: 'Pending Confirmation',
  },
]

export function Module3Provider({ children }) {
  const [viewings, setViewings] = useState(initialViewings)
  const [sharedMessages, setSharedMessages] = useState([])
  const [rentalAgreement, setRentalAgreement] = useState({
    tenantName: 'Piyu Hansi',
    university: 'University of Moratuwa',
    property: 'Green View Residence • Deluxe Single Room #204',
    monthlyRent: 18500,
    securityDeposit: 37000,
    leaseStartDate: '2025-05-01',
    termMonths: 12,
    status: 'Pending Signature',
  })

  const scheduleViewing = (date, dateLabel, time) => {
    setViewings((current) => [
      {
        id: `view-${Date.now()}-${Math.random()}`,
        date,
        dateLabel,
        time,
        studentName: 'Piyu Hansi',
        university: 'University of Moratuwa • Faculty of IT',
        property: 'Green View Residence • Studio #2B',
        phone: '+94 75 436 5920',
        status: 'Pending Confirmation',
      },
      ...current,
    ])
  }

  const approveViewing = (id) => {
    setViewings((current) =>
      current.map((viewing) =>
        viewing.id === id
          ? { ...viewing, status: 'Confirmed' }
          : viewing,
      ),
    )
  }

  const rescheduleViewing = (id, date, time) => {
    setViewings((current) =>
      current.map((viewing) =>
        viewing.id === id
          ? { ...viewing, date, time, status: 'Pending Confirmation' }
          : viewing,
      ),
    )
  }

  const sendMessage = (sender, text) => {
    const trimmedText = text.trim()
    if (!trimmedText) return

    setSharedMessages((current) => [
      ...current,
      {
        id: `message-${Date.now()}-${Math.random()}`,
        sender,
        text: trimmedText,
        time: 'Just now',
      },
    ])
  }

  const sendOwnerMessage = (text) => sendMessage('owner', text)
  const sendStudentMessage = (text) => sendMessage('student', text)

  const updateAgreement = (agreement, status) => {
    setRentalAgreement((current) => ({
      ...current,
      ...agreement,
      status,
    }))
  }

  const generateAgreement = (agreement) =>
    updateAgreement(agreement, 'Pending Signature')
  const saveAgreementDraft = (agreement) =>
    updateAgreement(agreement, 'Draft')

  return (
    <Module3Context.Provider
      value={{
        viewings,
        scheduleViewing,
        approveViewing,
        rescheduleViewing,
        sharedMessages,
        sendOwnerMessage,
        sendStudentMessage,
        rentalAgreement,
        generateAgreement,
        saveAgreementDraft,
      }}
    >
      {children}
    </Module3Context.Provider>
  )
}
