import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function PasswordConfirmation() {
  const [status, setStatus] = useState('loading');
  const [successMessage, setSuccessMessage] = useState('Tus cambios se confirmaron correctamente.');

  useEffect(() => {
    const query = window.location.hash.split('?')[1] || '';
    const token = new URLSearchParams(query).get('token');

    if (!token) {
      setStatus('invalid');
      return;
    }

    fetch(`${apiUrl}/usuarios/cuenta/confirmar-cambio-contrasena`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'No se pudo confirmar el cambio.');
        setStatus('success');
        setSuccessMessage(result.message || 'Tus cambios se confirmaron correctamente.');
      })
      .catch((error) => {
        setStatus(error.message);
      });
  }, []);

  return (
    <section className="password-confirmation" aria-live="polite">
      <div className="password-confirmation-card">
        {status === 'loading' && (
          <>
            <span className="password-confirmation-icon">V</span>
            <p className="section-kicker">Verificando enlace</p>
            <h1>Confirmando cambio</h1>
          </>
        )}
        {status === 'success' && (
          <>
            <span className="password-confirmation-icon success">✓</span>
            <p className="section-kicker">Cambio confirmado</p>
            <h1>Cambios confirmados</h1>
            <p>{successMessage}</p>
            <a href="#admin-login" className="password-confirmation-button">Iniciar sesión</a>
          </>
        )}
        {status !== 'loading' && status !== 'success' && (
          <>
            <span className="password-confirmation-icon error">!</span>
            <p className="section-kicker">Enlace no válido</p>
            <h1>No se pudo confirmar</h1>
            <p>{status === 'invalid' ? 'El enlace no contiene un token válido.' : status}</p>
            <a href="#usuario-panel" className="password-confirmation-button">Volver a mi cuenta</a>
          </>
        )}
      </div>
    </section>
  );
}
