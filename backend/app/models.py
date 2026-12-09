from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Numeric, Text, Boolean, JSON
from datetime import datetime, timezone

from .database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(80), nullable=False)
    apellido = Column(String(40), nullable=True)
    email = Column(String(254), unique=True, index=True, nullable=False)
    password_hash = Column(String(60), nullable=False)
    tipo_documento = Column(String(10), nullable=True)
    documento = Column(String(15), nullable=True)
    direccion = Column(String(120), nullable=True)
    telefono = Column(String(15), nullable=True)
    acepta_datos = Column(Boolean, nullable=False, default=False)


class PasswordChangeRequest(Base):
    __tablename__ = "password_change_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(64), unique=True, index=True, nullable=False)
    new_password_hash = Column(String(60), nullable=True)
    pending_name = Column(String(25), nullable=True)
    pending_email = Column(String(254), nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)


class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    descripcion = Column(Text, nullable=False)
    categoria = Column(String(80), nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    stock = Column(Integer, nullable=False, default=0)
    imagen = Column(String(500), nullable=True)
    activo = Column(Boolean, nullable=False, default=True)


class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    descripcion = Column(Text, nullable=False)
    categoria = Column(String(80), nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    condiciones = Column(Text, nullable=True)
    activo = Column(Boolean, nullable=False, default=True)


class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)
    numero = Column(String(30), unique=True, index=True, nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True, index=True)
    nombre_cliente = Column(String(120), nullable=False)
    email = Column(String(254), nullable=False)
    telefono = Column(String(30), nullable=False)
    direccion = Column(String(255), nullable=True)
    ciudad = Column(String(80), nullable=True)
    departamento = Column(String(80), nullable=True)
    subtotal = Column(Numeric(12, 2), nullable=False)
    costos_adicionales = Column(Numeric(12, 2), nullable=False, default=0)
    total = Column(Numeric(12, 2), nullable=False)
    estado = Column(String(30), nullable=False, default="Pendiente")
    estado_pago = Column(String(30), nullable=False, default="Pendiente")
    creado_en = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))


class DetallePedido(Base):
    __tablename__ = "detalle_pedidos"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), nullable=False, index=True)
    producto_id = Column(Integer, nullable=True)
    servicio_id = Column(Integer, nullable=True)
    nombre = Column(String(120), nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    cantidad = Column(Integer, nullable=False)


class Pago(Base):
    __tablename__ = "pagos"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id", ondelete="CASCADE"), nullable=False, index=True)
    referencia = Column(String(80), unique=True, index=True, nullable=False)
    proveedor = Column(String(30), nullable=False, default="Wompi")
    estado = Column(String(30), nullable=False, default="Pendiente")
    monto = Column(Numeric(12, 2), nullable=False)
    respuesta = Column(JSON, nullable=True)
    creado_en = Column(DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
