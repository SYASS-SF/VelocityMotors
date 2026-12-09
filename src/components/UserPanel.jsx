import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function getInitials(name) {
  return name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';
}

export default function UserPanel({ user, token, onLogout, onUpdate }) {
  const [form, setForm] = useState({
    nombre: user?.nombre || '',
    email: user?.email || '',
    password: '',
    confirmPassword: '',
  });
  const [message, setMessage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [preferences, setPreferences] = useState({
    notifications: true,
    events: true,
    newsletter: false,
  });

  const nameError = form.nombre.trim().length < 10
    ? 'El nombre debe tener al menos 10 caracteres.'
    : form.nombre.trim().length > 25
      ? 'El nombre no puede superar 25 caracteres.'
      : '';
  const emailError = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ? 'Escribe un correo electrónico válido.'
    : '';
  const passwordError = form.password && form.password.length < 8
    ? 'La contraseña debe tener al menos 8 caracteres.'
    : form.password && new TextEncoder().encode(form.password).length > 72
      ? 'La contraseña no puede superar 72 bytes.'
      : '';
  const confirmError = form.password && form.confirmPassword !== form.password
    ? 'Las contraseñas deben coincidir.'
    : '';
  const isInvalid = Boolean(nameError || emailError || passwordError || confirmError);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isInvalid) return;

    setIsSaving(true);
    setMessage(null);

    try {
      if (form.password || form.email.trim().toLowerCase() !== (user?.email || '').toLowerCase()) {
        const response = await fetch(`${apiUrl}/usuarios/cuenta/solicitar-cambio-contrasena`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nombre: form.nombre.trim(),
            email: form.email.trim(),
            ...(form.password ? { password: form.password } : {}),
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.detail || 'No se pudo enviar la confirmación.');

        setForm((current) => ({ ...current, password: '', confirmPassword: '' }));
        setMessage({
          type: 'success',
          text: form.email.trim().toLowerCase() !== (user?.email || '').toLowerCase()
            ? 'Por favor revisa tu correo. Enviamos un enlace para confirmar el cambio de correo.'
            : 'Por favor revisa tu correo. Enviamos un enlace para confirmar el cambio de contraseña.',
        });
        return;
      }

      const response = await fetch(`${apiUrl}/usuarios/cuenta/perfil`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          ...(form.password ? { password: form.password } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'No se pudo actualizar el perfil.');

      setForm((current) => ({ ...current, password: '', confirmPassword: '' }));
      setMessage({ type: 'success', text: 'Tus datos se actualizaron correctamente.' });
      onUpdate?.(result);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsSaving(false);
    }
  }

  function togglePreference(name) {
    setPreferences((current) => ({ ...current, [name]: !current[name] }));
  }

  useEffect(() => {
    if (!token) return;
    fetch(`${apiUrl}/pedidos`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setOrders)
      .catch(() => setOrders([]));
  }, [token]);

  return (
    <section className="user-panel" id="mi-cuenta" aria-labelledby="user-panel-title">
      <header className="user-panel-heading">
        <div>
          <p className="section-kicker">Cuenta personal</p>
          <h1 id="user-panel-title">Mi cuenta</h1>
        </div>
        <button className="admin-secondary-button" type="button" onClick={onLogout}>Cerrar sesión</button>
      </header>

      <div className="user-summary">
        <div className="user-summary-profile">
          <span className="user-profile-avatar">{getInitials(form.nombre)}</span>
          <div>
            <strong>{form.nombre || 'Usuario registrado'}</strong>
            <span>{form.email || 'Sin correo registrado'}</span>
          </div>
        </div>
        <div className="user-status">
          <span>Estado de cuenta</span>
          <strong><i /> Activa</strong>
        </div>
      </div>

      <div className="user-panel-grid">
        <form className="user-settings-card" onSubmit={handleSubmit} noValidate>
          <div className="user-card-heading">
            <div>
              <p className="section-kicker">Datos personales</p>
              <h2>Editar perfil</h2>
            </div>
            <span>Perfil público</span>
          </div>

          <div className="user-form-grid">
            <label className="user-form-field">
              <span>Nombre de usuario</span>
              <input name="nombre" value={form.nombre} maxLength="25" onChange={updateField} />
              <span className="user-field-feedback">
                <small>{form.nombre.length}/25</small>
                {nameError && <b>{nameError}</b>}
              </span>
            </label>

            <label className="user-form-field">
              <span>Correo electrónico</span>
              <input name="email" type="email" maxLength="254" value={form.email} onChange={updateField} />
              <span className="user-field-feedback">
                {emailError && <b>{emailError}</b>}
              </span>
            </label>

            <label className="user-form-field">
              <span>Nueva contraseña</span>
              <input name="password" type="password" maxLength="72" value={form.password} onChange={updateField} placeholder="Dejar vacío para no cambiar" />
              <span className="user-field-feedback">{passwordError && <b>{passwordError}</b>}</span>
            </label>

            <label className="user-form-field">
              <span>Confirmar contraseña</span>
              <input name="confirmPassword" type="password" maxLength="72" value={form.confirmPassword} onChange={updateField} />
              <span className="user-field-feedback">{confirmError && <b>{confirmError}</b>}</span>
            </label>
          </div>

          {message && <p className={`user-form-message ${message.type}`}>{message.text}</p>}

          <button className="user-save-button" type="submit" disabled={isSaving || isInvalid}>
            {isSaving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>

        <aside className="user-side-column">
          <section className="user-side-card">
            <p className="section-kicker">Preferencias</p>
            <h2>Notificaciones</h2>
            <label className="preference-row">
              <span><strong>Eventos</strong><small>Próximos encuentros</small></span>
              <input type="checkbox" checked={preferences.events} onChange={() => togglePreference('events')} />
            </label>
            <label className="preference-row">
              <span><strong>Alertas</strong><small>Novedades de cuenta</small></span>
              <input type="checkbox" checked={preferences.notifications} onChange={() => togglePreference('notifications')} />
            </label>
            <label className="preference-row">
              <span><strong>Noticias</strong><small>Actualizaciones mensuales</small></span>
              <input type="checkbox" checked={preferences.newsletter} onChange={() => togglePreference('newsletter')} />
            </label>
          </section>

          <section className="user-side-card user-security-card">
            <p className="section-kicker">Seguridad</p>
            <h2>Protección de cuenta</h2>
            <div className="security-score">
              <span>82%</span>
              <div><i /></div>
            </div>
            <p>Tu cuenta tiene protección activa y una contraseña cifrada.</p>
          </section>

          <section className="user-side-card user-orders-card">
            <p className="section-kicker">Historial</p>
            <h2>Mis pedidos</h2>
            {orders.length === 0 ? (
              <p>Aún no tienes pedidos registrados.</p>
            ) : (
              <div className="order-history">
                {orders.map((order) => (
                  <article className={`account-order-card payment-${order.estado_pago?.toLowerCase() || 'pendiente'} status-${order.estado?.toLowerCase() || 'pendiente'}`} key={order.id}>
                    <header>
                      <div><span className="account-order-icon">PED</span><div><strong>{order.numero}</strong><small>{order.creado_en ? new Date(order.creado_en).toLocaleDateString('es-CO') : 'Fecha no disponible'}</small></div></div>
                      <b>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(order.total)}</b>
                    </header>
                    <div className="account-order-badges">
                      <span className="account-payment-badge">Pago: {order.estado_pago}</span>
                      <span className="account-status-badge">Pedido: {order.estado}</span>
                    </div>
                    <div className="account-order-progress" aria-label={`Estado del pedido: ${order.estado}`}>
                      <span className={['Pagado','Procesando','Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Confirmado</span>
                      <i />
                      <span className={['Procesando','Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Procesando</span>
                      <i />
                      <span className={['Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Enviado</span>
                      <i />
                      <span className={order.estado === 'Entregado' ? 'active' : ''}>Entregado</span>
                    </div>
                    {order.items?.length > 0 && (
                      <div className="account-order-items">
                        {order.items.map((item, index) => (
                          <div key={`${order.id}-${index}`}><span>{item.nombre}</span><small>{item.cantidad} × {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(item.precio)}</small></div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}
