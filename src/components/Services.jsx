import { useState } from 'react';
import { formatCOP, services } from '../commerceData.js';

export default function Services() {
  const [selected, setSelected] = useState(null);
  const [requested, setRequested] = useState(false);

  function requestService(service) {
    setSelected(service);
    setRequested(false);
  }

  return (
    <section className="commerce-page">
      <header className="commerce-heading"><div><p className="section-kicker">Velocity Care</p><h1>Servicios especializados</h1></div><span className="header-counter">{services.length} servicios</span></header>
      <div className="services-grid">
        {services.map((service) => <article className="service-card" key={service.id}><img src={service.image} alt={service.name} /><div><p className="commerce-category">{service.category}</p><h2>{service.name}</h2><p>{service.description}</p><strong>{formatCOP(service.price)}</strong><button type="button" className="commerce-primary" onClick={() => requestService(service)}>Consultar servicio</button></div></article>)}
      </div>
      {selected && <div className="commerce-modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}><article className="service-detail" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" type="button" onClick={() => setSelected(null)} aria-label="Cerrar">×</button><p className="commerce-category">{selected.category}</p><h2>{selected.name}</h2><p>{selected.description}</p><h3>Incluye</h3><ul>{selected.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><h3>Condiciones</h3><p>{selected.conditions}</p><strong>{formatCOP(selected.price)}</strong>{requested ? <p className="service-requested">Solicitud registrada. Nuestro equipo te contactará para confirmar la cita.</p> : <button type="button" className="commerce-primary" onClick={() => setRequested(true)}>Solicitar contratación</button>}</article></div>}
    </section>
  );
}
