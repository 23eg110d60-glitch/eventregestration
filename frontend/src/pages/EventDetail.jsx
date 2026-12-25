import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, MapPin, Users, ArrowLeft, Clock, CheckCircle } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${type}`}>{msg}</div>;
}

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.data);
    } catch {
      navigate('/events');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchEvent(); }, [id]);

  const handleRegister = async () => {
    if (!user) { navigate('/login'); return; }
    setActionLoading(true);
    try {
      await api.post(`/registrations/${id}`);
      showToast('✓ Successfully registered for this event!');
      fetchEvent();
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally { setActionLoading(false); }
  };

  const handleUnregister = async () => {
    setActionLoading(true);
    try {
      await api.delete(`/registrations/${id}`);
      showToast('Registration cancelled');
      fetchEvent();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel', 'error');
    } finally { setActionLoading(false); }
  };

  if (loading) return <div className="page"><LoadingSpinner /></div>;
  if (!event) return null;

  const pct = Math.min(Math.round((event.registrationCount / event.capacity) * 100), 100);
  const isFull = event.registrationCount >= event.capacity;
  const fillClass = isFull ? 'full' : pct >= 75 ? 'almost' : '';
  const isUpcoming = new Date(event.date) > new Date();

  return (
    <div className="page fade-in">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Back */}
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 24 }} onClick={() => navigate(-1)}>
        <ArrowLeft size={15} /> Back to Events
      </button>

      {/* Hero Card */}
      <div className="detail-hero">
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <span className="etag">Event</span>
          {event.registered && <span className="ereg-badge"><CheckCircle size={12} /> Registered</span>}
          {!isUpcoming && <span style={{ fontSize: '.68rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--r-f)', background: 'rgba(239,68,68,.14)', color: 'var(--red)', border: '1px solid rgba(239,68,68,.25)' }}>Past Event</span>}
        </div>

        <h1 className="detail-title">{event.title}</h1>

        <div className="detail-meta">
          <div className="detail-meta-item"><Calendar size={16} />{format(new Date(event.date), 'EEEE, MMMM d, yyyy')}</div>
          <div className="detail-meta-item"><Clock size={16} />{format(new Date(event.date), 'h:mm a')}</div>
          <div className="detail-meta-item"><MapPin size={16} />{event.location}</div>
          <div className="detail-meta-item"><Users size={16} />{event.registrationCount} / {event.capacity} registered</div>
        </div>

        {/* Capacity bar */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem', color: 'var(--text2)', marginBottom: 8 }}>
            <span>Capacity</span>
            <span>{isFull ? '⚠ Fully booked' : `${event.availableSpots} spots left (${pct}% filled)`}</span>
          </div>
          <div className="cap-bar-lg">
            <div className={`cap-fill-lg ${fillClass}`} style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Action */}
        {isUpcoming && (
          event.registered
            ? <button className="btn btn-danger btn-lg" disabled={actionLoading} onClick={handleUnregister}>
                {actionLoading ? 'Cancelling…' : '✕ Cancel Registration'}
              </button>
            : <button className="btn btn-primary btn-lg" disabled={isFull || actionLoading} onClick={handleRegister}>
                {actionLoading ? 'Registering…' : isFull ? 'Fully Booked' : '→ Register for this Event'}
              </button>
        )}
        {!user && (
          <p style={{ marginTop: 14, fontSize: '.84rem', color: 'var(--text2)' }}>
            <Link to="/login" style={{ color: 'var(--indigo)', fontWeight: 600 }}>Sign in</Link> to register for this event.
          </p>
        )}
      </div>

      {/* Description */}
      <div className="section">
        <div className="section-head"><span className="section-title">About This Event</span></div>
        <div style={{ padding: '24px 22px', color: 'var(--text2)', lineHeight: 1.8, fontSize: '.95rem' }}>
          {event.description}
        </div>
      </div>

      {/* Organizer */}
      <div className="section">
        <div className="section-head"><span className="section-title">Event Details</span></div>
        <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: 'Organizer', value: event.createdByName },
            { label: 'Total Capacity', value: `${event.capacity} attendees` },
            { label: 'Registered', value: `${event.registrationCount} attendees` },
            { label: 'Available Spots', value: isFull ? 'None — Fully Booked' : `${event.availableSpots} spots` },
            { label: 'Created On', value: event.createdAt ? format(new Date(event.createdAt), 'MMM d, yyyy') : 'N/A' },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.88rem', paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,.05)' }}>
              <span style={{ color: 'var(--text3)' }}>{label}</span>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
