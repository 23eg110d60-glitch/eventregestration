import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus, Edit2, Trash2, Users, Eye, X } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${type}`}>{msg}</div>;
}

const EMPTY_FORM = { title: '', description: '', date: '', location: '', capacity: 50 };

export default function AdminDashboard() {
  const [tab, setTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit' | 'regs'
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });
  const set = (k, v) => { setFormData(f => ({ ...f, [k]: v })); setFormErrors(e => ({ ...e, [k]: '' })); };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [evRes, regRes, userRes] = await Promise.all([
        api.get('/events', { params: { size: 100 } }),
        api.get('/admin/registrations'),
        api.get('/admin/users'),
      ]);
      setEvents(evRes.data.data.content);
      setRegistrations(regRes.data.data);
      setUsers(userRes.data.data);
    } catch { showToast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const validateForm = () => {
    const e = {};
    if (!formData.title || formData.title.length < 3) e.title = 'Title must be at least 3 characters';
    if (!formData.description || formData.description.length < 10) e.description = 'Description must be at least 10 characters';
    if (!formData.date) e.date = 'Date is required';
    if (!formData.location) e.location = 'Location is required';
    if (!formData.capacity || formData.capacity < 1) e.capacity = 'Capacity must be at least 1';
    return e;
  };

  const openCreate = () => { setFormData(EMPTY_FORM); setFormErrors({}); setEditId(null); setModal('create'); };
  const openEdit = (ev) => {
    const dt = new Date(ev.date);
    const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setFormData({ title: ev.title, description: ev.description, date: local, location: ev.location, capacity: ev.capacity });
    setFormErrors({}); setEditId(ev.id); setModal('edit');
  };
  const openRegs = async (ev) => {
    setSelectedEvent(ev); setModal('regs');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    try {
      const formattedDate = formData.date.length === 16 ? `${formData.date}:00` : formData.date;
      const payload = { ...formData, date: formattedDate, capacity: Number(formData.capacity) };
      if (modal === 'create') {
        await api.post('/events', payload);
        showToast('✓ Event created successfully!');
      } else {
        await api.put(`/events/${editId}`, payload);
        showToast('✓ Event updated successfully!');
      }
      setModal(null); fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save event', 'error');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This will remove all registrations for this event.`)) return;
    try {
      await api.delete(`/events/${id}`);
      showToast('Event deleted');
      fetchAll();
    } catch (err) { showToast(err.response?.data?.message || 'Delete failed', 'error'); }
  };

  const eventRegs = registrations.filter(r => r.eventId === selectedEvent?.id);
  const totalRegs = registrations.length;

  return (
    <div className="page fade-in">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="pg-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="pg-title">🛡 Admin Dashboard</h1>
          <p className="pg-sub">Manage events, view registrations, and monitor users</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Event</button>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { icon: '📅', val: events.length, lbl: 'Total Events', color: '#6366f1' },
          { icon: '🎟', val: totalRegs, lbl: 'Total Registrations', color: '#10b981' },
          { icon: '👥', val: users.length, lbl: 'Registered Users', color: '#8b5cf6' },
          { icon: '🔥', val: events.filter(e => new Date(e.date) > new Date()).length, lbl: 'Upcoming Events', color: '#f59e0b' },
        ].map(({ icon, val, lbl, color }) => (
          <div className="scard" key={lbl}>
            <div className="scard-icon" style={{ background: `${color}22` }}><span style={{ fontSize: '1.2rem' }}>{icon}</span></div>
            <div className="scard-val" style={{ background: 'var(--grad)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{val}</div>
            <div className="scard-lbl">{lbl}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[['events', '📅 Events'], ['registrations', '🎟 Registrations'], ['users', '👥 Users']].map(([key, label]) => (
          <button key={key} className={`tab${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Events Tab */}
          {tab === 'events' && (
            <div className="section">
              <div className="section-head">
                <span className="section-title">All Events ({events.length})</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="tbl">
                  <thead>
                    <tr><th>Title</th><th>Date</th><th>Location</th><th>Capacity</th><th>Registered</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
                  </thead>
                  <tbody>
                    {events.map(ev => {
                      const isUpcoming = new Date(ev.date) > new Date();
                      const isFull = ev.registrationCount >= ev.capacity;
                      return (
                        <tr key={ev.id}>
                          <td><strong>{ev.title}</strong></td>
                          <td>{format(new Date(ev.date), 'MMM d, yyyy')}</td>
                          <td>{ev.location}</td>
                          <td>{ev.capacity}</td>
                          <td>
                            <span style={{ color: isFull ? 'var(--red)' : 'var(--green)', fontWeight: 600 }}>
                              {ev.registrationCount}
                            </span> / {ev.capacity}
                          </td>
                          <td>
                            <span style={{ fontSize: '.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--r-f)', background: isUpcoming ? 'rgba(16,185,129,.14)' : 'rgba(255,255,255,.06)', color: isUpcoming ? 'var(--green)' : 'var(--text3)', border: `1px solid ${isUpcoming ? 'rgba(16,185,129,.25)' : 'rgba(255,255,255,.08)'}` }}>
                              {isUpcoming ? 'Upcoming' : 'Past'}
                            </span>
                          </td>
                          <td>
                            <div className="tbl-actions">
                              <button className="btn btn-ghost btn-sm" title="View registrations" onClick={() => openRegs(ev)}><Eye size={14} /></button>
                              <button className="btn btn-amber btn-sm" title="Edit" onClick={() => openEdit(ev)}><Edit2 size={14} /></button>
                              <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(ev.id, ev.title)}><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Registrations Tab */}
          {tab === 'registrations' && (
            <div className="section">
              <div className="section-head"><span className="section-title">All Registrations ({registrations.length})</span></div>
              <div style={{ overflowX: 'auto' }}>
                <table className="tbl">
                  <thead><tr><th>#</th><th>User</th><th>Email</th><th>Event</th><th>Registered At</th></tr></thead>
                  <tbody>
                    {registrations.map((r, i) => (
                      <tr key={r.id}>
                        <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                        <td><strong>{r.userName}</strong></td>
                        <td>{r.userEmail}</td>
                        <td>{r.eventTitle}</td>
                        <td>{r.registeredAt ? format(new Date(r.registeredAt), 'MMM d, yyyy · h:mm a') : '—'}</td>
                      </tr>
                    ))}
                    {registrations.length === 0 && (
                      <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>No registrations yet</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {tab === 'users' && (
            <div className="section">
              <div className="section-head"><span className="section-title">Registered Users ({users.length})</span></div>
              <div style={{ overflowX: 'auto' }}>
                <table className="tbl">
                  <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id}>
                        <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td><span className={`role-chip ${u.role === 'ADMIN' ? 'admin' : 'user'}`}>{u.role}</span></td>
                        <td>{u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Create / Edit Modal ── */}
      {(modal === 'create' || modal === 'edit') && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <span className="modal-title">{modal === 'create' ? '✨ Create New Event' : '✏️ Edit Event'}</span>
              <button className="modal-close" onClick={() => setModal(null)}><X size={16} /></button>
            </div>
            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="fg">
                <label className="flabel">Title</label>
                <input className="finput" placeholder="Event title" value={formData.title} onChange={e => set('title', e.target.value)} />
                {formErrors.title && <span className="ferr">{formErrors.title}</span>}
              </div>
              <div className="fg">
                <label className="flabel">Description</label>
                <textarea className="ftextarea" rows={4} placeholder="Describe the event…" value={formData.description} onChange={e => set('description', e.target.value)} />
                {formErrors.description && <span className="ferr">{formErrors.description}</span>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="fg">
                  <label className="flabel">Date & Time</label>
                  <input type="datetime-local" className="finput" value={formData.date} onChange={e => set('date', e.target.value)} />
                  {formErrors.date && <span className="ferr">{formErrors.date}</span>}
                </div>
                <div className="fg">
                  <label className="flabel">Capacity</label>
                  <input type="number" className="finput" min={1} placeholder="100" value={formData.capacity} onChange={e => set('capacity', e.target.value)} />
                  {formErrors.capacity && <span className="ferr">{formErrors.capacity}</span>}
                </div>
              </div>
              <div className="fg">
                <label className="flabel">Location</label>
                <input className="finput" placeholder="Venue, City, State" value={formData.location} onChange={e => set('location', e.target.value)} />
                {formErrors.location && <span className="ferr">{formErrors.location}</span>}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : modal === 'create' ? 'Create Event' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Event Registrations Modal ── */}
      {modal === 'regs' && selectedEvent && (
        <div className="overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <span className="modal-title"><Users size={16} style={{ display: 'inline', marginRight: 8 }} />Registrations — {selectedEvent.title}</span>
              <button className="modal-close" onClick={() => setModal(null)}><X size={16} /></button>
            </div>
            <div style={{ marginBottom: 16, fontSize: '.84rem', color: 'var(--text2)' }}>
              {eventRegs.length} / {selectedEvent.capacity} registered
            </div>
            {eventRegs.length === 0 ? (
              <div className="empty" style={{ padding: '30px 0' }}>
                <div className="empty-icon" style={{ fontSize: '2.5rem' }}>👤</div>
                <div className="empty-title">No registrations yet</div>
              </div>
            ) : (
              <table className="tbl">
                <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Date</th></tr></thead>
                <tbody>
                  {eventRegs.map((r, i) => (
                    <tr key={r.id}>
                      <td style={{ color: 'var(--text3)' }}>{i + 1}</td>
                      <td><strong>{r.userName}</strong></td>
                      <td>{r.userEmail}</td>
                      <td>{r.registeredAt ? format(new Date(r.registeredAt), 'MMM d') : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
