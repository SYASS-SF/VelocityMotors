import { useState } from 'react';
import ferrari from '../assets/images/ferrari.jpg';

export function WhoWeAre() {
  return (
    <section className="about-page">
      <div className="about-hero">
        <div className="about-hero-media">
          <img src={ferrari} alt="Vehículo deportivo de Velocity Motors" />
          <div className="about-hero-badge"><strong>VM</strong><span>Desde Medellín</span></div>
        </div>
        <div className="about-hero-content">
          <p className="section-kicker">Nuestra esencia</p>
          <h1>¿Quiénes somos?</h1>
          <p>Velocity Motors nace para conectar a los amantes del automóvil con experiencias, vehículos y servicios especializados. Combinamos conocimiento técnico, atención personalizada y una selección premium.</p>
          <div className="about-actions">
            <a className="about-primary" href="#galeria">Explorar vehículos</a>
            <a className="about-secondary" href="#contacto">Contáctanos</a>
          </div>
        </div>
      </div>

      <div className="about-metrics">
        <article className="about-metric"><strong>10+</strong><span>Años de pasión</span></article>
        <article className="about-metric"><strong>24/7</strong><span>Asistencia digital</span></article>
        <article className="about-metric"><strong>100%</strong><span>Enfoque al cliente</span></article>
      </div>

      <div className="about-story-grid">
        <article className="about-story-card"><span className="about-story-index">01</span><h2>Nuestra pasión</h2><p>Cada vehículo representa una combinación entre diseño, rendimiento y emoción de conducir.</p></article>
        <article className="about-story-card"><span className="about-story-index">02</span><h2>Experiencia premium</h2><p>Ofrecemos atención cercana, asesoría especializada y opciones seleccionadas para cada cliente.</p></article>
        <article className="about-story-card"><span className="about-story-index">03</span><h2>Nuestro compromiso</h2><p>Protegemos la confianza de nuestra comunidad con servicio transparente, seguro y tecnológico.</p></article>
      </div>
    </section>
  );
}

export function Contact() {
  const [sent,setSent] = useState(false);
  return <section className="commerce-page"><header className="commerce-heading"><div><p className="section-kicker">Estamos cerca</p><h1>Contacto</h1></div></header><div className="contact-grid"><form className="checkout-form" onSubmit={(event)=>{event.preventDefault();setSent(true);}}><h2>Envíanos un mensaje</h2><div className="checkout-fields"><label>Nombre<input required/></label><label>Correo electrónico<input type="email" required/></label><label>Teléfono<input type="tel" required/></label><label>Asunto<input required/></label></div><label className="form-field">Mensaje<textarea className="contact-textarea" required/></label><button className="registration-submit" type="submit">Enviar mensaje</button>{sent&&<p className="form-message success">Mensaje enviado. Nuestro equipo te responderá pronto.</p>}</form><aside className="contact-info"><p className="section-kicker">Ubicación</p><h2>Bello, Medellín</h2><p>+57 300 000 0000<br/>contacto@velocitymotors.com</p><iframe title="Mapa Velocity Motors" src="https://www.openstreetmap.org/export/embed.html?bbox=-75.5800%2C6.3050%2C-75.5200%2C6.3550&amp;layer=mapnik&amp;marker=6.3320%2C-75.5580" loading="lazy"/></aside></div></section>;
}
