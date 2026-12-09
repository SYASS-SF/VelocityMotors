export default function Footer() {
  return (
    <> 
    <footer className="site-footer" id="contacto">
      <div className="footer-grid">
        <section className="footer-brand">
          <a className="footer-logo" href="/" aria-label="Velocity Motors, inicio"><span className="logo-mark">V</span><span>VELOCITY <b>MOTORS</b></span></a>
          <p>Somos una comunidad apasionada por los automóviles deportivos, los clásicos y la tecnología que transforma la conducción.</p>
          <div className="footer-socials" aria-label="Redes sociales"><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a><a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">FB</a><a href="https://wa.me/573000000000" target="_blank" rel="noreferrer" aria-label="WhatsApp">WA</a></div>
        </section>
        <section className="footer-contact"><span className="footer-kicker">Navegación y contacto</span><h3>Conversemos</h3><a href="/galeria">Vehículos y eventos</a><a href="/productos">Productos</a><a href="/servicios">Servicios</a><a href="/quienes-somos">¿Quiénes somos?</a><a href="mailto:contacto@velocitymotors.com">contacto@velocitymotors.com</a><a href="tel:+573000000000">+57 300 000 0000</a></section>
        <section className="footer-location"><span className="footer-kicker">Ubicación</span><h3>Nuestra sede</h3><iframe title="Mapa de Velocity Motors en Bello, Medellín" src="https://www.openstreetmap.org/export/embed.html?bbox=-75.5800%2C6.3050%2C-75.5200%2C6.3550&amp;layer=mapnik&amp;marker=6.3320%2C-75.5580" loading="lazy" /></section>
      </div>
      <div className="footer-bottom"><p>© 2026 Velocity Motors. Todos los derechos reservados.</p><p>Diseñado para amantes de la velocidad · Propiedad intelectual protegida</p></div>
    </footer>
    <a className="whatsapp-float" href="https://wa.me/573000000000?text=Hola%20Velocity%20Motors" target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16.02 3C8.83 3 3 8.68 3 15.69c0 2.25.61 4.45 1.77 6.38L3.1 29l7.08-1.61a13.25 13.25 0 0 0 5.84 1.34c7.19 0 13.02-5.68 13.02-12.69C29.04 8.69 23.21 3 16.02 3Zm7.55 18.06c-.32.9-1.88 1.72-2.59 1.83-.66.1-1.5.15-2.42-.15-.56-.18-1.28-.42-2.2-.82-3.87-1.66-6.39-5.53-6.59-5.78-.19-.25-1.58-2.08-1.58-3.97 0-1.89.99-2.82 1.34-3.21.35-.38.76-.48 1.02-.48h.73c.24.01.55-.08.86.65.32.75 1.08 2.63 1.18 2.82.09.19.15.42.03.67-.12.25-.18.41-.36.63-.18.22-.38.49-.54.66-.18.19-.37.39-.16.77.21.38.94 1.54 2.02 2.49 1.39 1.22 2.56 1.61 2.92 1.79.37.19.59.16.81-.1.22-.25.93-1.08 1.18-1.45.25-.38.51-.32.86-.19.35.12 2.23 1.04 2.61 1.23.38.19.64.29.73.45.09.16.09.93-.23 1.82Z" fill="currentColor"/>
      </svg>
    </a>
    </>
  );
}
