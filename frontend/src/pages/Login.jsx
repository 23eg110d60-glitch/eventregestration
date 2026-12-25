import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/events';

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Min 6 characters';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setApiError('');
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.data);
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card slide-up">
        <div className="auth-logo">🎟 EventHub</div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to discover and register for events</p>

        {apiError && <div className="auth-err">{apiError}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="fg">
            <label className="flabel" htmlFor="email"><Mail size={13} style={{display:'inline',marginRight:5}}/>Email</label>
            <input id="email" type="email" className="finput" placeholder="you@example.com"
              value={form.email} onChange={e => set('email', e.target.value)} />
            {errors.email && <span className="ferr">{errors.email}</span>}
          </div>

          <div className="fg">
            <label className="flabel" htmlFor="pw"><Lock size={13} style={{display:'inline',marginRight:5}}/>Password</label>
            <div style={{ position: 'relative' }}>
              <input id="pw" type={showPw ? 'text' : 'password'} className="finput" placeholder="••••••••"
                value={form.password} onChange={e => set('password', e.target.value)}
                style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPw(s => !s)}
                style={{ position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'var(--text3)',cursor:'pointer',display:'flex' }}>
                {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
            {errors.password && <span className="ferr">{errors.password}</span>}
          </div>

          <div className="alert alert-info" style={{ fontSize: '.78rem' }}>
            <div>
              <strong>Demo Credentials</strong><br />
              👑 Admin: admin@events.com / admin123<br />
              👤 User: user@events.com / user123
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="auth-foot">
          Don't have an account? <Link to="/register">Create one free</Link>
        </div>
      </div>
    </div>
  );
}
