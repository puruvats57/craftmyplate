import React, { useEffect, useState } from 'react';
import { getBookings, cancelBooking, Booking } from '../api/bookings';
import { getAnalytics, RoomAnalytics } from '../api/analytics';

const AdminPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<RoomAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fromDate, setFromDate] = useState(() => {
    const date = new Date();
    date.setDate(1); // First day of current month
    return date.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(() => {
    const date = new Date();
    return date.toISOString().split('T')[0];
  });

  useEffect(() => {
    loadBookings();
    loadAnalytics();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBookings();
      setBookings(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const data = await getAnalytics(fromDate, toDate);
      setAnalytics(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load analytics');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await cancelBooking(bookingId);
      await loadBookings();
      await loadAnalytics();
      alert('Booking cancelled successfully');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const canCancel = (startTime: string): boolean => {
    const start = new Date(startTime);
    const now = new Date();
    const hoursUntilStart = (start.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilStart > 2;
  };

  return (
    <div>
      <div className="card">
        <h2>Admin Dashboard</h2>
        <p>Manage bookings and view analytics</p>
      </div>

      {error && <div className="card error">Error: {error}</div>}

      <div className="card">
        <h3>All Bookings</h3>
        {loading ? (
          <p>Loading bookings...</p>
        ) : (
          <>
            <button onClick={loadBookings} style={{ marginBottom: '15px' }}>
              Refresh
            </button>
            {bookings.length === 0 ? (
              <p>No bookings found.</p>
            ) : (
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Room ID</th>
                    <th>User</th>
                    <th>Start Time</th>
                    <th>End Time</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.bookingId}>
                      <td>{booking.bookingId}</td>
                      <td>{booking.roomId}</td>
                      <td>{booking.userName}</td>
                      <td>{formatDate(booking.startTime)}</td>
                      <td>{formatDate(booking.endTime)}</td>
                      <td>₹{booking.totalPrice}</td>
                      <td>
                        <span
                          className={`status ${
                            booking.status === 'CONFIRMED' ? 'confirmed' : 'cancelled'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {booking.status === 'CONFIRMED' && canCancel(booking.startTime) ? (
                          <button
                            className="danger"
                            onClick={() => handleCancel(booking.bookingId)}
                          >
                            Cancel
                          </button>
                        ) : booking.status === 'CONFIRMED' ? (
                          <span style={{ color: '#7f8c8d', fontSize: '12px' }}>
                            Too late to cancel
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>

      <div className="card">
        <h3>Room Analytics</h3>
        <p>Revenue and utilization by room (CONFIRMED bookings only)</p>

        <div className="date-range">
          <div className="form-group">
            <label htmlFor="fromDate">From Date</label>
            <input
              id="fromDate"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="toDate">To Date</label>
            <input
              id="toDate"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <button onClick={loadAnalytics} disabled={analyticsLoading}>
            {analyticsLoading ? 'Loading...' : 'Load Analytics'}
          </button>
        </div>

        {analyticsLoading ? (
          <p>Loading analytics...</p>
        ) : analytics.length === 0 ? (
          <p>No analytics data available.</p>
        ) : (
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Room ID</th>
                <th>Room Name</th>
                <th>Total Hours</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {analytics.map((item) => (
                <tr key={item.roomId}>
                  <td>{item.roomId}</td>
                  <td>{item.roomName}</td>
                  <td>{item.totalHours} hrs</td>
                  <td>₹{item.totalRevenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
