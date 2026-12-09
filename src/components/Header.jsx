export default function Header({ token, role, cartCount = 0 }) {
  const isAdminPanel = role === 'admin' && window.location.hash === '#administracion';

  return (
    <aside className="sidebar" aria-label="Navegación principal">
      <a className="logo" href="#inicio" aria-label="Velocity Motors, inicio">
        <span className="logo-mark">V</span>
        <span>VELOCITY <b>MOTORS</b></span>
      </a>
      <nav>
        {isAdminPanel ? (
          <>
            <span className="admin-nav-status"><i /> Panel activo</span>
            <a className="admin-return-site" href="#inicio"><span>Ir a la página web</span></a>
          </>
        ) : (
          <>
            <a href="#inicio"><span>Inicio</span></a>
            <a href="#galeria"><span>VEHÍCULOS/INFO</span></a>
            <a href="#quienes-somos"><span>Quiénes somos</span></a>
            <a href="#contacto"><span>Contacto</span></a>
            <a href="#productos"><span>Productos</span></a>
            <a href="#servicios"><span>Servicios</span></a>
            <a href="#carrito"><span>Carrito {cartCount > 0 && <b className="nav-cart-count">{cartCount}</b>}</span></a>
            {!token && <a href="#registro"><span>Registro</span></a>}
            {token ? (
              role === 'admin'
                ? <a href="#administracion"><span>Administración</span></a>
                : <a href="#usuario-panel"><span>Mi cuenta</span></a>
            ) : (
              <a href="#admin-login"><span>Acceso</span></a>
            )}
          </>
        )}
      </nav>
    </aside>
  );
}


