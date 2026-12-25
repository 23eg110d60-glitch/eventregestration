import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Shield, CalendarDays } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/events" className="nav-logo">🎟 EventHub</Link>

        <div className="nav-links">
          <NavLink to="/events" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <CalendarDays size={14} style={{ display: 'inline', marginRight: 5 }} />Events
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <LayoutDashboard size={14} style={{ display: 'inline', marginRight: 5 }} />My Events
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Shield size={14} style={{ display: 'inline', marginRight: 5 }} />Admin
            </NavLink>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="user-pill">
                <div className="avatar">{initials}</div>
                <span style={{ fontSize: '.85rem', fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
                <span className={`role-chip ${isAdmin ? 'admin' : 'user'}`}>{isAdmin ? 'Admin' : 'User'}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
