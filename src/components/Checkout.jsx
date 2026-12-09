import { useState } from 'react';
import { formatCOP } from '../commerceData.js';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export default function Checkout({ cart, token, currentUser }) {
  const [form, setForm] = useState({ name: currentUser?.nombre || '', email: currentUser?.email || '', phone: '', address: '', city: '', department: '' });
  const [status, setStatus] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' });
  const [paymentMethod, setPaymentMethod] = useState('visa');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 3000000 ? 0 : 85000;
  const total = subtotal + shipping;

  function updateField(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.address || !form.city || !form.department) {
      setStatus({ type: 'error', text: 'Completa todos los datos de entrega.' });
      return;
    }

    setPaymentLoading(true);
    setStatus(null);
    try {
      const response = await fetch(`${apiUrl}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          nombre: form.name,
          email: form.email,
          telefono: form.phone,
          direccion: form.address,
          ciudad: form.city,
          departamento: form.department,
          items: cart.map((item) => ({ producto_id: null, servicio_id: null, nombre: item.name, precio: item.price, cantidad: item.quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'No se pudo crear el pedido.');

      setStatus({ type: 'success', text: `Pedido ${result.numero} creado correctamente.` });
      setPaymentReference(result.referencia || '');
      if (result.sandbox_configured && result.checkout_url) {
        window.location.assign(result.checkout_url);
      } else {
        setPaymentStatus(null);
        setPaymentOpen(true);
      }
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
      setPaymentStatus({ type: 'pending', text: 'El pedido no pudo enviarse al servidor. Puedes probar la pasarela Sandbox localmente.' });
      setPaymentOpen(true);
    } finally {
      setPaymentLoading(false);
    }
  }

  async function processSandboxPayment(event) {
    event.preventDefault();
    setPaymentLoading(true);

    window.setTimeout(async () => {
      if (paymentMethod === 'pse' || paymentMethod === 'nequi') {
        if (!paymentDetails.trim()) {
          await updatePaymentState('Pendiente');
          setPaymentStatus({ type: 'pending', text: 'Ingresa el dato solicitado para continuar con la prueba.' });
        } else {
          await updatePaymentState('Aprobada');
          setPaymentStatus({ type: 'approved', text: `Pago aprobado mediante ${paymentMethod === 'pse' ? 'PSE Bancolombia' : 'Nequi'}.` });
        }
        setPaymentLoading(false);
        return;
      }

      const digits = card.number.replace(/\s/g, '');
      if (digits === '4000000000000002') {
        await updatePaymentState('Rechazada');
        setPaymentStatus({ type: 'rejected', text: 'Pago rechazado. Verifica los datos de la tarjeta.' });
      } else if (digits.length >= 15 && card.expiry && card.cvc.length >= 3) {
        await updatePaymentState('Aprobada');
        setPaymentStatus({ type: 'approved', text: 'Pago aprobado. Tu pedido quedó confirmado.' });
      } else {
        await updatePaymentState('Pendiente');
        setPaymentStatus({ type: 'pending', text: 'Pago pendiente. Completa los datos de prueba.' });
      }
      setPaymentLoading(false);
    }, 900);
  }

  async function updatePaymentState(estado) {
    if (!paymentReference) return;
    try {
      await fetch(`${apiUrl}/pagos/${encodeURIComponent(paymentReference)}/estado?estado=${encodeURIComponent(estado)}`, {
        method: 'POST',
      });
    } catch {
      // The visual result remains available even if the status request fails.
    }
  }

  return (
    <section className="commerce-page checkout-page">
      <header className="commerce-heading"><div><p className="section-kicker">Pago seguro</p><h1>Finalizar compra</h1></div></header>
      {cart.length === 0 ? (
        <div className="cart-empty"><h2>No hay productos en el pedido</h2><a className="commerce-primary" href="#productos">Volver al catálogo</a></div>
      ) : (
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit} noValidate>
            <h2>Información del cliente</h2>
            <div className="checkout-fields">
              <label>Nombre completo<input name="name" value={form.name} onChange={updateField} required /></label>
              <label>Correo electrónico<input name="email" type="email" value={form.email} onChange={updateField} required /></label>
              <label>Número de contacto<input name="phone" value={form.phone} onChange={updateField} required /></label>
              <label>Dirección de entrega<input name="address" value={form.address} onChange={updateField} required /></label>
              <label>Ciudad<input name="city" value={form.city} onChange={updateField} required /></label>
              <label>Departamento<input name="department" value={form.department} onChange={updateField} required /></label>
            </div>
            <h2>Método de pago</h2>
            <div className="payment-option"><b>Wompi Sandbox</b><span>Tarjeta, PSE y métodos de prueba disponibles.</span></div>
            {status && <p className={`checkout-message ${status.type}`}>{status.text}</p>}
            <button type="submit" className="commerce-primary checkout-pay" disabled={paymentLoading}>{paymentLoading ? 'Preparando pago…' : 'Continuar al pago'}</button>
          </form>

          <aside className="checkout-summary">
            <p className="section-kicker">Resumen del pedido</p>
            {cart.map((item) => <div className="checkout-item" key={item.id}><img src={item.image} alt="" /><div><b>{item.name}</b><span>{item.quantity} × {formatCOP(item.price)}</span></div></div>)}
            <dl>
              <div><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div>
              <div><dt>Costos adicionales</dt><dd>{shipping === 0 ? 'Gratis' : formatCOP(shipping)}</dd></div>
              <div className="cart-total"><dt>Total</dt><dd>{formatCOP(total)}</dd></div>
            </dl>
            {!token && <p className="checkout-note">Puedes comprar como invitado. Inicia sesión para consultar el historial.</p>}
          </aside>
        </div>
      )}

      {paymentOpen && <div className="commerce-modal-backdrop" role="presentation" onMouseDown={() => setPaymentOpen(false)}>
        <article className="wompi-modal" role="dialog" aria-modal="true" aria-label="Pasarela Wompi" onMouseDown={(event) => event.stopPropagation()}>
          <button type="button" className="modal-close" onClick={() => setPaymentOpen(false)} aria-label="Cerrar">×</button>
          <div className="wompi-brand"><b>W</b><div><span>Pasarela segura</span><strong>Wompi Sandbox</strong></div></div>
          <p className="wompi-total">Total a pagar <strong>{formatCOP(total)}</strong></p>
          <form onSubmit={processSandboxPayment}>
            <div className="payment-methods">
              <label className={`payment-method ${paymentMethod === 'visa' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="visa" checked={paymentMethod === 'visa'} onChange={(e) => setPaymentMethod(e.target.value)} />
                <span>Visa</span>
              </label>
              <label className={`payment-method ${paymentMethod === 'mastercard' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="mastercard" checked={paymentMethod === 'mastercard'} onChange={(e) => setPaymentMethod(e.target.value)} />
                <span>Mastercard</span>
              </label>
              <label className={`payment-method ${paymentMethod === 'amex' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="amex" checked={paymentMethod === 'amex'} onChange={(e) => setPaymentMethod(e.target.value)} />
                <span>American Express</span>
              </label>
              <label className={`payment-method ${paymentMethod === 'pse' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="pse" checked={paymentMethod === 'pse'} onChange={(e) => setPaymentMethod(e.target.value)} />
                <span>Bancolombia PSE</span>
              </label>
              <label className={`payment-method ${paymentMethod === 'nequi' ? 'selected' : ''}`}>
                <input type="radio" name="paymentMethod" value="nequi" checked={paymentMethod === 'nequi'} onChange={(e) => setPaymentMethod(e.target.value)} />
                <span>Nequi</span>
              </label>
            </div>
            {(paymentMethod === 'visa' || paymentMethod === 'mastercard' || paymentMethod === 'amex') ? (
              <>
                <label>Número de tarjeta<input inputMode="numeric" value={card.number} onChange={(event) => setCard((current) => ({ ...current, number: event.target.value }))} placeholder="4242 4242 4242 4242" maxLength="19" required /></label>
                <div><label>Vencimiento<input value={card.expiry} onChange={(event) => setCard((current) => ({ ...current, expiry: event.target.value }))} placeholder="MM/AA" maxLength="5" required /></label><label>CVC<input inputMode="numeric" value={card.cvc} onChange={(event) => setCard((current) => ({ ...current, cvc: event.target.value }))} placeholder="123" maxLength="4" required /></label></div>
              </>
            ) : paymentMethod === 'pse' ? (
              <label>Documento o usuario PSE<input value={paymentDetails} onChange={(event) => setPaymentDetails(event.target.value)} placeholder="Ingresa tu documento" required /></label>
            ) : (
              <label>Número de Nequi<input inputMode="tel" value={paymentDetails} onChange={(event) => setPaymentDetails(event.target.value)} placeholder="300 000 0000" maxLength="15" required /></label>
            )}
            <button type="submit" className="commerce-primary" disabled={paymentLoading}>{paymentLoading ? 'Procesando…' : 'Pagar ahora'}</button>
          </form>
          {paymentStatus && <p className={`wompi-status ${paymentStatus.type}`}>{paymentStatus.text}</p>}
          <small>Prueba aprobada: 4242 4242 4242 4242 · Rechazada: 4000 0000 0000 0002</small>
        </article>
      </div>}
    </section>
  );
}
