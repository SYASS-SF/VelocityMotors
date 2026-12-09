import { useMemo, useState } from 'react';
import { formatCOP, products } from '../commerceData.js';

export default function Products({ onAddToCart, cartCount }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const categories = ['Todas', ...new Set(products.map((product) => product.category))];
  const filtered = useMemo(() => products.filter((product) => {
    const matchesText = `${product.name} ${product.short}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (category === 'Todas' || product.category === category);
  }), [query, category]);

  function openDetails(product) { setSelected(product); setQuantity(1); }

  return (
    <section className="commerce-page">
      <header className="commerce-heading">
        <div><p className="section-kicker">Tienda Velocity</p><h1>Catálogo de productos</h1></div>
        <a className="cart-link" href="#carrito">Carrito <b>{cartCount}</b></a>
      </header>

      <div className="commerce-toolbar">
        <label className="commerce-search"><span>Buscar</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nombre o característica" /></label>
        <label className="commerce-filter"><span>Categoría</span><select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>

      <div className="commerce-grid">
        {filtered.map((product) => (
          <article className="commerce-card" key={product.id}>
            <div className="commerce-card-image"><img src={product.image} alt={product.name} /><span className={product.available ? 'stock-badge' : 'stock-badge unavailable'}>{product.available ? `${product.stock} disponibles` : 'Agotado'}</span></div>
            <div className="commerce-card-content">
              <p className="commerce-category">{product.category}</p><h2>{product.name}</h2><p>{product.short}</p>
              <strong className="commerce-price">{formatCOP(product.price)}</strong>
              <div className="commerce-actions"><button type="button" className="commerce-secondary" onClick={() => openDetails(product)}>Ver detalle</button><button type="button" className="commerce-primary" disabled={!product.available} onClick={() => onAddToCart(product, 1)}>Agregar</button></div>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <p className="commerce-empty">No encontramos productos con esos filtros.</p>}

      {selected && <div className="commerce-modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}>
        <article className="product-detail" role="dialog" aria-modal="true" aria-label={`Detalle de ${selected.name}`} onMouseDown={(e) => e.stopPropagation()}>
          <button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Cerrar">×</button>
          <img src={selected.image} alt={selected.name} />
          <div className="product-detail-info"><p className="commerce-category">{selected.category}</p><h2>{selected.name}</h2><p>{selected.description}</p><strong>{formatCOP(selected.price)}</strong>
            <ul>{selected.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <p className="availability"><i /> {selected.available ? `${selected.stock} unidades disponibles` : 'Actualmente agotado'}</p>
            <div className="quantity-row"><span>Cantidad</span><div><button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><b>{quantity}</b><button type="button" onClick={() => setQuantity((value) => Math.min(selected.stock, value + 1))}>+</button></div></div>
            <button type="button" className="commerce-primary detail-add" disabled={!selected.available} onClick={() => { onAddToCart(selected, quantity); setSelected(null); }}>Agregar al carrito</button>
          </div>
        </article>
      </div>}
    </section>
  );
}
