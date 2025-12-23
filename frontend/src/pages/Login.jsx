import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

const roleButtonStyle = (active) => ({
  padding: '0.45rem 1.2rem',
  borderRadius: '999px',
  border: '1px solid',
  borderColor: active ? '#2563eb' : '#d1d5db',
  background: active ? 'linear-gradient(135deg, #2563eb, #4338ca)' : '#fff',
  color: active ? '#fff' : '#1f2937',
  fontWeight: active ? 600 : 500,
  boxShadow: active ? '0 10px 18px -12px rgba(37, 99, 235, 0.8)' : 'none',
  transition: 'all 0.2s ease',
  cursor: 'pointer'
});

const tabButtonStyle = (active) => ({
  flex: 1,
  padding: '0.75rem 0',
  border: 'none',
  borderBottom: active ? '3px solid #2563eb' : '3px solid transparent',
  background: 'none',
  fontWeight: active ? 700 : 500,
  color: active ? '#2563eb' : '#94a3b8',
  letterSpacing: '0.02em',
  transition: 'all 0.2s ease',
  cursor: 'pointer'
});

const Login = ({ initialTab = 'login' }) => {
  const navigate = useNavigate();
  const { login, register, loading } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [formError, setFormError] = useState('');

  const [loginRole, setLoginRole] = useState('customer');
  const [loginCredentials, setLoginCredentials] = useState({ email: '', password: '' });

  const [registerRole, setRegisterRole] = useState('customer');
  const [registerCredentials, setRegisterCredentials] = useState({ email: '', password: '', confirmPassword: '' });

  const destination = (role) => (role === 'admin' ? '/admin/restaurants' : '/restaurants');

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginCredentials((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterCredentials((prev) => ({ ...prev, [name]: value }));
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    try {
      const user = await login(loginCredentials);
      navigate(destination(user.role));
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Login failed');
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!registerCredentials.email || !registerCredentials.password) {
      setFormError('Please provide email and password.');
      return;
    }

    if (registerCredentials.password !== registerCredentials.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    try {
      const user = await register({
        email: registerCredentials.email,
        password: registerCredentials.password,
        role: registerRole
      });
      navigate(destination(user.role));
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Registration failed');
    }
  };

  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4rem 1.5rem',
        background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(37,99,235,0.05))'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1040px',
          display: 'grid',
          gap: '2rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          alignItems: 'stretch'
        }}
      >
        <aside
          style={{
            background: 'linear-gradient(135deg, #1e40af, #2563eb)',
            borderRadius: '24px',
            padding: '2.5rem',
            color: '#fff',
            boxShadow: '0 30px 40px -30px rgba(37, 99, 235, 0.6)',
            display: 'grid',
            gap: '1.8rem'
          }}
        >
          <div>
            <p style={{ textTransform: 'uppercase', letterSpacing: '0.25em', fontSize: '0.75rem', opacity: 0.75 }}>Welcome to</p>
            <h1 style={{ margin: '0.4rem 0 0', fontSize: '2.2rem', lineHeight: 1.2 }}>Food Ordering Portal</h1>
            <p style={{ margin: '0.8rem 0 0', fontSize: '1.05rem', lineHeight: 1.6, opacity: 0.85 }}>
              Coordinate your cravings and kitchen partners with ease. Manage restaurants, menu curation, and personal orders without leaving this dashboard.
            </p>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '1rem', fontSize: '0.95rem' }}>
            <li style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', opacity: 0.9 }}>
              <span style={{ width: '36px', height: '36px', borderRadius: '12px', background: 'rgba(255,255,255,0.15)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>1</span>
              <div>
                <strong>Customers</strong>
                <p style={{ margin: '0.2rem 0 0', opacity: 0.8 }}>Discover restaurants and place lightning-fast orders.</p>
              </div>
            </li>
            <li style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', opacity: 0.9 }}>
              <span style={{ width: '36px', height: '36px', borderRadius: '12px', background: 'rgba(255,255,255,0.15)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>2</span>
              <div>
                <strong>Admins</strong>
                <p style={{ margin: '0.2rem 0 0', opacity: 0.8 }}>Onboard partners, curate menus, and track engagement.</p>
              </div>
            </li>
            <li style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', opacity: 0.9 }}>
              <span style={{ width: '36px', height: '36px', borderRadius: '12px', background: 'rgba(255,255,255,0.15)', display: 'grid', placeItems: 'center', fontWeight: 700 }}>3</span>
              <div>
                <strong>Seamless Gateway</strong>
                <p style={{ margin: '0.2rem 0 0', opacity: 0.8 }}>Load-balanced backends keep every request responsive.</p>
              </div>
            </li>
          </ul>
          <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>
            Tip: Use demo credentials or sign up as a new admin to explore partner features instantly.
          </div>
        </aside>

        <div
          className="card"
          style={{
            borderRadius: '24px',
            boxShadow: '0 18px 30px -24px rgba(148, 163, 184, 0.8)',
            padding: '2.2rem',
            display: 'grid',
            gap: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
          <button
            type="button"
            style={tabButtonStyle(activeTab === 'login')}
            onClick={() => {
              setActiveTab('login');
              setFormError('');
            }}
          >
          Login
          </button>
          <button
            type="button"
            style={tabButtonStyle(activeTab === 'register')}
            onClick={() => {
              setActiveTab('register');
              setFormError('');
            }}
          >
          Sign Up
          </button>
        </div>

        {formError && <p style={{ color: '#dc2626', margin: 0 }}>{formError}</p>}

        {activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'grid', gap: '1.2rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                type="button"
                style={roleButtonStyle(loginRole === 'customer')}
                onClick={() => {
                  setLoginRole('customer');
                  setFormError('');
                }}
              >
                Customer Login
              </button>
              <button
                type="button"
                style={roleButtonStyle(loginRole === 'admin')}
                onClick={() => {
                  setLoginRole('admin');
                  setFormError('');
                }}
              >
                Admin Login
              </button>
            </div>
            <div className="input-group">
              <label htmlFor="login-email">Email</label>
              <input id="login-email" name="email" type="email" required value={loginCredentials.email} onChange={handleLoginChange} />
            </div>
            <div className="input-group">
              <label htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password" required value={loginCredentials.password} onChange={handleLoginChange} />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
              Logged in role: <strong>{loginRole}</strong>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'grid', gap: '1.2rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                type="button"
                style={roleButtonStyle(registerRole === 'customer')}
                onClick={() => {
                  setRegisterRole('customer');
                  setFormError('');
                }}
              >
                Customer Sign Up
              </button>
              <button
                type="button"
                style={roleButtonStyle(registerRole === 'admin')}
                onClick={() => {
                  setRegisterRole('admin');
                  setFormError('');
                }}
              >
                Admin Sign Up
              </button>
            </div>
            <div className="input-group">
              <label htmlFor="register-email">Email</label>
              <input id="register-email" name="email" type="email" required value={registerCredentials.email} onChange={handleRegisterChange} />
            </div>
            <div className="input-group">
              <label htmlFor="register-password">Password</label>
              <input id="register-password" name="password" type="password" required value={registerCredentials.password} onChange={handleRegisterChange} />
            </div>
            <div className="input-group">
              <label htmlFor="register-confirm">Confirm Password</label>
              <input id="register-confirm" name="confirmPassword" type="password" required value={registerCredentials.confirmPassword} onChange={handleRegisterChange} />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Sign up'}
            </button>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
              New account role: <strong>{registerRole}</strong>
            </p>
          </form>
        )}
        </div>
      </div>
    </section>
  );
};

export default Login;
