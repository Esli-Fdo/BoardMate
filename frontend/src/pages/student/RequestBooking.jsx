import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Building2, Calendar, CalendarDays, ChevronDown, Info, CheckCircle2,
  ShieldCheck, Lock
} from 'lucide-react';
import Button from '../../components/common/Button'

export default function RequestBooking({
  addBooking,
  bookings = [],
  updateBooking,
}) {
  const navigate = useNavigate();
  const { bookingId } = useParams()
  const existingBooking = bookings.find((booking) => booking.id === bookingId)
  const [formData, setFormData] = useState(() => ({
    moveInDate: existingBooking?.moveInDate || '2025-05-15',
    duration: existingBooking?.duration || '1 Academic Year (10 Months)',
    message: existingBooking?.message || 'Hello, I am a 2nd year CS student at UoM looking for a quiet study space for the upcoming academic year. Please let me know your availability for move-in.',
    agreed: Boolean(existingBooking),
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.agreed) return alert("Please agree to the house rules.");

    if (existingBooking) {
      updateBooking(existingBooking.id, {
        moveInDate: formData.moveInDate,
        duration: formData.duration,
        message: formData.message,
        requestedDate: new Date().toISOString().split('T')[0],
      });
      navigate('/student/bookings');
      return;
    }

    const newBooking = {
      id: `BKG-${Math.floor(Math.random() * 1000)}`,
      propertyName: "Green View Residence - Deluxe Single Room #204",
      studentName: "Piyu Hansi",
      university: "University of Moratuwa",
      moveInDate: formData.moveInDate,
      duration: formData.duration,
      status: "Pending",
      requestedDate: new Date().toISOString().split('T')[0],
      message: formData.message
    };

    addBooking(newBooking);
    navigate('/student/bookings');
  };

  const handleCancel = () => {
    navigate(existingBooking ? '/student/bookings' : -1);
  };

  if (
    bookingId &&
    (!existingBooking || existingBooking.status !== 'Pending')
  ) {
    const message = existingBooking
      ? 'Only pending booking requests can be edited.'
      : 'This booking request could not be found or is no longer available to edit.'

    return (
      <div className="min-h-full bg-[#F8FAFC] font-sans -m-8 p-8">
        <div className="mx-auto max-w-[760px] rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            {existingBooking ? 'Request cannot be edited' : 'Request not found'}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {message}
          </p>
          <button
            type="button"
            onClick={() => navigate('/student/bookings')}
            className="mt-4 rounded-lg bg-[#047857] px-4 py-2 text-sm font-bold text-white hover:bg-[#065F46]"
          >
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#F8FAFC] font-sans -m-8 p-8">
      <div className="max-w-[760px] mx-auto">
            <button onClick={handleCancel} className="flex items-center justify-between text-[13px] font-semibold text-gray-500 mb-6 hover:text-gray-800 w-full">
              <span>{existingBooking ? '← Back to My Bookings' : '← Back to Accommodations'}</span> 
              <span className="text-gray-400 font-medium">Step 1 of 1</span>
            </button>

            <div className="mb-6">
              <div className="flex items-center gap-2 text-[#047857] text-[11px] font-bold tracking-wider mb-2 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#047857]"></span> Tenancy Application
              </div>
              <h1 className="text-[28px] font-bold text-gray-900 mb-1 tracking-tight">
                {existingBooking ? 'Edit Booking Request' : 'Request Booking'}
              </h1>
              <p className="text-gray-500 text-[14px]">
                {existingBooking
                  ? 'Update the details you sent to the property owner.'
                  : 'Submit your booking inquiry directly to the property owner.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              
              {/* Property Box */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[13px] font-bold text-gray-900">Property Name</label>
                  <span className="bg-[#ECFDF5] text-[#047857] text-[11px] font-bold px-2.5 py-1 rounded-md flex items-center gap-1 border border-[#D1FAE5]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selected Property
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 p-3 rounded-lg text-gray-700 text-[13px] font-medium">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  {existingBooking?.propertyName || 'Green View Residence - Deluxe Single Room #204'}
                </div>
                <p className="text-[11px] text-gray-500 mt-1.5">Room assignment is locked for this specific inquiry token.</p>
              </div>

              {/* Date & Duration */}
              <div className="grid grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-[13px] font-bold text-gray-900 mb-2">Preferred Move-in Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input 
                      type="date" 
                      value={formData.moveInDate} 
                      onChange={(e) => setFormData({...formData, moveInDate: e.target.value})} 
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-[#047857]" 
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1.5">Earliest verified check-in available.</p>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-gray-900 mb-2">Duration of Stay</label>
                  <div className="relative">
                    <select 
                      value={formData.duration} 
                      onChange={(e) => setFormData({...formData, duration: e.target.value})} 
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg appearance-none text-[13px] font-medium focus:outline-none focus:ring-2 focus:ring-[#047857] bg-white"
                    >
                      <option value="1 Academic Year (10 Months)">1 Academic Year (10 Months)</option>
                      <option value="6 Months Tenancy">6 Months</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1.5">Standard institutional term contract.</p>
                </div>
              </div>

              {/* Message */}
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <label className="text-[13px] font-bold text-gray-900">Message to Property Owner</label>
                  <span className="text-[11px] text-gray-400 font-medium">{formData.message.length} / 500</span>
                </div>
                <textarea 
                  rows="4" 
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  className="w-full p-3 border border-gray-200 rounded-lg text-[13px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857] resize-none text-gray-700 bg-white"
                ></textarea>
                <div className="flex items-center gap-1.5 mt-2 text-[11px] text-gray-500">
                  <Info className="w-3.5 h-3.5 text-gray-400" /> Owners typically reply within 24 hours via BoardMate secure chat.
                </div>
              </div>

              {/* Agreement */}
              <div className="mb-6 flex items-start gap-3">
                <input 
                  type="checkbox" 
                  checked={formData.agreed} 
                  onChange={(e) => setFormData({...formData, agreed: e.target.checked})} 
                  className="mt-0.5 w-4 h-4 text-[#047857] rounded border-gray-300 focus:ring-[#047857]" 
                />
                <div>
                  <p className="text-[13px] font-semibold text-gray-900">I agree to abide by the standard student accommodation house rules.</p>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">Includes quiet hours after 10:00 PM, guest registration policies, and designated waste sorting.</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 pt-5 border-t border-gray-100 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  as={Link}
                  to="/student/viewings"
                  variant="outline"
                  leftIcon={CalendarDays}
                  className="justify-center"
                >
                  Schedule a Viewing
                </Button>
                <div className="flex justify-end gap-3">
                <button type="button" onClick={handleCancel} className="px-5 py-2 border border-gray-200 rounded-lg text-[13px] font-bold text-gray-700 hover:bg-gray-50 transition">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#047857] text-white rounded-lg text-[13px] font-bold hover:bg-[#065F46] transition flex items-center gap-2 shadow-sm">
                  {existingBooking ? 'Save Changes' : 'Submit Booking Request →'}
                </button>
                </div>
              </div>
            </form>
            
            <div className="flex justify-center gap-6 mt-6 text-[11px] font-medium text-gray-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> No initial deposit charged until landlord confirms</span>
              <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> End-to-end encrypted tenant records</span>
            </div>
          </div>
    </div>
  );
}