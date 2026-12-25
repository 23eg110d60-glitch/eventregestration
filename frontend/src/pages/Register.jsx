import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name || form.name.length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true); setApiError('');
    try {
      const res = await api.post('/auth/register', {
        name: form.name, email: form.email, password: form.password
      });
      login(res.data.data);
      navigate('/events', { replace: true });
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card slide-up">
        <div className="auth-logo">🎟 EventHub</div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Join thousands discovering amazing events</p>

        {apiError && <div className="auth-err">{apiError}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="fg">
            <label className="flabel" htmlFor="name"><User size={13} style={{display:'inline',marginRight:5}}/>Full Name</label>
            <input id="name" type="text" className="finput" placeholder="John Doe"
              value={form.name} onChange={e => set('name', e.target.value)} />
            {errors.name && <span className="ferr">{errors.name}</span>}
          </div>

          <div className="fg">
            <label className="flabel" htmlFor="email"><Mail size={13} style={{display:'inline',marginRight:5}}/>Email</label>
            <input id="email" type="email" className="finput" placeholder="you@example.com"
              value={form.email} onChange={e => set('email', e.target.value)} />
            {errors.email && <span className="ferr">{errors.email}</span>}
          </div>

          <div className="fg">
            <label className="flabel" htmlFor="pw"><Lock size={13} style={{display:'inline',marginRight:5}}/>Password</label>
            <div style={{ position: 'relative' }}>
              <input id="pw" type={showPw ? 'text' : 'password'} className="finput"
                placeholder="Min 6 characters" value={form.password}
                onChange={e => set('password', e.target.value)} style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPw(s => !s)}
                style={{ position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'var(--text3)',cursor:'pointer',display:'flex' }}>
                {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
            {errors.password && <span className="ferr">{errors.password}</span>}
          </div>

          <div className="fg">
            <label className="flabel" htmlFor="confirm"><Lock size={13} style={{display:'inline',marginRight:5}}/>Confirm Password</label>
            <input id="confirm" type="password" className="finput" placeholder="Re-enter password"
              value={form.confirm} onChange={e => set('confirm', e.target.value)} />
            {errors.confirm && <span className="ferr">{errors.confirm}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="auth-foot">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  );
}
