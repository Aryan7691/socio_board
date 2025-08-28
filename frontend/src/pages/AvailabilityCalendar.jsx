import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import apiClient from '../services/api';
import AppHeader from '../components/AppHeader';

const AvailabilityCalendar = () => {
   const [rooms, setRooms] = useState([]);
   const [selectedRoom, setSelectedRoom] = useState('');
   const [selectedDate, setSelectedDate] = useState(new Date());
   const [bookings, setBookings] = useState([]);
   const [loading, setLoading] = useState(false);

   useEffect(() => {
       const fetchRooms = async () => {
           const response = await apiClient.get('/rooms');
           setRooms(response.data);
           if (response.data.length > 0) setSelectedRoom(response.data[0].id);
       };
       fetchRooms();
   }, []);

   useEffect(() => {
       if (!selectedRoom || !selectedDate) return;
       const fetchBookings = async () => {
           setLoading(true);
           const dateString = selectedDate.toISOString().split('T')[0];
           const response = await apiClient.get(`/rooms/bookings?roomId=${selectedRoom}&date=${dateString}`);
           setBookings(response.data);
           setLoading(false);
       };
       fetchBookings();
   }, [selectedRoom, selectedDate]);

   const renderTimeSlots = () => Array.from({ length: 15 }, (_, i) => i + 8).map(hour => <div key={hour} className="relative h-12 border-t border-gray-200"><span className="absolute -left-12 top-[-0.75rem] text-xs text-gray-500">{`${hour}:00`}</span></div>);
   const getBookingStyle = (booking) => {
       console.log('Booking object:', booking);
       let start, end;
       // Handle Firestore Timestamp with _seconds or seconds, ISO string, or JS Date
       if (booking.startTime && typeof booking.startTime === 'object') {
           if ('_seconds' in booking.startTime) {
               start = new Date(booking.startTime._seconds * 1000);
           } else if ('seconds' in booking.startTime) {
               start = new Date(booking.startTime.seconds * 1000);
           } else {
               start = new Date(NaN);
           }
       } else if (typeof booking.startTime === 'string' || booking.startTime instanceof String) {
           start = new Date(booking.startTime);
       } else if (booking.startTime instanceof Date) {
           start = booking.startTime;
       } else {
           start = new Date(NaN);
       }
       if (booking.endTime && typeof booking.endTime === 'object') {
           if ('_seconds' in booking.endTime) {
               end = new Date(booking.endTime._seconds * 1000);
           } else if ('seconds' in booking.endTime) {
               end = new Date(booking.endTime.seconds * 1000);
           } else {
               end = new Date(NaN);
           }
       } else if (typeof booking.endTime === 'string' || booking.endTime instanceof String) {
           end = new Date(booking.endTime);
       } else if (booking.endTime instanceof Date) {
           end = booking.endTime;
       } else {
           end = new Date(NaN);
       }
       let startHour = start.getHours() + start.getMinutes() / 60;
       let endHour = end.getHours() + end.getMinutes() / 60;
       // Debug log
       console.log(`Booking ${booking.id}: startHour=${startHour}, endHour=${endHour}, start=${start}, end=${end}`);
       if (isNaN(startHour) || isNaN(endHour)) return { display: 'none' };
       startHour = Math.max(8, Math.min(startHour, 23));
       endHour = Math.max(8, Math.min(endHour, 23));
       if (endHour <= 8 || startHour >= 23) return { display: 'none' };
       return { top: `${(startHour - 8) * 3}rem`, height: `${(endHour - startHour) * 3}rem` };
   };

   return (<div><AppHeader /><main className="container mx-auto p-6"><h2 className="text-3xl font-bold mb-6">Room Availability</h2><div className="bg-white p-8 rounded-xl shadow-lg">
       <div className="flex items-center space-x-4 mb-6">
           <div><label className="block text-sm font-medium">Select Room</label><select value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)} className="mt-1 block w-full p-2 border rounded">{rooms.map(room => <option key={room.id} value={room.id}>{room.name}</option>)}</select></div>
           <div><label className="block text-sm font-medium">Select Date</label><DatePicker selected={selectedDate} onChange={date => setSelectedDate(date)} className="mt-1 block w-full p-2 border rounded" /></div>
       </div>
       <div className="relative pl-12 pt-4">
         {renderTimeSlots()}
         {loading ? <p>Loading...</p> : bookings.map(booking => {
           const style = getBookingStyle(booking);
           // Helper to get readable time
           const getTimeString = (timeObj) => {
             if (timeObj && typeof timeObj === 'object') {
               if ('_seconds' in timeObj) return new Date(timeObj._seconds * 1000).toLocaleTimeString();
               if ('seconds' in timeObj) return new Date(timeObj.seconds * 1000).toLocaleTimeString();
             }
             if (typeof timeObj === 'string' || timeObj instanceof String) return new Date(timeObj).toLocaleTimeString();
             if (timeObj instanceof Date) return timeObj.toLocaleTimeString();
             return 'N/A';
           };
           return (
             <div key={booking.id} style={style} className={`absolute left-12 right-0 p-2 rounded-lg text-white ${booking.status === 'confirmed' ? 'bg-red-500' : 'bg-yellow-500'}`}>
               <p className="font-bold text-sm">{booking.status === 'confirmed' ? 'Booked' : 'Pending'}</p>
               {/* Debug overlay */}
               <div className="text-xs bg-black bg-opacity-30 p-1 mt-1 rounded">
                 startHour: {style.display !== 'none' ? getTimeString(booking.startTime) : 'N/A'}<br />
                 endHour: {style.display !== 'none' ? getTimeString(booking.endTime) : 'N/A'}
               </div>
             </div>
           );
         })}
       </div>
   </div></main></div>);
};
export default AvailabilityCalendar;
