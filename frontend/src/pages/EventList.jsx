import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Search, MapPin, Calendar, Users, Zap } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast ${type}`}>{msg}</div>;
}

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const showToast = (msg, type = 'success') => setToast({ msg, type });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, size: 9 };
      if (query) params.search = query;
      const res = await api.get('/events', { params });
      const data = res.data.data;
      setEvents(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch { showToast('Failed to load events', 'error'); }
    finally { setLoading(false); }
  }, [page, query]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(search);
    setPage(0);
  };

  const handleRegister = async (eventId) => {
    if (!user) { navigate('/login'); return; }
    setActionLoading(eventId);
    try {
      await api.post(`/registrations/${eventId}`);
      showToast('✓ Successfully registered!');
      fetchEvents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally { setActionLoading(null); }
  };

  const handleUnregister = async (eventId) => {
    setActionLoading(eventId);
    try {
      await api.delete(`/registrations/${eventId}`);
      showToast('Registration cancelled');
      fetchEvents();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel', 'error');
    } finally { setActionLoading(null); }
  };

  const pct = (e) => Math.min(Math.round((e.registrationCount / e.capacity) * 100), 100);
  const isFull = (e) => e.registrationCount >= e.capacity;
  const fillClass = (e) => isFull(e) ? 'full' : pct(e) >= 75 ? 'almost' : '';

  return (
    <div className="page fade-in">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Hero */}
      <div className="hero">
        <div className="hero-eyebrow"><Zap size={12} /> Discover Amazing Events</div>
        <h1 className="hero-title">Find Your Next<br /><span className="grad-text">Great Experience</span></h1>
        <p className="hero-sub">Browse hundreds of events — tech conferences, music festivals, workshops, and more. Register in seconds.</p>
        <div className="hero-stats">
          <div><div className="hstat-num">{totalElements}+</div><div className="hstat-lbl">Events Listed</div></div>
          <div><div className="hstat-num">1K+</div><div className="hstat-lbl">Registrations</div></div>
          <div><div className="hstat-num">50+</div><div className="hstat-lbl">Cities</div></div>
        </div>

        {/* Search */}
        <form className="search-wrap" onSubmit={handleSearch}>
          <span className="search-icon"><Search size={18} /></span>
          <input className="search-input" placeholder="Search events by name, location, or keyword…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </form>
      </div>

      {/* Grid */}
      {loading ? <LoadingSpinner /> : events.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🔍</div>
          <div className="empty-title">No events found</div>
          <p>Try a different search term</p>
        </div>
      ) : (
        <>
          <div className="events-grid">
            {events.map(ev => {
              const p = pct(ev);
              const full = isFull(ev);
              const fc = fillClass(ev);
              return (
                <div key={ev.id} className="ecard slide-up" onClick={() => navigate(`/events/${ev.id}`)}>
                  <div className="ecard-top">
                    <span className="etag">Event</span>
                    {ev.registered && <span className="ereg-badge">✓ Registered</span>}
                  </div>
                  <h3 className="ecard-title">{ev.title}</h3>
                  <p className="ecard-desc">{ev.description}</p>
                  <div className="ecard-meta">
                    <div className="meta-row"><Calendar size={13} />{format(new Date(ev.date), 'MMM d, yyyy • h:mm a')}</div>
                    <div className="meta-row"><MapPin size={13} />{ev.location}</div>
                    <div className="meta-row"><Users size={13} />{ev.registrationCount} / {ev.capacity} registered</div>
                  </div>
                  <div className="cap-bar"><div className={`cap-fill ${fc}`} style={{ width: `${p}%` }} /></div>
                  <div className="cap-txt">{full ? '⚠ Fully booked' : `${ev.availableSpots} spots remaining`}</div>
                  <div style={{ marginTop: 18 }} onClick={e => e.stopPropagation()}>
                    {ev.registered
                      ? <button className="btn btn-danger btn-sm btn-full" disabled={actionLoading === ev.id}
                          onClick={() => handleUnregister(ev.id)}>
                          {actionLoading === ev.id ? 'Cancelling…' : 'Cancel Registration'}
                        </button>
                      : <button className="btn btn-primary btn-sm btn-full" disabled={full || actionLoading === ev.id}
                          onClick={() => handleRegister(ev.id)}>
                          {actionLoading === ev.id ? 'Registering…' : full ? 'Fully Booked' : 'Register Now'}
                        </button>
                    }
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button className="pbtn" disabled={page === 0} onClick={() => setPage(p => p - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i} className={`pbtn${page === i ? ' active' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
              <button className="pbtn" disabled={page === totalPages - 1} onClick={() => setPage(p => p + 1)}>›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
