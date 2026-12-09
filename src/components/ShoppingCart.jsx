import { formatCOP } from '../commerceData.js';

export default function ShoppingCart({ cart, onChangeQuantity, onRemove }) {
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 3000000 ? 0 : 85000;
  const total = subtotal + shipping;

  return (
    <section className="commerce-page cart-page">
      <header className="commerce-heading"><div><p className="section-kicker">Tu selección</p><h1>Carrito de compras</h1></div><a className="commerce-secondary" href="#productos">Seguir navegando</a></header>
      {cart.length === 0 ? <div className="cart-empty"><span>0</span><h2>Tu carrito está vacío</h2><p>Explora nuestro catálogo y agrega productos.</p><a className="commerce-primary" href="#productos">Ver productos</a></div> : <div className="cart-layout"><div className="cart-items">{cart.map((item) => <article className="cart-item" key={item.id}><img src={item.image} alt={item.name} /><div className="cart-item-info"><p>{item.category}</p><h2>{item.name}</h2><strong>{formatCOP(item.price)}</strong></div><div className="cart-controls"><div className="quantity-row"><button type="button" onClick={() => onChangeQuantity(item.id, item.quantity - 1)}>−</button><b>{item.quantity}</b><button type="button" onClick={() => onChangeQuantity(item.id, item.quantity + 1)}>+</button></div><button className="remove-button" type="button" onClick={() => onRemove(item.id)}>Eliminar</button></div><strong className="cart-line-total">{formatCOP(item.price * item.quantity)}</strong></article>)}</div><aside className="cart-summary"><p className="section-kicker">Resumen</p><h2>Tu pedido</h2><dl><div><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div><div><dt>Envio</dt><dd>{shipping === 0 ? 'Gratis' : formatCOP(shipping)}</dd></div><div className="cart-total"><dt>Total</dt><dd>{formatCOP(total)}</dd></div></dl><p className="availability"><i /> Productos disponibles</p><a className="commerce-primary checkout-button" href="#checkout">Finalizar compra</a></aside></div>}
    </section>
  );
}
