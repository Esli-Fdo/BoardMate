import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModule3 } from '../../context/useModule3';
import { 
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, 
  Clock, Users, CheckCircle2, ShieldCheck, MapPin, ArrowLeft
} from 'lucide-react';

export default function ScheduleViewing() {
  const navigate = useNavigate();
  const { scheduleViewing } = useModule3();
  
  // State for interactive selection
  const [selectedDate, setSelectedDate] = useState(10); // Default to April 10th
  const [selectedTime, setSelectedTime] = useState('10:00 AM'); // Default time
  const [notice, setNotice] = useState('');

  const handleConfirm = () => {
    const date = new Date(2025, 3, selectedDate);
    const dateKey = `2025-04-${String(selectedDate).padStart(2, '0')}`;
    const dateLabel = date.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    scheduleViewing(dateKey, dateLabel, selectedTime);
    setNotice(`Viewing request added for ${dateLabel} at ${selectedTime}.`);
  };

  const timeSlots = [
    { time: '09:00 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '11:30 AM', available: true },
    { time: '02:00 PM', available: true },
    { time: '04:00 PM', available: true },
    { time: '05:30 PM', available: true },
  ];

  // Simple calendar data for April 2025 (starts on Tuesday)
  // We use 'null' for days from the previous month
  const calendarDays = [
    null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30
  ];

  return (
    <div className="min-h-full bg-page font-sans -m-8 p-4 sm:p-6 lg:p-8">
      <div className="max-w-[1100px] mx-auto">
            
            {/* Breadcrumb & Header */}
            <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="flex items-center gap-2 text-[12px] text-gray-500 mb-2 font-medium">
                  <span className="hover:text-gray-800 cursor-pointer" onClick={() => navigate('/student/bookings')}>Bookings</span> 
                  <ChevronRight className="w-3 h-3" /> 
                  <span className="text-gray-800">Schedule a Viewing</span>
                </div>
                <h1 className="text-[28px] font-bold text-gray-900 mb-1 tracking-tight">Schedule a Viewing</h1>
                <p className="text-gray-500 text-[14px]">Select an available date and tour time slot with the property landlord.</p>
              </div>
              <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[13px] font-semibold text-gray-500 hover:text-gray-900 transition-colors md:mt-6">
                <ArrowLeft className="w-4 h-4" /> Back to Property
              </button>
            </div>

            {/* Property Banner */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col items-start gap-4 mb-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="w-20 h-16 rounded-lg bg-gray-200 overflow-hidden relative">
                  <img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=200&h=150&fit=crop" alt="Room" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">STUDIO #2B</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-bold text-gray-900 text-[16px]">Green View Residence</h2>
                    <span className="bg-primary-soft text-primary border border-primary/20 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified Listing
                    </span>
                  </div>
                  <div className="text-[12px] text-gray-500 flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3" /> Kottawa, Colombo • 450m from University Gate
                  </div>
                  <div className="flex items-center gap-3 text-[13px]">
                    <span className="font-bold text-gray-900">Rs. 18,500 <span className="font-normal text-gray-500">/ month</span></span>
                    <span className="text-gray-300">•</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-600">RP</div>
                      <span className="text-gray-600 font-medium">Landlord: Ruwan Perera</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-4 text-[12px] text-gray-600 font-medium md:gap-6">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-gray-400" /> Tour duration: 30 mins</span>
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-gray-400" /> Max 2 visitors per slot</span>
              </div>
            </div>

            {/* Main Grid: Calendar & Time Slots */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              
              {/* Left Column: Calendar */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:col-span-2">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-gray-900 text-[16px] flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-primary" /> Select Date
                  </h3>
                  <div className="flex items-center gap-4 text-[14px] font-bold text-gray-800">
                    <button className="p-1 hover:bg-gray-100 rounded"><ChevronLeft className="w-4 h-4" /></button>
                    April 2025
                    <button className="p-1 hover:bg-gray-100 rounded"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                    <div key={day} className="text-[11px] font-bold text-gray-400 py-2">{day}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center">
                  {calendarDays.map((day, index) => {
                    if (day === null) return <div key={`empty-${index}`} className="py-3"></div>;
                    
                    const isSelected = selectedDate === day;
                    
                    return (
                      <div 
                        key={day}
                        onClick={() => setSelectedDate(day)}
                        className={`py-3 text-[13px] font-medium rounded-lg cursor-pointer flex flex-col items-center justify-center relative
                          ${isSelected ? 'bg-primary text-white shadow-md' : 'text-gray-700 hover:bg-gray-50'}`}
                      >
                        {day}
                        {/* Green dot for available dates */}
                        {!isSelected && day >= 8 && <span className="w-1 h-1 rounded-full bg-primary absolute bottom-1.5"></span>}
                      </div>
                    );
                  })}
                </div>

                {/* Calendar Legend */}
                <div className="flex flex-col gap-2 mt-6 pt-4 border-t border-gray-100 bg-gray-50 rounded-lg px-4 py-3 sm:flex-row sm:justify-between">
                  <div className="flex gap-4 text-[11px] font-medium text-gray-600">
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary"></span> Slots Available</span>
                    <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-gray-300"></span> Unavailable</span>
                  </div>
                  <span className="text-[11px] font-medium text-gray-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" /> Host available on weekdays
                  </span>
                </div>
              </div>

              {/* Right Column: Time Slots & Summary */}
              <div className="flex flex-col gap-6 md:col-span-1">
                
                {/* Time Slots */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900 text-[15px]">Available Time Slots</h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">Thursday, 10 April 2025</p>
                    </div>
                    <span className="bg-primary-soft text-primary text-[11px] font-bold px-2 py-1 rounded-full">6 Slots</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {timeSlots.map((slot) => (
                      <div 
                        key={slot.time}
                        onClick={() => setSelectedTime(slot.time)}
                        className={`px-3 py-2.5 rounded-lg text-[12px] font-semibold cursor-pointer border flex justify-between items-center transition-colors
                          ${selectedTime === slot.time 
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                      >
                        {slot.time}
                        {selectedTime === slot.time && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Appointment Summary */}
                <div className="bg-page rounded-xl border border-line p-6">
                  <h3 className="font-bold text-gray-900 text-[14px] flex items-center gap-2 mb-4">
                    <CalendarIcon className="w-4 h-4 text-primary" /> Appointment Summary
                  </h3>
                  
                  <div className="space-y-3 text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Selected Date:</span>
                      <span className="font-bold text-gray-900">Thursday, {selectedDate} April 2025</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Viewing Time:</span>
                      <span className="font-bold text-gray-900">{selectedTime} - 10:30 AM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Viewing Type:</span>
                      <span className="font-bold text-gray-900">In-Person Guided Tour</span>
                    </div>
                    <div className="flex justify-between items-start pt-2">
                      <span className="text-gray-500 mt-0.5">Meeting Point:</span>
                      <span className="font-bold text-gray-900 text-right w-2/3">Main Gate Reception with Security Pass</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <p className="text-[11px] text-gray-500 leading-relaxed flex gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                      Free rescheduling up to 4 hours before. You will receive an SMS and WhatsApp confirmation pass with visitor QR code.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="w-full mt-6 bg-primary hover:bg-primary-dark text-white py-2.5 rounded-lg text-[13px] font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    Confirm Viewing <CheckCircle2 className="w-4 h-4" />
                  </button>
                  {notice && (
                    <p role="status" className="mt-2 text-xs text-primary">
                      {notice}
                    </p>
                  )}
                  <button className="w-full mt-2 py-2 text-[12px] font-bold text-gray-500 hover:text-gray-900 transition-colors">
                    Cancel
                  </button>
                </div>

              </div>
            </div>

            {/* Footer Tip Banner */}
            <div className="mt-6 bg-white rounded-xl border border-gray-200 p-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-soft flex items-center justify-center text-primary">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-gray-900">Tips for your visit</p>
                  <p className="text-[12px] text-gray-500">Bring your Student ID card. You can request room sound checks and inspection of utility meters on-site.</p>
                </div>
              </div>
              <button className="text-[12px] font-bold text-primary hover:underline flex items-center gap-1">
                Read viewing guidelines →
              </button>
            </div>

          </div>
    </div>
  );
}