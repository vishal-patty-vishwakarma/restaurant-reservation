import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '11:00-12:30',
  '12:30-14:00',
  '14:00-15:30',
  '18:00-19:30',
  '19:30-21:00',
  '21:00-22:30',
];

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState('');

  const fetchReservations = async () => {
    try {
      const res = await api.get('/reservations/mine');
      setReservations(res.data);
    } catch (err) {
      setMessage('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReservations(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/reservations', { date, timeSlot, guests });
      setMessage('Reservation created successfully!');
      setDate('');
      setTimeSlot('');
      setGuests(1);
      fetchReservations();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create reservation');
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.patch(`/reservations/${id}/cancel`);
      fetchReservations();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Customer Dashboard</h1>
        <span>{user?.name} ({user?.email})</span>
        <button onClick={logout}>Logout</button>
      </header>

      <div className="dashboard-content">
        <div className="card">
          <h2>New Reservation</h2>
          <form onSubmit={handleCreate}>
            <label>
              Date:
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label>
              Time Slot:
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
                <option value="">-- Select --</option>
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Guests:
              <input type="number" min="1" max="20" value={guests} onChange={(e) => setGuests(e.target.value)} required />
            </label>
            <button type="submit">Reserve</button>
          </form>
          {message && <p className={message.includes('success') ? 'success' : 'error'}>{message}</p>}
        </div>

        <div className="card">
          <h2>My Reservations</h2>
          {loading ? (
            <p>Loading...</p>
          ) : reservations.length === 0 ? (
            <p>No reservations yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Guests</th>
                  <th>Table</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r._id}>
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>{r.timeSlot}</td>
                    <td>{r.guests}</td>
                    <td>Table #{r.table?.tableNumber} ({r.table?.capacity} seats)</td>
                    <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                    <td>
                      {r.status === 'confirmed' && (
                        <button className="btn-danger" onClick={() => handleCancel(r._id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
