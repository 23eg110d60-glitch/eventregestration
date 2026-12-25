import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, MapPin, Ticket, Clock, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${type}`}>{msg}</div>;
}

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/registrations/my');
      setEvents(res.data.data);
    } catch { showToast('Failed to load events', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMyEvents(); }, []);

  const handleUnregister = async (eventId) => {
    setActionLoading(eventId);
    try {
      await api.delete(`/registrations/${eventId}`);
      showToast('Registration cancelled successfully');
      setEvents(ev => ev.filter(e => e.id !== eventId));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel', 'error');
    } finally { setActionLoading(null); }
  };

  const now = new Date();
  const upcoming = events.filter(e => new Date(e.date) > now);
  const past = events.filter(e => new Date(e.date) <= now);
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="page fade-in">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div className="pg-head" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--grad)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', fontWeight: 900, color: '#fff', flexShrink: 0 }}>
          {initials}
        </div>
        <div>
          <h1 className="pg-title">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="pg-sub">{user?.email} · Registered User</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-row">
        {[
          { icon: '🎟', val: events.length, lbl: 'Total Registrations', color: '#6366f1' },
          { icon: '🚀', val: upcoming.length, lbl: 'Upcoming Events', color: '#10b981' },
          { icon: '✅', val: past.length, lbl: 'Events Attended', color: '#8b5cf6' },
        ].map(({ icon, val, lbl, color }) => (
          <div className="scard" key={lbl}>
            <div className="scard-icon" style={{ background: `${color}22` }}><span style={{ fontSize: '1.3rem' }}>{icon}</span></div>
            <div className="scard-val" style={{ background: 'var(--grad)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{val}</div>
            <div className="scard-lbl">{lbl}</div>
          </div>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Upcoming Events */}
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'var(--green)' }}>🚀</span> Upcoming Events ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <div className="empty" style={{ padding: '40px 20px' }}>
                <div className="empty-icon">📅</div>
                <div className="empty-title">No upcoming events</div>
                <p style={{ marginBottom: 16 }}>Explore and register for events</p>
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/events')}>Browse Events</button>
              </div>
            ) : (
              <div className="events-grid">
                {upcoming.map(ev => (
                  <div key={ev.id} className="ecard slide-up" onClick={() => navigate(`/events/${ev.id}`)}>
                    <div className="ecard-top">
                      <span className="etag">Upcoming</span>
                      <span className="ereg-badge"><CheckCircle size={11} /> Registered</span>
                    </div>
                    <h3 className="ecard-title">{ev.title}</h3>
                    <p className="ecard-desc">{ev.description}</p>
                    <div className="ecard-meta">
                      <div className="meta-row"><Calendar size={13} />{format(new Date(ev.date), 'MMM d, yyyy')}</div>
                      <div className="meta-row"><Clock size={13} />{format(new Date(ev.date), 'h:mm a')}</div>
                      <div className="meta-row"><MapPin size={13} />{ev.location}</div>
                      {ev.registeredAt && <div className="meta-row"><Ticket size={13} />Registered on {format(new Date(ev.registeredAt), 'MMM d, yyyy')}</div>}
                    </div>
                    <div onClick={e => e.stopPropagation()}>
                      <button className="btn btn-danger btn-sm btn-full" disabled={actionLoading === ev.id}
                        onClick={() => handleUnregister(ev.id)}>
                        {actionLoading === ev.id ? 'Cancelling…' : 'Cancel Registration'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Events */}
          {past.length > 0 && (
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>✅</span> Past Events ({past.length})
              </h2>
              <div className="events-grid">
                {past.map(ev => (
                  <div key={ev.id} className="ecard" style={{ opacity: .7 }} onClick={() => navigate(`/events/${ev.id}`)}>
                    <div className="ecard-top">
                      <span className="etag" style={{ background: 'rgba(255,255,255,.06)', color: 'var(--text3)' }}>Past</span>
                    </div>
                    <h3 className="ecard-title">{ev.title}</h3>
                    <div className="ecard-meta">
                      <div className="meta-row"><Calendar size={13} />{format(new Date(ev.date), 'MMM d, yyyy')}</div>
                      <div className="meta-row"><MapPin size={13} />{ev.location}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
