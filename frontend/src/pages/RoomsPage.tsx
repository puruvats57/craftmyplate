import React, { useEffect, useState } from 'react';
import { getRooms, Room } from '../api/rooms';

const RoomsPage: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getRooms();
      setRooms(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card">Loading rooms...</div>;
  }

  if (error) {
    return <div className="card error">Error: {error}</div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Available Rooms</h2>
        <p>Select a room to view details and book</p>
      </div>

      <div className="room-list">
        {rooms.map((room) => (
          <div key={room.id} className="room-card">
            <h3>{room.name}</h3>
            <div className="capacity">Capacity: {room.capacity} people</div>
            <div className="rate">₹{room.baseHourlyRate}/hour</div>
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#7f8c8d' }}>
              Peak hours (10 AM-1 PM, 4 PM-7 PM, Mon-Fri): ₹
              {Math.round(room.baseHourlyRate * 1.5)}/hour
            </div>
          </div>
        ))}
      </div>

      {rooms.length === 0 && (
        <div className="card">
          <p>No rooms available. Please seed the database.</p>
        </div>
      )}
    </div>
  );
};

export default RoomsPage;
