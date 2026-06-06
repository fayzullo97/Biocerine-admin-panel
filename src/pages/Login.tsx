import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { setError('Barcha maydonlarni to\'ldiring'); return; }
    setLoading(true);
    setError('');
    setTimeout(() => {
      const result = login(username, password);
      setLoading(false);
      if (result === 'wrong') { setError('Login yoki parol noto\'g\'ri'); return; }
      if (result === 'first_login') { navigate('/set-password'); return; }
      const role = username.trim().toLowerCase() === 'superadmin' ? 'super_admin' : 'store_owner';
      navigate(role === 'super_admin' ? '/super-admin' : '/store');
    }, 350);
  }

  return (
    <div className="login-page">
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div className="login-card">
          <div className="login-logo">
            <div className="login-logo-icon">✦</div>
            <div className="login-logo-name">Biocerine</div>
            <div className="login-logo-sub">Admin Panel</div>
          </div>

          <h2 className="login-title">Kirish</h2>
          <p className="login-sub">Hisobingizga kirish uchun ma'lumotlaringizni kiriting</p>

          {error && <div className="login-error">⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Login</label>
              <input
                className="form-input"
                type="text"
                placeholder="superadmin yoki do'kon logini"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
              />
            </div>

            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label">Parol</label>
              <input
                className="form-input"
                type={showPwd ? 'text' : 'password'}
                placeholder="Parolingizni kiriting"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{
                  position: 'absolute', right: 10, top: 33,
                  background: 'none', border: 'none',
                  color: 'var(--text-4)', fontSize: 14, padding: 4,
                  cursor: 'pointer', lineHeight: 1,
                }}
              >
                {showPwd ? '🙈' : '👁️'}
              </button>
            </div>

            <button
              className="btn btn-primary btn-lg btn-full"
              type="submit"
              disabled={loading}
              style={{ marginTop: 4 }}
            >
              {loading ? 'Kirish...' : 'Kirish →'}
            </button>
          </form>

          <div style={{ marginTop: 24, padding: '14px 16px', background: 'var(--border-light)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>Demo kirish ma'lumotlari</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {[
                ['Super Admin', 'superadmin', 'Admin@123'],
                ['Do\'kon (yangi)', 'biocerine', 'Bio@2024'],
                ['Do\'kon 2', 'pure_store', 'PureBeauty@1'],
              ].map(([role, user, pass]) => (
                <div key={user} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12.5 }}>
                  <span style={{ color: 'var(--text-3)', width: 90, flexShrink: 0 }}>{role}</span>
                  <span className="code-chip" style={{ fontSize: 11.5 }}>{user}</span>
                  <span style={{ color: 'var(--text-4)' }}>/</span>
                  <span className="code-chip" style={{ fontSize: 11.5 }}>{pass}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
