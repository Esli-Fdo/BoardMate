import { Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

export default function OwnerBookingRequests({ bookings, updateBookingStatus }) {
  return (
    <div className="space-y-6">
      <div className="max-w-[1100px] mx-auto">
            
            <div className="flex flex-col gap-4 mb-8 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="text-xs font-bold text-primary tracking-wider mb-1 uppercase">Tenancy Management</div>
                <h1 className="text-[28px] font-bold text-gray-900 tracking-tight">Booking Requests</h1>
                <p className="text-gray-500 text-[14px] mt-1">Review and manage incoming student boarding applications across your active properties.</p>
              </div>
              <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="bg-primary-soft text-primary px-4 py-2 rounded-full text-[13px] font-bold flex items-center gap-2 border border-primary/20">
                  <Check className="w-4 h-4" /> {bookings.filter(b => b.status === 'Pending').length} requests awaiting decision
                </div>
                <Button as={Link} to="/owner/viewing-appointments" variant="outline">
                  Viewing Appointments
                </Button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-warm border-b border-line text-[11px] text-muted font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Student Name</th>
                    <th className="px-6 py-4">Property</th>
                    <th className="px-6 py-4">Date Applied</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-5 flex items-center gap-4">
                        {/* Avatar */}
                        <div className="w-10 h-10 rounded-full bg-primary-soft text-primary flex items-center justify-center font-bold text-sm">
                          {booking.studentName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-[14px]">{booking.studentName}</div>
                          <div className="text-[12px] text-gray-500">{booking.university}</div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="font-semibold text-gray-800 text-[13px]">{booking.propertyName.split('-')[0]}</div>
                        <div className="text-[12px] text-gray-500">{booking.propertyName.split('-')[1]}</div>
                      </td>
                      <td className="px-6 py-5 text-gray-600 text-[13px] font-medium">
                        {booking.requestedDate}
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${
                          booking.status === 'Pending' ? 'bg-warning-soft text-warning border-warning/30' :
                          booking.status === 'Confirmed' ? 'bg-primary-soft text-primary border-primary/30' :
                          'bg-red-50 text-red-600 border-red-100'
                        }`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        {booking.status === 'Pending' ? (
                          <div className="flex justify-end gap-2">
                             <button 
                              onClick={() => updateBookingStatus(booking.id, 'Rejected')}
                              className="px-3 py-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-colors border border-transparent hover:border-red-100"
                            >
                              <X className="w-4 h-4" /> Reject
                            </button>
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'Confirmed')}
                              className="px-4 py-1.5 bg-primary hover:bg-primary-dark text-white rounded-lg text-[13px] font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                            >
                              <Check className="w-4 h-4" /> Approve
                            </button>
                          </div>
                        ) : (
                          <span className="text-[13px] text-gray-400 italic font-medium pr-4">Action Taken</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-gray-500 text-[14px]">No booking requests found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
    </div>
  );
}