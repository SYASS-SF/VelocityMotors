import os
import smtplib
from email.message import EmailMessage


def send_password_confirmation(
    email: str,
    confirmation_url: str,
    change_type: str = "seguridad",
) -> None:
    host = os.getenv("SMTP_HOST")
    port = int(os.getenv("SMTP_PORT", "587"))
    username = os.getenv("SMTP_USER")
    password = os.getenv("SMTP_PASSWORD")
    sender = os.getenv("SMTP_FROM") or username

    if not host or not username or not password or not sender:
        raise RuntimeError("La configuración SMTP no está completa.")

    subject_by_type = {
        "password": "Confirma el cambio de contraseña - Velocity Motors",
        "email": "Confirma el cambio de correo - Velocity Motors",
        "profile": "Confirma los cambios de tu cuenta - Velocity Motors",
        "seguridad": "Confirma los cambios de seguridad - Velocity Motors",
    }
    heading_by_type = {
        "password": "Cambio de contraseña",
        "email": "Cambio de correo electrónico",
        "profile": "Cambios de tu cuenta",
        "seguridad": "Cambios de seguridad",
    }

    message = EmailMessage()
    message["Subject"] = subject_by_type.get(change_type, subject_by_type["seguridad"])
    message["From"] = sender
    message["To"] = email
    change_heading = heading_by_type.get(change_type, heading_by_type["seguridad"])
    message.set_content(
        "Hola,\n\n"
        f"Recibimos una solicitud de {change_heading.lower()} en Velocity Motors. "
        "Confirma el cambio antes de 30 minutos entrando al siguiente enlace:\n\n"
        f"{confirmation_url}\n\n"
        "Si no solicitaste este cambio, ignora este correo.\n\n"
        "Velocity Motors"
    )

    message.add_alternative(
        f"""
        <html>
          <body style="margin:0;background:#090909;color:#f4f4f4;font-family:Arial,sans-serif;padding:32px">
            <div style="max-width:560px;margin:auto;border:1px solid #303030;border-radius:8px;background:#111;padding:28px">
              <h1 style="color:#ef1515;font-size:20px;margin-top:0">Velocity Motors</h1>
              <p>Recibimos una solicitud de {change_heading.lower()}.</p>
              <p>Confirma el cambio antes de 30 minutos:</p>
              <a href="{confirmation_url}" style="display:inline-block;margin-top:12px;padding:12px 18px;border-radius:4px;background:#ef1515;color:#fff;text-decoration:none;font-weight:bold">Confirmar cambios</a>
              <p style="margin-top:24px;color:#999;font-size:12px">Si no solicitaste este cambio, ignora este correo.</p>
            </div>
          </body>
        </html>
        """,
        subtype="html",
    )

    with smtplib.SMTP(host, port, timeout=15) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.login(username, password)
        smtp.send_message(message)
