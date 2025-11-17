import React, { useEffect, useState } from 'react';
import { getRooms, Room } from '../api/rooms';
import { createBooking, ErrorResponse } from '../api/bookings';

const BookingPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      const data = await getRooms();
      setRooms(data);
      if (data.length > 0 && !roomId) {
        setRoomId(data[0].id);
      }
    } catch (err: any) {
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'Failed to load rooms',
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDateTimeLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      // Convert local datetime to ISO string for API
      const start = new Date(startTime);
      const end = new Date(endTime);

      const response = await createBooking({
        roomId,
        userName,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });

      setMessage({
        type: 'success',
        text: `Booking confirmed! Booking ID: ${response.bookingId}, Total Price: ₹${response.totalPrice}`,
      });

      // Reset form
      setUserName('');
      setStartTime('');
      setEndTime('');
    } catch (err: any) {
      const errorResponse = err.response?.data as ErrorResponse;
      setMessage({
        type: 'error',
        text: errorResponse?.error || 'Failed to create booking',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="card">Loading rooms...</div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Book a Workspace</h2>
        <p>Fill in the details below to book a meeting room</p>
      </div>

      <div className="card">
        {message && (
          <div className={message.type === 'success' ? 'success' : 'error'}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="roomId">Room *</label>
            <select
              id="roomId"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} (₹{room.baseHourlyRate}/hr)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="userName">Your Name *</label>
            <input
              id="userName"
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              placeholder="Enter your name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">Start Time *</label>
            <input
              id="startTime"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              min={formatDateTimeLocal(new Date())}
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End Time *</label>
            <input
              id="endTime"
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
              min={startTime || formatDateTimeLocal(new Date())}
            />
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Room'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Booking Guidelines</h3>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Booking duration cannot exceed 12 hours</li>
          <li>Peak hours (10 AM-1 PM, 4 PM-7 PM, Mon-Fri) are charged at 1.5× base rate</li>
          <li>Partial hours are charged as full hour slots</li>
          <li>Bookings that overlap with existing confirmed bookings are not allowed</li>
        </ul>
      </div>
    </div>
  );
};

export default BookingPage;
