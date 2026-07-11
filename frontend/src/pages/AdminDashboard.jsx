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

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [editingRes, setEditingRes] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editGuests, setEditGuests] = useState('');
  const [editStatus, setEditStatus] = useState('confirmed');
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState('');
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState('reservations');

  const fetchReservations = async (date) => {
    try {
      const params = date ? { date } : {};
      const res = await api.get('/reservations', { params });
      setReservations(res.data);
    } catch {
      setMessage('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(res.data);
    } catch {
      setMessage('Failed to load tables');
    }
  };

  useEffect(() => { fetchReservations(); fetchTables(); }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    setLoading(true);
    fetchReservations(filterDate || undefined);
  };

  const startEdit = (r) => {
    setEditingRes(r._id);
    setEditDate(new Date(r.date).toISOString().split('T')[0]);
    setEditSlot(r.timeSlot);
    setEditGuests(r.guests);
    setEditStatus(r.status);
  };

  const handleUpdate = async (id) => {
    try {
      await api.patch(`/reservations/${id}`, {
        date: editDate,
        timeSlot: editSlot,
        guests: parseInt(editGuests),
        status: editStatus,
      });
      setEditingRes(null);
      fetchReservations(filterDate || undefined);
      setMessage('Reservation updated');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reservation?')) return;
    try {
      await api.delete(`/reservations/${id}`);
      fetchReservations(filterDate || undefined);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', {
        tableNumber: parseInt(newTableNum),
        capacity: parseInt(newTableCap),
      });
      setNewTableNum('');
      setNewTableCap('');
      fetchTables();
      setMessage('Table added');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add table');
    }
  };

  const handleDeleteTable = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await api.delete(`/tables/${id}`);
      fetchTables();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to delete table');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <span>{user?.name} ({user?.email})</span>
        <button onClick={logout}>Logout</button>
      </header>

      <nav className="admin-tabs">
        <button className={tab === 'reservations' ? 'active' : ''} onClick={() => setTab('reservations')}>Reservations</button>
        <button className={tab === 'tables' ? 'active' : ''} onClick={() => setTab('tables')}>Tables</button>
      </nav>

      <div className="dashboard-content">
        {message && <p className={message.includes('fail') || message.includes('Failed') ? 'error' : 'success'}>{message}</p>}

        {tab === 'reservations' && (
          <>
            <div className="card">
              <form onSubmit={handleFilter} className="filter-form">
                <label>
                  Filter by date:
                  <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
                </label>
                <button type="submit">Filter</button>
                {filterDate && <button type="button" onClick={() => { setFilterDate(''); fetchReservations(); }}>Clear</button>}
              </form>
            </div>

            <div className="card">
              <h2>All Reservations ({reservations.length})</h2>
              {loading ? <p>Loading...</p> : reservations.length === 0 ? <p>No reservations.</p> : (
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Slot</th>
                      <th>Guests</th>
                      <th>Table</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r._id}>
                        {editingRes === r._id ? (
                          <>
                            <td>{r.user?.name}</td>
                            <td><input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} /></td>
                            <td>
                              <select value={editSlot} onChange={(e) => setEditSlot(e.target.value)}>
                                {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </td>
                            <td><input type="number" min="1" value={editGuests} onChange={(e) => setEditGuests(e.target.value)} /></td>
                            <td>#{r.table?.tableNumber}</td>
                            <td>
                              <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                                <option value="confirmed">confirmed</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                            </td>
                            <td>
                              <button onClick={() => handleUpdate(r._id)}>Save</button>
                              <button onClick={() => setEditingRes(null)}>Cancel</button>
                            </td>
                          </>
                        ) : (
                          <>
                            <td>{r.user?.name} ({r.user?.email})</td>
                            <td>{new Date(r.date).toLocaleDateString()}</td>
                            <td>{r.timeSlot}</td>
                            <td>{r.guests}</td>
                            <td>#{r.table?.tableNumber}</td>
                            <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                            <td>
                              <button onClick={() => startEdit(r)}>Edit</button>
                              <button className="btn-danger" onClick={() => handleDelete(r._id)}>Delete</button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'tables' && (
          <div className="card">
            <h2>Manage Tables</h2>
            <form onSubmit={handleAddTable} className="inline-form">
              <input type="number" placeholder="Table number" value={newTableNum} onChange={(e) => setNewTableNum(e.target.value)} required />
              <input type="number" placeholder="Capacity" value={newTableCap} onChange={(e) => setNewTableCap(e.target.value)} required min="1" />
              <button type="submit">Add Table</button>
            </form>
            <table>
              <thead>
                <tr><th>Table #</th><th>Capacity</th><th>Action</th></tr>
              </thead>
              <tbody>
                {tables.map((t) => (
                  <tr key={t._id}>
                    <td>{t.tableNumber}</td>
                    <td>{t.capacity}</td>
                    <td><button className="btn-danger" onClick={() => handleDeleteTable(t._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
