import { useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function RecoverPassword({ onBack }) {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function submit(event) {
    event.preventDefault();
    setTouched(true);
    if (!validEmail) return;
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/usuarios/recuperar-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json();
      setMessage({ type: response.ok ? 'success' : 'error', text: result.detail || result.message || 'Solicitud enviada.' });
    } catch {
      setMessage({ type: 'error', text: 'No se pudo contactar con el servidor.' });
    } finally { setLoading(false); }
  }

  return (
    <section className="admin-login recover-page">
      <div className="admin-login-card recover-card">
        <button type="button" className="recover-back-icon" onClick={onBack} aria-label="Volver al inicio de sesión">←</button>
        <div className="admin-login-heading">
          <span className="admin-login-icon logo-mark" aria-hidden="true">V</span>
          <div>
            <p className="section-kicker">Recuperación de cuenta</p>
            <h2>¿Olvidaste tu contraseña?</h2>
          </div>
        </div>
        <p className="recover-description">
          Ingresa el correo asociado a tu cuenta. Te enviaremos un enlace seguro para restablecerla.
        </p>
        <form className="registration-form" onSubmit={submit} noValidate>
          <label className="form-field" htmlFor="recover-email">
            Correo electrónico
            <input
              id="recover-email"
              type="email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setTouched(true); setMessage(null); }}
              onBlur={() => setTouched(true)}
              maxLength="254"
              placeholder="nombre@correo.com"
              aria-invalid={touched && !validEmail}
              required
            />
            <span className="field-feedback">
              {touched && (!email
                ? 'El correo electrónico es obligatorio.'
                : !validEmail
                  ? 'Escribe un correo electrónico válido.'
                  : 'Correo listo para continuar.')}
            </span>
          </label>
          <button className="registration-submit" type="submit" disabled={loading || (touched && !validEmail)}>
            {loading ? 'Enviando…' : 'Enviar enlace de recuperación'}
          </button>
        </form>
        {message && <p className={`form-message ${message.type}`}>{message.text}</p>}
        <button type="button" className="recover-back-button" onClick={onBack}>← Volver al inicio de sesión</button>
      </div>
    </section>
  );
}
