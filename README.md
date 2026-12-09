# Mini proyecto React + FastAPI

Aplicación React con carrusel de fotos y registro de usuarios conectado a una API FastAPI y PostgreSQL en Neon. La API almacena un hash bcrypt de la contraseña, nunca la contraseña original.

## Requisitos

- Node.js
- npm
- Python 3.10 o posterior
- Una base de datos PostgreSQL en Neon

## Frontend

```bash
npm install
npm run dev
```

Vite muestra la dirección local, normalmente `http://localhost:5173`. El formulario usa `http://127.0.0.1:8000` por defecto. Para cambiarla, crea un archivo `.env` en la raíz con `VITE_API_URL=http://127.0.0.1:8000`.

## Despliegue en Render

El archivo `render.yaml` configura dos servicios gratuitos en la rama `main`: la API FastAPI y el frontend estático.

1. Sube los cambios a GitHub.
2. En Render, selecciona **New > Blueprint** y conecta `daza-adr/mini-proyecto-react`.
3. Durante la creación, Render pedirá `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` y `SECRET_KEY`. Pega la conexión de Neon, define credenciales de administrador únicas y genera `SECRET_KEY` con `python -c "import secrets; print(secrets.token_urlsafe(48))"`. No añadas estos valores a GitHub.
4. Despliega el Blueprint. La API y el frontend usarán sus URLs `onrender.com` configuradas en el archivo.

Si Render muestra URLs distintas por un conflicto de nombre, actualiza `CORS_ORIGINS` en la API con la URL del frontend y `VITE_API_URL` en el frontend con la URL de la API; guarda y redepliega ambos servicios. El servicio gratuito de FastAPI puede suspenderse cuando no se usa y tardar un poco en responder al primer acceso.

## Backend

1. En Neon, crea un proyecto/base de datos y copia su cadena de conexión PostgreSQL.
2. Desde la carpeta `backend`, crea y activa un entorno virtual:

   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

3. Instala las dependencias y crea tu archivo de configuración:

   ```powershell
   pip install -r requirements.txt
   Copy-Item .env.example .env
   ```

4. Abre `backend/.env` y configura `DATABASE_URL` con la cadena de conexión de Neon (debe incluir `sslmode=require`), `ADMIN_USERNAME`, `ADMIN_PASSWORD` y `SECRET_KEY`. Genera una clave segura con `python -c "import secrets; print(secrets.token_urlsafe(48))"`. Usa una contraseña de administrador única. No compartas ni subas este archivo; está excluido de Git.
5. Inicia FastAPI desde la carpeta `backend`:

   ```powershell
   python -m uvicorn app.main:app --reload
   ```

Si PowerShell no permite activar el entorno virtual, ejecuta `.\venv\Scripts\python.exe -m uvicorn app.main:app --reload` desde `backend`. La documentación interactiva está en `http://127.0.0.1:8000/docs`. `POST /usuarios` registra una cuenta pública y guarda únicamente su hash bcrypt. El inicio de sesión de administrador está en `POST /admin/login`; las operaciones `GET /usuarios`, `GET /usuarios/{id}`, `PUT /usuarios/{id}`, `PATCH /usuarios/{id}` y `DELETE /usuarios/{id}` requieren el token Bearer devuelto por el inicio de sesión. El panel de administración está al final de la página principal. Las respuestas nunca incluyen hashes de contraseñas. La tabla `usuarios` se crea en Neon al iniciar la API.

Para ejecutar las pruebas del backend desde `backend`, usa `python -m unittest discover -s tests`.

El carrusel de fotos permanece disponible; las imágenes están en `src/assets/images`.

## Entregable 3: comercio electrónico

La aplicación incluye catálogo de productos, detalle y filtros, servicios, carrito persistente, checkout, chatbot, historial de pedidos y API administrativa.

### Módulos del frontend

- `#productos`: buscador, categorías, disponibilidad y detalles de producto.
- `#servicios`: servicios, condiciones y solicitud de contratación.
- `#carrito`: cantidades, eliminación, subtotal y costos adicionales.
- `#checkout`: datos de entrega, resumen y selección de Wompi.
- Chatbot flotante disponible en todas las páginas.
- Panel de usuario y panel administrativo existentes conservados.

El carrito se conserva en `localStorage`. Los datos demostrativos de catálogo están en `src/commerceData.js` y pueden reemplazarse por respuestas de la API.

### Nuevos endpoints

- `GET /productos`, `GET /productos/{id}`
- `POST /productos`, `PATCH /productos/{id}`, `DELETE /productos/{id}`
- `GET /servicios`
- `POST /pedidos`
- `GET /pedidos` — historial del usuario autenticado
- `GET /admin/pedidos` — administración y búsqueda
- `PATCH /admin/pedidos/{id}` — actualizar estado
- `GET /admin/reportes` — resumen de ventas
- `POST /pagos/{referencia}/estado` — actualizar estado de transacción
- `POST /chatbot/consulta`

Las operaciones críticas y administrativas usan autenticación Bearer. Los pedidos validan stock antes de descontarlo.

### Variables de comercio y pago

Configura las siguientes variables en `backend/.env` sin subir credenciales reales:

```env
WOMPI_PUBLIC_KEY=pub_test...
WOMPI_PRIVATE_KEY=prv_test...
WOMPI_EVENTS_KEY=...
WOMPI_SANDBOX_URL=https://checkout.wompi.co/p/
FRONTEND_URL=http://127.0.0.1:5173
```

Crea una cuenta de pruebas en Wompi, activa las llaves de sandbox y reemplaza la integración simulada por la firma, referencia y webhook oficiales antes de recibir pagos reales.

### Seguridad del repositorio

No subas `backend/.env`, llaves privadas, tokens ni contraseñas. Usa `backend/.env.example` como plantilla y configura los secretos desde el panel del proveedor de hosting.
