import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { 
  Search, ChevronRight, ClipboardCheck
} from 'lucide-react';
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'

const formatDate = (value) => {
  if (!value) return 'Date unavailable';

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export default function MyBookings({ bookings }) {
  const navigate = useNavigate();
  const [selectedBooking, setSelectedBooking] = useState(null)

  const closeDetails = () => setSelectedBooking(null)

  const editRequest = () => {
    if (!selectedBooking || selectedBooking.status !== 'Pending') return
    const bookingId = selectedBooking.id
    closeDetails()
    navigate(`/student/bookings/${encodeURIComponent(bookingId)}/edit`)
  }

  // Custom status badge renderer to match your specific design
  const renderStatus = (status) => {
    switch(status) {
      case 'Confirmed':
        return <span className="bg-[#ECFDF5] text-[#047857] px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-[#047857]"></span> Confirmed</span>;
      case 'Pending':
        return <span className="bg-[#FEF3C7] text-[#B45309] px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span> Pending Approval</span>;
      case 'Completed':
        return <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span> Completed</span>;
      case 'Cancelled':
        return <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Cancelled</span>;
      case 'Rejected':
        return <span className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Rejected</span>;
      default:
        return <span className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full text-[11px] font-bold">{status}</span>;
    }
  };

  const getDateSummary = (booking) => {
    if (booking.status === 'Completed') {
      return `${formatDate(booking.moveInDate)} – ${formatDate(booking.moveOutDate)}`;
    }
    if (booking.status === 'Cancelled' || booking.status === 'Rejected') {
      return formatDate(booking.statusDate || booking.moveInDate);
    }
    return `${formatDate(booking.moveInDate)} (Move-in)`;
  };

  const getDateDetail = (booking) => {
    if (booking.status === 'Completed') return 'Tenancy concluded';
    if (booking.status === 'Cancelled' || booking.status === 'Rejected') {
      return booking.statusDetail || booking.status;
    }
    return `Requested: ${formatDate(booking.requestedDate)}`;
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] font-sans -m-8 p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1100px] mx-auto">
            
            {/* Header & Actions */}
            <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-start md:justify-between">
              <div>
                <h1 className="text-[28px] font-bold text-gray-900 mb-1 tracking-tight">My Bookings</h1>
                <p className="text-gray-500 text-[14px]">Track and manage your accommodation booking requests and tenancy status.</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Filter bookings..." 
                    className="w-full bg-white border border-gray-200 pl-9 pr-4 py-2 rounded-lg text-[13px] focus:outline-none focus:ring-2 focus:ring-[#047857]" 
                  />
                </div>
                <button onClick={() => navigate('/student/bookings/request')} className="w-full justify-center bg-[#047857] hover:bg-[#065F46] text-white px-4 py-2 rounded-lg text-[13px] font-bold flex items-center gap-2 shadow-sm transition-colors sm:w-auto">
                  + New Booking Request
                </button>
              </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-gray-200 text-[11px] text-gray-500 font-bold uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">Property</th>
                    <th className="px-6 py-4 font-bold">Date & Tenancy</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-5">
                        <div className="font-bold text-gray-900 text-[14px]">{booking.propertyName}</div>
                        <div className="text-[12px] text-gray-500 mt-1">
                          {booking.location || 'Location unavailable'} • {booking.duration || 'Duration not specified'}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="text-gray-900 text-[14px] font-medium">{getDateSummary(booking)}</div>
                        <div className="text-[12px] text-gray-400 mt-1">{getDateDetail(booking)}</div>
                      </td>
                      <td className="px-6 py-5">
                        {renderStatus(booking.status)}
                      </td>
                     <td className="px-6 py-5 text-right">
  {/* Dynamic Action Buttons based on Status */}
  {booking.status === 'Confirmed' ? (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={() => navigate('/student/rental-agreement')}
        className="text-[#047857] font-semibold text-[13px] flex items-center justify-end gap-1 hover:underline transition-colors"
      >
        View Agreement <ChevronRight className="w-4 h-4" />
      </button>
      <button
        onClick={() =>
          navigate(`/student/bookings/${encodeURIComponent(booking.id)}/checklists`)
        }
        className="text-[#047857] font-semibold text-[13px] flex items-center justify-end gap-1 hover:underline transition-colors"
      >
        <ClipboardCheck className="w-4 h-4" />
        Move-in / out checklist
      </button>
    </div>
  ) : booking.status === 'Completed' ? (
    <button 
      onClick={() => setSelectedBooking(booking)}
      className="text-[#047857] font-semibold text-[13px] flex items-center justify-end gap-1 hover:underline ml-auto transition-colors"
    >
      View Details <ChevronRight className="w-4 h-4" />
    </button>
  ) : booking.status === 'Pending' ? (
    <button 
      onClick={() => setSelectedBooking(booking)}
      className="text-[#047857] font-semibold text-[13px] flex items-center justify-end gap-1 hover:underline ml-auto transition-colors"
    >
      View Request <ChevronRight className="w-4 h-4" />
    </button>
  ) : booking.status === 'Cancelled' || booking.status === 'Rejected' ? (
    <button 
      onClick={() => alert('Moved to Archive!')}
      className="text-gray-500 hover:text-gray-900 font-semibold text-[13px] flex items-center justify-end gap-1 hover:underline ml-auto transition-colors"
    >
      Move to Archive
    </button>
  ) : null}
</td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-8 text-center text-gray-500 text-[14px]">No bookings found. Submit a new request!</td>
                    </tr>
                  )}
                </tbody>
                
                {/* Table Footer / Pagination */}
                <tfoot className="bg-gray-50/80 border-t border-gray-200">
                  <tr>
                    <td colSpan="4" className="px-6 py-4">
                      <div className="flex justify-between items-center text-[12px] text-gray-500 font-medium">
                        <span>Showing {bookings.length} accommodation bookings</span>
                        <div className="flex gap-1">
                          <button className="px-3 py-1.5 rounded bg-white border border-gray-200 text-gray-400 cursor-not-allowed">Previous</button>
                          <button className="px-3 py-1.5 rounded bg-[#047857] text-white font-bold">1</button>
                          <button className="px-3 py-1.5 rounded bg-white border border-gray-200 text-gray-500 hover:bg-gray-50">Next</button>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

          </div>
      <Modal
        open={Boolean(selectedBooking)}
        onClose={closeDetails}
        title={selectedBooking?.status === 'Completed' ? 'Booking details' : 'Your booking request'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={closeDetails}>
              OK
            </Button>
            {selectedBooking?.status === 'Pending' && (
              <Button onClick={editRequest}>Edit request</Button>
            )}
          </>
        }
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div>
                <h3 className="text-base font-bold text-ink">
                  {selectedBooking.propertyName}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {selectedBooking.location || 'Location unavailable'}
                </p>
              </div>
              <Badge
                variant={selectedBooking.status === 'Pending' ? 'warning' : 'neutral'}
                dot
              >
                {selectedBooking.status === 'Pending'
                  ? 'Pending approval'
                  : selectedBooking.status}
              </Badge>
            </div>

            <dl className="grid gap-3 rounded-card border border-line bg-page p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">Request ID</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {selectedBooking.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">
                  {selectedBooking.status === 'Completed'
                    ? 'Tenancy period'
                    : 'Requested move-in'}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {selectedBooking.status === 'Completed'
                    ? `${formatDate(selectedBooking.moveInDate)} – ${formatDate(selectedBooking.moveOutDate)}`
                    : formatDate(selectedBooking.moveInDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Requested stay</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {selectedBooking.duration || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Submitted</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {formatDate(selectedBooking.requestedDate)}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="text-sm font-semibold text-ink">
                Message to the owner
              </h3>
              <p className="mt-2 whitespace-pre-wrap rounded-control border border-line px-3 py-2 text-sm leading-6 text-muted">
                {selectedBooking.message || 'No message was included.'}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}