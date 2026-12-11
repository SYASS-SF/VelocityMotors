import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function readResponse(response) {
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const detail = typeof result?.detail === 'string'
      ? result.detail
      : 'No se pudo completar la solicitud.';
    throw new Error(detail);
  }
  return result;
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';
}

function getDashboardData(users) {
  const domains = {};

  users.forEach((user) => {
    const domain = user.email.split('@')[1] || 'Sin dominio';
    domains[domain] = (domains[domain] || 0) + 1;
  });

  const domainRows = Object.entries(domains)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5);

  const largestCount = domainRows[0]?.[1] || 1;
  const lastId = users.reduce((max, user) => Math.max(max, user.id), 0);

  return { domainRows, largestCount, lastId };
}

function validateEditingUser(user) {
  const errors = {};
  const name = user.nombre.trim();

  if (name.length < 10) {
    errors.nombre = 'Escribe al menos 10 caracteres.';
  } else if (name.length > 25) {
    errors.nombre = 'El máximo permitido es 25 caracteres.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim())) {
    errors.email = 'Escribe un correo electrónico válido.';
  } else if (user.email.trim().length > 254) {
    errors.email = 'El correo supera el límite permitido.';
  }

  if (user.password && (user.password.length < 8 || new TextEncoder().encode(user.password).length > 72)) {
    errors.password = user.password.length < 8
      ? 'Usa al menos 8 caracteres.'
      : 'La contraseña supera el límite permitido.';
  }

  return errors;
}

export default function AdminPanel({ token, onLogout }) {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState('');
  const [salesReport, setSalesReport] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogServices, setCatalogServices] = useState([]);
  const [productForm, setProductForm] = useState({ nombre: '', descripcion: '', categoria: '', precio: '', stock: '', imagen: '' });
  const [serviceForm, setServiceForm] = useState({ nombre: '', descripcion: '', categoria: '', precio: '', condiciones: '' });
  const [activeAdminSection, setActiveAdminSection] = useState('resumen');

  useEffect(() => {
    if (!token) return;

    let isCurrent = true;
    setIsLoading(true);
    fetch(`${apiUrl}/usuarios`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(readResponse)
      .then((result) => {
        if (isCurrent) {
          setUsers(result);
          setMessage(null);
        }
      })
      .catch((error) => {
        if (isCurrent) {
          if (error.message.includes('sesión') || error.message.includes('iniciar sesión')) {
            endSession();
          }
          setMessage({ type: 'error', text: error.message });
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetch(`${apiUrl}/admin/pedidos`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setOrders)
      .catch(() => setOrders([]));
    fetch(`${apiUrl}/admin/reportes`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : null)
      .then(setSalesReport)
      .catch(() => setSalesReport(null));
    fetch(`${apiUrl}/admin/productos`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setCatalogProducts)
      .catch(() => setCatalogProducts([]));
    fetch(`${apiUrl}/admin/servicios`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setCatalogServices)
      .catch(() => setCatalogServices([]));
    fetch(`${apiUrl}/productos`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setCatalogProducts)
      .catch(() => setCatalogProducts([]));
    fetch(`${apiUrl}/servicios`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.ok ? response.json() : [])
      .then(setCatalogServices)
      .catch(() => setCatalogServices([]));
  }, [token]);

  function endSession() {
    onLogout();
    setUsers([]);
    setEditingUser(null);
  }

  async function updateUser(event) {
    event.preventDefault();

    const validationErrors = validateEditingUser(editingUser);
    if (Object.keys(validationErrors).length > 0) {
      setMessage({ type: 'error', text: 'Revisa los campos marcados antes de guardar.' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`${apiUrl}/usuarios/${editingUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nombre: editingUser.nombre.trim(),
          email: editingUser.email.trim(),
          ...(editingUser.password ? { password: editingUser.password } : {}),
        }),
      });
      const updatedUser = await readResponse(response);
      setUsers((current) => current.map((user) => (
        user.id === updatedUser.id ? updatedUser : user
      )));
      setEditingUser(null);
      setMessage({ type: 'success', text: 'Los datos del usuario se actualizaron.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteUser(user) {
    if (!window.confirm(`¿Eliminar la cuenta de ${user.email}? Esta acción no se puede deshacer.`)) {
      return;
    }

    setIsLoading(true);
    setMessage(null);
    try {
      const response = await fetch(`${apiUrl}/usuarios/${user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      await readResponse(response);
      setUsers((current) => current.filter((item) => item.id !== user.id));
      setMessage({ type: 'success', text: 'La cuenta se eliminó.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  async function updateOrderStatus(orderId, estado) {
    try {
      const response = await fetch(`${apiUrl}/admin/pedidos/${orderId}?estado=${encodeURIComponent(estado)}`, {
        method: 'PATCH', headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('No se pudo actualizar el pedido.');
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, estado } : order));
      setMessage({ type: 'success', text: 'El estado del pedido se actualizó.' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  }

  async function deleteOrder(order) {
    if (!window.confirm(`¿Eliminar el pedido ${order.numero}? Esta acción no se puede deshacer.`)) return;

    try {
      const response = await fetch(`${apiUrl}/admin/pedidos/${order.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('No se pudo eliminar el pedido.');
      setOrders((current) => current.filter((item) => item.id !== order.id));
      setMessage({ type: 'success', text: `El pedido ${order.numero} fue eliminado.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function createProduct(event) {
    event.preventDefault();
    try {
      const response = await fetch(`${apiUrl}/productos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nombre: productForm.nombre, descripcion: productForm.descripcion, categoria: productForm.categoria, precio: Number(productForm.precio), stock: Number(productForm.stock), imagen: productForm.imagen || null }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'No se pudo agregar el producto.');
      setCatalogProducts((current) => [...current, { id: result.id, nombre: result.nombre, descripcion: productForm.descripcion, categoria: productForm.categoria, precio: Number(productForm.precio), stock: Number(productForm.stock), imagen: productForm.imagen || null }]);
      setProductForm({ nombre: '', descripcion: '', categoria: '', precio: '', stock: '', imagen: '' });
      setMessage({ type: 'success', text: 'Producto agregado correctamente.' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`¿Desactivar el producto ${product.nombre}?`)) return;
    try {
      const response = await fetch(`${apiUrl}/productos/${product.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('No se pudo desactivar el producto.');
      setCatalogProducts((current) => current.filter((item) => item.id !== product.id));
      setMessage({ type: 'success', text: 'Producto desactivado correctamente.' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  }

  async function createService(event) {
    event.preventDefault();
    try {
      const response = await fetch(`${apiUrl}/servicios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nombre: serviceForm.nombre, descripcion: serviceForm.descripcion, categoria: serviceForm.categoria, precio: Number(serviceForm.precio), condiciones: serviceForm.condiciones }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || 'No se pudo agregar el servicio.');
      setCatalogServices((current) => [...current, { id: result.id, nombre: result.nombre, descripcion: serviceForm.descripcion, categoria: serviceForm.categoria, precio: Number(serviceForm.precio), condiciones: serviceForm.condiciones }]);
      setServiceForm({ nombre: '', descripcion: '', categoria: '', precio: '', condiciones: '' });
      setMessage({ type: 'success', text: 'Servicio agregado correctamente.' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  }

  async function deleteService(service) {
    if (!window.confirm(`¿Desactivar el servicio ${service.nombre}?`)) return;
    try {
      const response = await fetch(`${apiUrl}/servicios/${service.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error('No se pudo desactivar el servicio.');
      setCatalogServices((current) => current.filter((item) => item.id !== service.id));
      setMessage({ type: 'success', text: 'Servicio desactivado correctamente.' });
    } catch (error) { setMessage({ type: 'error', text: error.message }); }
  }

  const { domainRows, largestCount, lastId } = getDashboardData(users);
  const editingErrors = editingUser ? validateEditingUser(editingUser) : {};

  return (
    <section className={`admin-panel admin-active-${activeAdminSection}`} id="administracion" aria-labelledby="admin-title">
      <h2 id="admin-title">Panel de administración</h2>
      <p className="admin-intro">
        Administra las cuentas registradas. Solo el administrador puede ver o modificar estos datos.
      </p>

      {token && (
        <aside className="admin-left-sidebar" aria-label="Secciones del panel">
          <div className="admin-sidebar-brand"><span>VM</span><div><strong>Velocity</strong><small>Administración</small></div></div>
          <nav>
            <button type="button" className={activeAdminSection === 'resumen' ? 'active' : ''} onClick={() => setActiveAdminSection('resumen')}><span>01</span>Resumen general</button>
            <button type="button" className={activeAdminSection === 'usuarios' ? 'active' : ''} onClick={() => setActiveAdminSection('usuarios')}><span>02</span>Usuarios</button>
            <button type="button" className={activeAdminSection === 'pedidos' ? 'active' : ''} onClick={() => setActiveAdminSection('pedidos')}><span>03</span>Pedidos y ventas</button>
            <button type="button" className={activeAdminSection === 'productos' ? 'active' : ''} onClick={() => setActiveAdminSection('productos')}><span>04</span>Productos</button>
            <button type="button" className={activeAdminSection === 'servicios' ? 'active' : ''} onClick={() => setActiveAdminSection('servicios')}><span>05</span>Servicios</button>
          </nav>
          <div className="admin-sidebar-actions">
            <button type="button" className="admin-sidebar-site" onClick={() => { window.location.hash = '#inicio'; }}>Ir a la página web</button>
            <button type="button" className="admin-sidebar-logout" onClick={endSession}>Cerrar sesión</button>
          </div>
        </aside>
      )}

      {token && (
        <>
          <div className="admin-toolbar">
            <div className="admin-toolbar-info">
              <p>{users.length} {users.length === 1 ? 'cuenta registrada' : 'cuentas registradas'}</p>
            </div>
            <div className="admin-toolbar-actions">
              <span className="admin-toolbar-count-label">Vista de usuarios</span>
            </div>
          </div>
          {isLoading && <p role="status">Cargando…</p>}
          {!isLoading && users.length === 0 && <p>No hay cuentas registradas.</p>}
          {users.length > 0 && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col">Correo electrónico</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      {editingUser?.id === user.id ? (
                        <td colSpan="3">
                          <form className="admin-edit-form" onSubmit={updateUser} noValidate>
                            <label className="admin-edit-field">
                              <span>Nombre</span>
                              <input
                                value={editingUser.nombre}
                                onChange={(event) => setEditingUser((current) => ({
                                  ...current,
                                  nombre: event.target.value,
                                }))}
                                minLength="10"
                                maxLength="25"
                                aria-invalid={Boolean(editingErrors.nombre)}
                                required
                              />
                              <span className="admin-edit-feedback">
                                <span>{editingUser.nombre.length}/25</span>
                                {editingErrors.nombre && <b>{editingErrors.nombre}</b>}
                              </span>
                            </label>

                            <label className="admin-edit-field">
                              <span>Correo electrónico</span>
                              <input
                                type="email"
                                maxLength="254"
                                value={editingUser.email}
                                onChange={(event) => setEditingUser((current) => ({
                                  ...current,
                                  email: event.target.value,
                                }))}
                                aria-invalid={Boolean(editingErrors.email)}
                                required
                              />
                              <span className="admin-edit-feedback">
                                {editingErrors.email && <b>{editingErrors.email}</b>}
                              </span>
                            </label>

                            <label className="admin-edit-field admin-edit-password">
                              <span>Nueva contraseña <small>(opcional)</small></span>
                              <input
                                type="password"
                                autoComplete="new-password"
                                value={editingUser.password}
                                onChange={(event) => setEditingUser((current) => ({
                                  ...current,
                                  password: event.target.value,
                                }))}
                                minLength="8"
                                maxLength="72"
                                aria-invalid={Boolean(editingErrors.password)}
                              />
                              <span className="admin-edit-feedback">
                                {editingErrors.password && <b>{editingErrors.password}</b>}
                              </span>
                            </label>

                            <div className="admin-actions">
                              <button
                                className="admin-secondary-button"
                                type="submit"
                                disabled={isLoading || Object.keys(editingErrors).length > 0}
                              >
                                Guardar
                              </button>
                              <button
                                className="admin-secondary-button"
                                type="button"
                                onClick={() => setEditingUser(null)}
                              >
                                Cancelar
                              </button>
                            </div>
                          </form>
                        </td>
                      ) : (
                        <>
                          <td>{user.nombre}</td>
                          <td>{user.email}</td>
                          <td>
                            <div className="admin-actions">
                              <button
                                className="admin-secondary-button"
                                type="button"
                                onClick={() => setEditingUser({ ...user, password: '' })}
                              >
                                Editar
                              </button>
                              <button
                                className="admin-danger-button"
                                type="button"
                                onClick={() => deleteUser(user)}
                                disabled={isLoading}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="admin-dashboard">
            {token && (
              <header className="admin-section-header">
                <div>
                  <p className="admin-kicker">
                    {activeAdminSection === 'resumen' ? 'Centro de control' : activeAdminSection === 'usuarios' ? 'Gestión de cuentas' : 'Comercio'}
                  </p>
                  <h1>
                    {activeAdminSection === 'resumen' ? 'Resumen general' : activeAdminSection === 'usuarios' ? 'Usuarios registrados' : 'Pedidos y ventas'}
                  </h1>
                </div>
                <span className="admin-status"><i /> Sistema activo</span>
              </header>
            )}

            <div className="admin-metrics">
              <article className="admin-metric">
                <span className="admin-metric-icon" aria-hidden="true">CU</span>
                <div>
                  <span className="admin-metric-label">Cuentas registradas</span>
                  <strong className="admin-metric-value">{users.length}</strong>
                </div>
                <span className="admin-metric-trend">Activas</span>
              </article>

              <article className="admin-metric">
                <span className="admin-metric-icon" aria-hidden="true">ID</span>
                <div>
                  <span className="admin-metric-label">Último identificador</span>
                  <strong className="admin-metric-value">#{lastId || 0}</strong>
                </div>
              </article>

              <article className="admin-metric">
                <span className="admin-metric-icon" aria-hidden="true">EM</span>
                <div>
                  <span className="admin-metric-label">Dominios registrados</span>
                  <strong className="admin-metric-value">{domainRows.length}</strong>
                </div>
              </article>
            </div>

            <div className="admin-insights">
              <section className="admin-chart-card" aria-label="Distribución por dominio">
                <div className="admin-card-heading">
                  <div>
                    <span className="admin-kicker">Analítica</span>
                    <h4>Usuarios por dominio</h4>
                  </div>
                  <span className="admin-chart-total">{users.length} total</span>
                </div>

                <div className="admin-domain-chart">
                  {domainRows.length === 0 && <p className="admin-empty-chart">Aún no hay datos registrados.</p>}
                  {domainRows.map(([domain, count]) => (
                    <div className="admin-domain-row" key={domain}>
                      <div className="admin-domain-meta">
                        <span>{domain}</span>
                        <strong>{count}</strong>
                      </div>
                      <div className="admin-domain-track">
                        <div
                          className="admin-domain-bar"
                          style={{ width: `${Math.max((count / largestCount) * 100, 8)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-recent-card" aria-label="Cuentas recientes">
                <div className="admin-card-heading">
                  <div>
                    <span className="admin-kicker">Actividad</span>
                    <h4>Cuentas recientes</h4>
                  </div>
                </div>

                <div className="admin-recent-list">
                  {[...users].reverse().slice(0, 4).map((user) => (
                    <div className="admin-recent-item" key={user.id}>
                      <span className="admin-avatar">{getInitials(user.nombre)}</span>
                      <div>
                        <strong>{user.nombre}</strong>
                        <span>{user.email}</span>
                      </div>
                      <span className="admin-user-id">#{user.id}</span>
                    </div>
                  ))}
                  {users.length === 0 && <p className="admin-empty-chart">No hay cuentas recientes.</p>}
                </div>
              </section>
            </div>

            <div className="admin-commerce-orders">
              <div className="admin-card-heading">
                <div><span className="admin-kicker">Comercio</span><h4>Pedidos y ventas</h4></div>
                {salesReport && <span className="admin-chart-total">{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(salesReport.total_vendido)}</span>}
              </div>
              <label className="admin-order-search"><span>Buscar pedido o cliente</span><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="Número, nombre o correo" /></label>
              <div className="admin-order-list">
                {orders.filter((order) => `${order.numero} ${order.cliente} ${order.email}`.toLowerCase().includes(orderSearch.toLowerCase())).map((order) => (
                  <article key={order.id} className={`admin-order-card payment-${order.estado_pago?.toLowerCase() || 'pendiente'} status-${order.estado?.toLowerCase() || 'pendiente'}`}>
                    <div className="admin-order-main">
                      <div className="admin-order-title"><span className="admin-order-icon">PED</span><div><strong>{order.numero}</strong><span>{order.cliente} · {order.email}</span></div></div>
                      <div className="admin-order-progress" aria-label={`Estado del pedido: ${order.estado}`}>
                        <span className={['Pagado','Procesando','Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Confirmado</span>
                        <i />
                        <span className={['Procesando','Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Procesando</span>
                        <i />
                        <span className={['Enviado','Entregado'].includes(order.estado) ? 'active' : ''}>Enviado</span>
                        <i />
                        <span className={order.estado === 'Entregado' ? 'active' : ''}>Entregado</span>
                      </div>
                    </div>
                    <div className="admin-order-total"><small>Total del pedido</small><b>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(order.total)}</b><span className="admin-payment-badge">Pago: {order.estado_pago}</span></div>
                    <div className="admin-order-actions"><label><span>Estado comercial</span><select value={order.estado} onChange={(event) => updateOrderStatus(order.id, event.target.value)}><option>Pendiente</option><option>Pagado</option><option>Procesando</option><option>Enviado</option><option>Entregado</option><option>Cancelado</option></select></label><button className="admin-delete-order-button" type="button" onClick={() => deleteOrder(order)}>Eliminar pedido</button></div>
                  </article>
                ))}
                {orders.length === 0 && <p>No hay pedidos registrados.</p>}
              </div>
            </div>
          </div>
        </>
      )}
      {activeAdminSection === 'productos' && token && (
        <div className="admin-catalog-manager">
          <header className="admin-section-header"><div><p className="admin-kicker">Catálogo</p><h1>Productos</h1></div><span className="admin-status"><i /> Sistema activo</span></header>
          <form className="admin-catalog-form" onSubmit={createProduct}>
            <h2>Agregar producto</h2>
            <div className="admin-catalog-fields">
              <label>Nombre<input value={productForm.nombre} onChange={(e) => setProductForm((current) => ({ ...current, nombre: e.target.value }))} required maxLength="120" /></label>
              <label>Categoría<input value={productForm.categoria} onChange={(e) => setProductForm((current) => ({ ...current, categoria: e.target.value }))} required maxLength="80" /></label>
              <label>Precio<input type="number" min="1" value={productForm.precio} onChange={(e) => setProductForm((current) => ({ ...current, precio: e.target.value }))} required /></label>
              <label>Stock<input type="number" min="0" value={productForm.stock} onChange={(e) => setProductForm((current) => ({ ...current, stock: e.target.value }))} required /></label>
              <label>Imagen (URL)<input value={productForm.imagen} onChange={(e) => setProductForm((current) => ({ ...current, imagen: e.target.value }))} placeholder="https://..." /></label>
              <label className="admin-catalog-description">Descripción<textarea value={productForm.descripcion} onChange={(e) => setProductForm((current) => ({ ...current, descripcion: e.target.value }))} required /></label>
            </div>
            <button className="admin-primary-button" type="submit">Agregar producto</button>
          </form>
          <div className="admin-catalog-list">
            {catalogProducts.map((product) => (
              <article key={product.id}><img src={product.imagen || '/vite.svg'} alt="" /><div><span>{product.categoria}</span><strong>{product.nombre}</strong><small>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(product.precio)} · {product.stock} disponibles</small></div><button type="button" onClick={() => deleteProduct(product)}>Desactivar</button></article>
            ))}
            {catalogProducts.length === 0 && <p>No hay productos registrados.</p>}
          </div>
        </div>
      )}

      {activeAdminSection === 'servicios' && token && (
        <div className="admin-catalog-manager">
          <header className="admin-section-header"><div><p className="admin-kicker">Catálogo</p><h1>Servicios</h1></div><span className="admin-status"><i /> Sistema activo</span></header>
          <form className="admin-catalog-form" onSubmit={createService}>
            <h2>Agregar servicio</h2>
            <div className="admin-catalog-fields">
              <label>Nombre<input value={serviceForm.nombre} onChange={(e) => setServiceForm((current) => ({ ...current, nombre: e.target.value }))} required maxLength="120" /></label>
              <label>Categoría<input value={serviceForm.categoria} onChange={(e) => setServiceForm((current) => ({ ...current, categoria: e.target.value }))} required maxLength="80" /></label>
              <label>Precio<input type="number" min="1" value={serviceForm.precio} onChange={(e) => setServiceForm((current) => ({ ...current, precio: e.target.value }))} required /></label>
              <label>Condiciones<input value={serviceForm.condiciones} onChange={(e) => setServiceForm((current) => ({ ...current, condiciones: e.target.value }))} /></label>
              <label className="admin-catalog-description">Descripción<textarea value={serviceForm.descripcion} onChange={(e) => setServiceForm((current) => ({ ...current, descripcion: e.target.value }))} required /></label>
            </div>
            <button className="admin-primary-button" type="submit">Agregar servicio</button>
          </form>
          <div className="admin-catalog-list">
            {catalogServices.map((service) => (
              <article key={service.id}><div><span>{service.categoria}</span><strong>{service.nombre}</strong><small>{new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(service.precio)}</small></div><button type="button" onClick={() => deleteService(service)}>Desactivar</button></article>
            ))}
            {catalogServices.length === 0 && <p>No hay servicios registrados.</p>}
          </div>
        </div>
      )}
      {message && (
        <p className={`form-message ${message.type}`} role="status">
          {message.text}
        </p>
      )}
    </section>
  );
}
