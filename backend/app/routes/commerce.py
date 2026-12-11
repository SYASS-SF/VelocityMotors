import os
import secrets
import hmac
import hashlib
from urllib.parse import urlencode
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Producto, Servicio, Pedido, DetallePedido, Pago
from ..security import get_current_admin, get_current_user, get_optional_current_user

router = APIRouter(tags=["comercio"])


class ProductoEntrada(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)
    descripcion: str = Field(min_length=5)
    categoria: str = Field(min_length=2, max_length=80)
    precio: float = Field(gt=0)
    stock: int = Field(ge=0)
    imagen: str | None = None


class ServicioEntrada(BaseModel):
    nombre: str = Field(min_length=2, max_length=120)
    descripcion: str = Field(min_length=5)
    categoria: str = Field(min_length=2, max_length=80)
    precio: float = Field(gt=0)
    condiciones: str | None = None


class ItemPedido(BaseModel):
    producto_id: int | None = None
    servicio_id: int | None = None
    nombre: str
    precio: float = Field(gt=0)
    cantidad: int = Field(gt=0, le=100)


class PedidoEntrada(BaseModel):
    nombre: str = Field(min_length=3, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    telefono: str = Field(min_length=7, max_length=30)
    direccion: str | None = None
    ciudad: str | None = None
    departamento: str | None = None
    items: list[ItemPedido] = Field(min_length=1)


def _decimal(value):
    return float(value)


@router.get("/productos")
def listar_productos(db: Session = Depends(get_db)):
    registros = db.scalars(select(Producto).where(Producto.activo.is_(True)).order_by(Producto.id)).all()
    return [{"id": x.id, "nombre": x.nombre, "descripcion": x.descripcion, "categoria": x.categoria, "precio": _decimal(x.precio), "stock": x.stock, "imagen": x.imagen} for x in registros]


@router.get("/productos/{producto_id}")
def detalle_producto(producto_id: int, db: Session = Depends(get_db)):
    item = db.get(Producto, producto_id)
    if item is None or not item.activo:
        raise HTTPException(404, "Producto no encontrado.")
    return {"id": item.id, "nombre": item.nombre, "descripcion": item.descripcion, "categoria": item.categoria, "precio": _decimal(item.precio), "stock": item.stock, "imagen": item.imagen}


@router.post("/productos", dependencies=[Depends(get_current_admin)])
def crear_producto(datos: ProductoEntrada, db: Session = Depends(get_db)):
    item = Producto(**datos.model_dump())
    db.add(item); db.commit(); db.refresh(item)
    return {"id": item.id, "nombre": item.nombre, "precio": _decimal(item.precio)}


@router.patch("/productos/{producto_id}", dependencies=[Depends(get_current_admin)])
def actualizar_producto(producto_id: int, datos: ProductoEntrada, db: Session = Depends(get_db)):
    item = db.get(Producto, producto_id)
    if item is None: raise HTTPException(404, "Producto no encontrado.")
    for campo, valor in datos.model_dump(exclude_unset=True).items(): setattr(item, campo, valor)
    db.commit(); db.refresh(item)
    return {"id": item.id, "nombre": item.nombre, "precio": _decimal(item.precio), "stock": item.stock}


@router.delete("/productos/{producto_id}", dependencies=[Depends(get_current_admin)])
def eliminar_producto(producto_id: int, db: Session = Depends(get_db)):
    item = db.get(Producto, producto_id)
    if item is None: raise HTTPException(404, "Producto no encontrado.")
    item.activo = False; db.commit()
    return {"mensaje": "Producto desactivado."}


@router.get("/servicios")
def listar_servicios(db: Session = Depends(get_db)):
    registros = db.scalars(select(Servicio).where(Servicio.activo.is_(True)).order_by(Servicio.id)).all()
    return [{"id": x.id, "nombre": x.nombre, "descripcion": x.descripcion, "categoria": x.categoria, "precio": _decimal(x.precio), "condiciones": x.condiciones} for x in registros]


@router.post("/pedidos")
def crear_pedido(datos: PedidoEntrada, db: Session = Depends(get_db), usuario_id: int | None = Depends(get_optional_current_user)):
    subtotal = sum(item.precio * item.cantidad for item in datos.items)
    costos = 0 if subtotal >= 3000000 else 85000
    total = subtotal + costos
    pedido = Pedido(numero=f"VM-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{secrets.token_hex(3).upper()}", nombre_cliente=datos.nombre, email=datos.email, telefono=datos.telefono, direccion=datos.direccion, ciudad=datos.ciudad, departamento=datos.departamento, subtotal=subtotal, costos_adicionales=costos, total=total, usuario_id=usuario_id)
    db.add(pedido); db.flush()
    for item in datos.items:
        if item.producto_id:
            producto = db.get(Producto, item.producto_id)
            if producto is None or not producto.activo or producto.stock < item.cantidad:
                raise HTTPException(409, f"El producto {item.nombre} no tiene disponibilidad suficiente.")
            producto.stock -= item.cantidad
        db.add(DetallePedido(pedido_id=pedido.id, producto_id=item.producto_id, servicio_id=item.servicio_id, nombre=item.nombre, precio=item.precio, cantidad=item.cantidad))
    referencia = f"W-{pedido.numero}"
    db.add(Pago(pedido_id=pedido.id, referencia=referencia, monto=total, estado="Pendiente"))
    db.commit(); db.refresh(pedido)
    public_key = os.getenv("WOMPI_PUBLIC_KEY", "").strip()
    private_key = os.getenv("WOMPI_PRIVATE_KEY", "").strip()
    events_key = os.getenv("WOMPI_EVENTS_KEY", "").strip()
    checkout_url = ""

    if public_key:
        amount_in_cents = int(round(float(pedido.total) * 100))
        integrity_source = f"{referencia}{amount_in_cents}COP{events_key}"
        signature = hmac.new(events_key.encode("utf-8"), integrity_source.encode("utf-8"), hashlib.sha256).hexdigest() if events_key else ""
        frontend_url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")
        params = {
            "public-key": public_key,
            "currency": "COP",
            "amount-in-cents": amount_in_cents,
            "reference": referencia,
            "redirect-url": f"{frontend_url}/#checkout",
        }
        if signature:
            params["signature:integrity"] = signature
        params["customer-data:email"] = datos.email
        params["customer-data:full-name"] = datos.nombre
        checkout_url = f"https://checkout.wompi.co/p/?{urlencode(params)}"

    return {"id": pedido.id, "numero": pedido.numero, "subtotal": _decimal(pedido.subtotal), "costos_adicionales": _decimal(pedido.costos_adicionales), "total": _decimal(pedido.total), "estado": pedido.estado, "estado_pago": pedido.estado_pago, "checkout_url": checkout_url, "referencia": referencia, "sandbox_configured": bool(public_key and private_key)}


@router.post("/pagos/{referencia}/estado")
def actualizar_estado_pago(referencia: str, estado: str = Query(pattern="^(Pendiente|Aprobada|Rechazada|Cancelada)$"), db: Session = Depends(get_db)):
    pago = db.scalar(select(Pago).where(Pago.referencia == referencia))
    if pago is None: raise HTTPException(404, "Transacción no encontrada.")
    pago.estado = estado
    pedido = db.get(Pedido, pago.pedido_id)
    if pedido:
        pedido.estado_pago = estado
        pedido.estado = "Pagado" if estado == "Aprobada" else "Cancelado" if estado in {"Rechazada", "Cancelada"} else "Pendiente"
    db.commit()
    return {"referencia": referencia, "estado": estado}


@router.get("/pedidos")
def mis_pedidos(usuario_id: int = Depends(get_current_user), db: Session = Depends(get_db)):
    pedidos = db.scalars(select(Pedido).where(Pedido.usuario_id == usuario_id).order_by(Pedido.creado_en.desc())).all()
    result = []
    for pedido in pedidos:
        detalles = db.scalars(select(DetallePedido).where(DetallePedido.pedido_id == pedido.id)).all()
        result.append({
            "id": pedido.id,
            "numero": pedido.numero,
            "total": _decimal(pedido.total),
            "estado": pedido.estado,
            "estado_pago": pedido.estado_pago,
            "creado_en": pedido.creado_en.isoformat(),
            "items": [{"nombre": item.nombre, "precio": _decimal(item.precio), "cantidad": item.cantidad} for item in detalles],
        })
    return result


@router.get("/admin/pedidos", dependencies=[Depends(get_current_admin)])
def listar_pedidos_admin(search: str | None = None, estado: str | None = None, db: Session = Depends(get_db)):
    consulta = select(Pedido)
    if search:
        consulta = consulta.where(Pedido.numero.ilike(f"%{search}%") | Pedido.nombre_cliente.ilike(f"%{search}%") | Pedido.email.ilike(f"%{search}%"))
    if estado:
        consulta = consulta.where(Pedido.estado == estado)
    pedidos = db.scalars(consulta.order_by(Pedido.creado_en.desc())).all()
    return [{"id": x.id, "numero": x.numero, "cliente": x.nombre_cliente, "email": x.email, "total": _decimal(x.total), "estado": x.estado, "estado_pago": x.estado_pago, "creado_en": x.creado_en.isoformat()} for x in pedidos]


@router.get("/admin/reportes", dependencies=[Depends(get_current_admin)])
def reporte_ventas(db: Session = Depends(get_db)):
    pedidos = db.scalars(select(Pedido)).all()
    pagados = [x for x in pedidos if x.estado_pago == "Aprobada"]
    return {"pedidos": len(pedidos), "ventas_aprobadas": len(pagados), "total_vendido": sum(_decimal(x.total) for x in pagados)}


@router.patch("/admin/pedidos/{pedido_id}", dependencies=[Depends(get_current_admin)])
def actualizar_pedido(pedido_id: int, estado: str = Query(min_length=2, max_length=30), db: Session = Depends(get_db)):
    pedido = db.get(Pedido, pedido_id)
    if pedido is None: raise HTTPException(404, "Pedido no encontrado.")
    pedido.estado = estado
    db.commit()
    return {"id": pedido.id, "estado": pedido.estado}


@router.delete("/admin/pedidos/{pedido_id}", dependencies=[Depends(get_current_admin)])
def eliminar_pedido_admin(pedido_id: int, db: Session = Depends(get_db)):
    pedido = db.get(Pedido, pedido_id)
    if pedido is None:
        raise HTTPException(404, "Pedido no encontrado.")
    db.delete(pedido)
    db.commit()
    return {"mensaje": "Pedido eliminado correctamente.", "id": pedido_id}


@router.post("/chatbot/consulta")
def consulta_chatbot(pregunta: dict):
    texto = str(pregunta.get("mensaje", "")).lower()
    if any(palabra in texto for palabra in ("producto", "catálogo", "catalogo")):
        respuesta = "Consulta nuestros productos, precios y disponibilidad desde la página Productos."
    elif "servicio" in texto:
        respuesta = "Los servicios disponibles aparecen en la página Servicios y pueden solicitarse desde cada detalle."
    elif any(palabra in texto for palabra in ("pago", "pagar", "wompi")):
        respuesta = "Aceptamos pagos mediante Wompi en ambiente de pruebas."
    elif "horario" in texto:
        respuesta = "Atendemos de lunes a sábado de 8:00 a.m. a 6:00 p.m."
    elif any(palabra in texto for palabra in ("pedido", "estado")):
        respuesta = "Inicia sesión en Mi cuenta para consultar el estado de tus pedidos."
    else:
        respuesta = "No comprendí la consulta. Pregunta por productos, servicios, pagos, horarios o pedidos."
    return {"respuesta": respuesta}


@router.post("/servicios", dependencies=[Depends(get_current_admin)])
def crear_servicio(datos: ServicioEntrada, db: Session = Depends(get_db)):
    item = Servicio(**datos.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "nombre": item.nombre, "precio": _decimal(item.precio)}


@router.patch("/servicios/{servicio_id}", dependencies=[Depends(get_current_admin)])
def actualizar_servicio(servicio_id: int, datos: ServicioEntrada, db: Session = Depends(get_db)):
    item = db.get(Servicio, servicio_id)
    if item is None:
        raise HTTPException(404, "Servicio no encontrado.")
    for campo, valor in datos.model_dump(exclude_unset=True).items():
        setattr(item, campo, valor)
    db.commit()
    db.refresh(item)
    return {"id": item.id, "nombre": item.nombre, "precio": _decimal(item.precio)}


@router.delete("/servicios/{servicio_id}", dependencies=[Depends(get_current_admin)])
def eliminar_servicio(servicio_id: int, db: Session = Depends(get_db)):
    item = db.get(Servicio, servicio_id)
    if item is None:
        raise HTTPException(404, "Servicio no encontrado.")
    item.activo = False
    db.commit()
    return {"mensaje": "Servicio desactivado."}
