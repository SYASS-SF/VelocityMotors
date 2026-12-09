from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone

from ..auth import hash_password, verify_password
from ..database import get_db
from ..email_service import send_password_confirmation
from ..models import PasswordChangeRequest as PasswordChangeRequestModel, Usuario
from ..schemas import (
    PasswordChangeConfirmation,
    PasswordChangeRequest,
    UserLogin,
    UserUpdateSelf,
    UsuarioCreate,
    UsuarioResponse,
    UsuarioUpdate,
)
from ..security import create_user_token, get_current_admin, get_current_user

router = APIRouter(prefix="/usuarios", tags=["usuarios"])


def _obtener_usuario(db: Session, usuario_id: int) -> Usuario:
    usuario = db.get(Usuario, usuario_id)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado.",
        )
    return usuario


def _guardar_usuario(db: Session, usuario: Usuario) -> Usuario:
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta con ese correo electrónico.",
        ) from error

    db.refresh(usuario)
    return usuario


@router.post(
    "",
    response_model=UsuarioResponse,
    status_code=status.HTTP_201_CREATED,
)
def crear_usuario(datos: UsuarioCreate, db: Session = Depends(get_db)):
    usuario = Usuario(
        nombre=datos.nombre,
        apellido=datos.apellido,
        tipo_documento=datos.tipo_documento,
        documento=datos.documento,
        direccion=datos.direccion,
        telefono=datos.telefono,
        acepta_datos=datos.acepta_datos,
        email=datos.email,
        password_hash=hash_password(datos.password),
    )
    db.add(usuario)
    return _guardar_usuario(db, usuario)


@router.get(
    "",
    response_model=list[UsuarioResponse],
    dependencies=[Depends(get_current_admin)],
)
def listar_usuarios(db: Session = Depends(get_db)):
    return db.scalars(select(Usuario).order_by(Usuario.id)).all()


@router.get(
    "/{usuario_id}",
    response_model=UsuarioResponse,
    dependencies=[Depends(get_current_admin)],
)
def ver_usuario(usuario_id: int, db: Session = Depends(get_db)):
    return _obtener_usuario(db, usuario_id)


@router.put(
    "/{usuario_id}",
    response_model=UsuarioResponse,
    dependencies=[Depends(get_current_admin)],
)
def reemplazar_usuario(
    usuario_id: int,
    datos: UsuarioCreate,
    db: Session = Depends(get_db),
):
    usuario = _obtener_usuario(db, usuario_id)
    usuario.nombre = datos.nombre
    usuario.email = datos.email
    usuario.password_hash = hash_password(datos.password)
    return _guardar_usuario(db, usuario)


@router.patch(
    "/{usuario_id}",
    response_model=UsuarioResponse,
    dependencies=[Depends(get_current_admin)],
)
def editar_usuario(
    usuario_id: int,
    datos: UsuarioUpdate,
    db: Session = Depends(get_db),
):
    usuario = _obtener_usuario(db, usuario_id)
    cambios = datos.model_dump(exclude_unset=True)

    if "nombre" in cambios:
        usuario.nombre = cambios["nombre"]
    if "email" in cambios:
        usuario.email = cambios["email"]
    # Las contraseñas solo pueden cambiarse mediante confirmación por correo.
    return _guardar_usuario(db, usuario)


@router.delete(
    "/{usuario_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(get_current_admin)],
)
def eliminar_usuario(usuario_id: int, db: Session = Depends(get_db)):
    usuario = _obtener_usuario(db, usuario_id)
    db.delete(usuario)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/login")
def iniciar_sesion_usuario(datos: UserLogin, db: Session = Depends(get_db)):
    identifier = str(datos.email).strip().lower()
    usuario = db.scalar(
        select(Usuario).where(
            or_(
                func.lower(Usuario.email) == identifier,
                func.lower(Usuario.nombre) == identifier,
            )
        )
    )

    if usuario is None or not verify_password(datos.password, usuario.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo electrónico o contraseña incorrectos.",
        )

    return {
        "access_token": create_user_token(usuario.id),
        "token_type": "bearer",
        "role": "user",
        "user": UsuarioResponse.model_validate(usuario).model_dump(),
    }


@router.patch(
    "/me",
    response_model=UsuarioResponse,
)
def actualizar_perfil_usuario(
    datos: UserUpdateSelf,
    usuario_id: int = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    usuario = _obtener_usuario(db, usuario_id)
    usuario.nombre = datos.nombre
    usuario.email = str(datos.email).strip().lower()
    # Las contraseñas solo pueden cambiarse mediante confirmación por correo.
    return _guardar_usuario(db, usuario)


@router.patch("/cuenta/perfil", response_model=UsuarioResponse)
def actualizar_cuenta_usuario(
    datos: UserUpdateSelf,
    usuario_id: int = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    usuario = _obtener_usuario(db, usuario_id)
    usuario.nombre = datos.nombre
    usuario.email = str(datos.email).strip().lower()
    # Las contraseñas solo pueden cambiarse mediante confirmación por correo.
    return _guardar_usuario(db, usuario)


@router.post(
    "/cambiar-password",
    response_model=PasswordChangeRequest,
    status_code=status.HTTP_201_CREATED,
)
def cambiar_password_request(
    datos: PasswordChangeRequest,
    db: Session = Depends(get_db),
):
    raise HTTPException(status_code=410, detail="Usa el flujo seguro de confirmación por correo.")


@router.post(
    "/confirmar-cambio-password",
    response_model=PasswordChangeConfirmation,
)
def confirmar_cambio_password(
    datos: PasswordChangeConfirmation,
    db: Session = Depends(get_db),
):
    raise HTTPException(status_code=410, detail="Usa el enlace recibido por correo.")


@router.post("/cuenta/solicitar-cambio-contrasena")
def solicitar_cambio_contrasena(
    datos: PasswordChangeRequest,
    usuario_id: int = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    usuario = _obtener_usuario(db, usuario_id)

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()

    pending_name = str(datos.nombre).strip() if datos.nombre and datos.nombre.strip() != usuario.nombre else None
    pending_email = str(datos.email).strip().lower() if datos.email else None

    if pending_email and pending_email != usuario.email:
        existing = db.scalar(select(Usuario).where(func.lower(Usuario.email) == pending_email))
        if existing is not None:
            raise HTTPException(status_code=409, detail="Ese correo electrónico ya está registrado.")
    else:
        pending_email = None

    email_change = pending_email is not None
    password_change = datos.password is not None

    db.execute(delete(PasswordChangeRequestModel).where(PasswordChangeRequestModel.user_id == usuario.id))
    db.add(PasswordChangeRequestModel(
        user_id=usuario.id,
        token_hash=token_hash,
        new_password_hash=hash_password(datos.password) if datos.password else None,
        pending_name=pending_name,
        pending_email=pending_email,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
    ))
    db.commit()

    frontend_url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")
    confirmation_url = f"{frontend_url}/#confirmar-contrasena?token={token}"

    try:
        change_type = "email" if email_change else "password" if password_change else "profile"
        send_password_confirmation(usuario.email, confirmation_url, change_type)
    except Exception as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="No se pudo enviar el correo de confirmación. Configura el servicio SMTP.",
        ) from error

    if datos.email:
        return {"message": "Por favor revisa tu correo actual. Enviamos un enlace para confirmar el cambio de correo."}
    if password_change:
        return {"message": "Por favor revisa tu correo. Enviamos un enlace para confirmar el cambio de contraseña."}
    return {"message": "Por favor revisa tu correo. Enviamos un enlace para confirmar los cambios de tu perfil."}


@router.post("/cuenta/confirmar-cambio-contrasena")
def confirmar_cambio_contrasena(
    datos: PasswordChangeConfirmation,
    db: Session = Depends(get_db),
):
    token_hash = hashlib.sha256(datos.token.encode("utf-8")).hexdigest()
    solicitud = db.scalar(
        select(PasswordChangeRequestModel).where(PasswordChangeRequestModel.token_hash == token_hash)
    )

    if solicitud is None:
        raise HTTPException(status_code=400, detail="El enlace no es válido o ya fue utilizado.")

    expires_at = solicitud.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        db.delete(solicitud)
        db.commit()
        raise HTTPException(status_code=400, detail="El enlace de confirmación ha expirado.")

    usuario = db.get(Usuario, solicitud.user_id)
    if usuario is None:
        db.delete(solicitud)
        db.commit()
        raise HTTPException(status_code=404, detail="La cuenta ya no existe.")

    if solicitud.new_password_hash:
        usuario.password_hash = solicitud.new_password_hash
    if solicitud.pending_name:
        usuario.nombre = solicitud.pending_name
    if solicitud.pending_email:
        usuario.email = solicitud.pending_email
    db.delete(solicitud)
    db.commit()

    return {"message": "Los cambios de seguridad fueron confirmados correctamente."}


@router.post("/recuperar-password")
def recuperar_password(datos: dict, db: Session = Depends(get_db)):
    email = str(datos.get("email", "")).strip().lower()
    usuario = db.scalar(select(Usuario).where(func.lower(Usuario.email) == email))
    if usuario is None:
        return {"message": "Si el correo existe, enviaremos instrucciones de recuperación."}

    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    db.execute(delete(PasswordChangeRequestModel).where(PasswordChangeRequestModel.user_id == usuario.id))
    db.add(PasswordChangeRequestModel(user_id=usuario.id, token_hash=token_hash, expires_at=datetime.now(timezone.utc) + timedelta(minutes=30)))
    db.commit()

    frontend_url = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")
    confirmation_url = f"{frontend_url}/#confirmar-contrasena?token={token}"
    try:
        send_password_confirmation(usuario.email, confirmation_url, "password")
    except Exception:
        raise HTTPException(503, "No se pudo enviar el correo de recuperación.")
    return {"message": "Si el correo existe, enviaremos instrucciones de recuperación."}
