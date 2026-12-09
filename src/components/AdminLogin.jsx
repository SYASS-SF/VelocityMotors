import { useState } from 'react';
import RegisterModal from './RegisterModal.jsx';
import RecoverPassword from './RecoverPassword.jsx';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function readResponse(response) {
  const result = await response.json();
  if (!response.ok) throw new Error(typeof result.detail === 'string' ? result.detail : 'No se pudo iniciar sesión.');
  return result;
}

export default function AdminLogin({ onLogin }) {
  const [credentials, setCredentials] = useState({ username:'', password:'', remember:false });
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [recoverOpen, setRecoverOpen] = useState(false);

  const identityValid = credentials.username.includes('@') ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.username.trim()) : credentials.username.trim().length >= 3;
  const passwordValid = credentials.password.length >= 8;

  function change(event) {
    const { name, value, checked, type } = event.target;
    setCredentials((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setMessage(null);
  }

  async function handleLogin(event) {
    event.preventDefault();
    setTouched({ username:true, password:true });
    if (!identityValid || !passwordValid) return;
    setIsLoading(true);
    try {
      const identity = credentials.username.trim();
      const adminResponse = await fetch(`${apiUrl}/admin/login`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ username:identity, password:credentials.password }) });
      if (adminResponse.ok) { onLogin((await readResponse(adminResponse)).access_token, 'admin', null); return; }
      const userResponse = await fetch(`${apiUrl}/usuarios/login`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ email:identity, password:credentials.password }) });
      const userResult = await readResponse(userResponse);
      onLogin(userResult.access_token, 'user', userResult.user);
    } catch {
      setMessage({ type:'error', text:'Usuario o correo y contraseña incorrectos.' });
    } finally { setIsLoading(false); }
  }

  if (recoverOpen) return <RecoverPassword onBack={() => setRecoverOpen(false)} />;

  return (
    <section className="admin-login" id="admin-login" aria-labelledby="admin-login-title">
      <div className="admin-login-card">
        <div className="admin-login-heading">
          <span className="admin-login-icon logo-mark" aria-hidden="true">V</span>
          <div>
            <p className="section-kicker">Acceso Velocity</p>
            <h2 id="admin-login-title">Iniciar sesión</h2>
          </div>
        </div>
        <form className="registration-form" onSubmit={handleLogin} noValidate>
          <label className="form-field" htmlFor="admin-username">
            Usuario o correo
            <input
              id="admin-username"
              name="username"
              autoComplete="username"
              placeholder="Usuario o correo"
              value={credentials.username}
              onChange={change}
              onBlur={() => setTouched((current) => ({ ...current, username:true }))}
              aria-invalid={Boolean(touched.username && !identityValid)}
              maxLength="254"
              required
            />
            <span className="field-feedback">
              {touched.username && (!credentials.username ? 'Este campo es obligatorio.' : !identityValid ? 'Escribe un usuario o correo válido.' : '')}
            </span>
          </label>
          <label className="form-field" htmlFor="admin-password">
            Contraseña
            <input
              id="admin-password"
              name="password"
              type="password"
              placeholder="Contraseña"
              autoComplete="current-password"
              value={credentials.password}
              onChange={change}
              onBlur={() => setTouched((current) => ({ ...current, password:true }))}
              aria-invalid={Boolean(touched.password && !passwordValid)}
              maxLength="72"
              required
            />
            <span className="field-feedback">
              {touched.password && (!credentials.password ? 'La contraseña es obligatoria.' : !passwordValid ? 'Usa al menos 8 caracteres.' : '')}
            </span>
          </label>
          <label className="login-options">
            <span>
              <input name="remember" type="checkbox" checked={credentials.remember} onChange={change}/> Recordarme
            </span>
            <button type="button" onClick={() => setRecoverOpen(true)}>
              ¿Olvidaste tu contraseña?
            </button>
          </label>
          <button className="registration-submit" type="submit" disabled={isLoading || !identityValid || !passwordValid}>
            {isLoading?'Ingresando…':'Iniciar sesión'}
          </button>
        </form>
        {message && (
          <p className={`form-message ${message.type}`} role="status">
            {message.text}
          </p>
        )}
        <div className="login-create">
          <span>¿No tienes cuenta?</span>
          <button type="button" onClick={() => setRegisterOpen(true)}>
            Crear una cuenta
          </button>
        </div>
        <RegisterModal
          open={registerOpen}
          onClose={() => setRegisterOpen(false)}
          onRegistered={() => {
            setRegisterOpen(false);
            setMessage({type:'success',text:'Cuenta creada. Ya puedes iniciar sesión.'});
          }}
        />
      </div>
    </section>
  );
}
