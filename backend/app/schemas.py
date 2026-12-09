from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


class AdminLogin(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=256)


class UsuarioCreate(BaseModel):
    nombre: str = Field(min_length=10, max_length=80)
    apellido: str | None = Field(default=None, max_length=40)
    tipo_documento: str | None = Field(default=None, max_length=10)
    documento: str | None = Field(default=None, max_length=15)
    direccion: str | None = Field(default=None, max_length=120)
    telefono: str | None = Field(default=None, max_length=15)
    acepta_datos: bool = False
    email: EmailStr
    password: str = Field(min_length=8)

    @field_validator("nombre")
    @classmethod
    def nombre_no_vacio(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 10:
            raise ValueError("El nombre debe tener al menos 10 caracteres.")
        return value

    @field_validator("email")
    @classmethod
    def normalizar_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("password")
    @classmethod
    def validar_password(cls, value: str) -> str:
        if len(value) < 10:
            raise ValueError("La contraseña debe tener al menos 10 caracteres.")
        if not any(c.isupper() for c in value) or not any(c.islower() for c in value):
            raise ValueError("La contraseña debe incluir mayúsculas y minúsculas.")
        if not any(c.isdigit() for c in value):
            raise ValueError("La contraseña debe incluir al menos un número.")
        if not any(not c.isalnum() for c in value):
            raise ValueError("La contraseña debe incluir un carácter especial.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes.")
        return value

    @model_validator(mode="after")
    def validar_registro(self):
        if not self.acepta_datos:
            raise ValueError("Debes aceptar el tratamiento de datos personales.")
        if self.apellido and self.apellido.lower() in self.password.lower():
            raise ValueError("La contraseña no puede incluir el apellido.")
        if self.nombre and self.nombre.split()[0].lower() in self.password.lower():
            raise ValueError("La contraseña no puede incluir el nombre.")
        if self.documento and not self.documento.isdigit():
            raise ValueError("El documento debe contener solo números.")
        if self.telefono and not self.telefono.replace('+', '').isdigit():
            raise ValueError("El teléfono debe contener solo números.")
        return self


class UsuarioUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=10, max_length=25)
    email: EmailStr | None = None
    password: str | None = Field(default=None, min_length=8)

    @field_validator("nombre")
    @classmethod
    def nombre_no_vacio(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("El nombre no puede ser nulo.")
        value = value.strip()
        if len(value) < 10:
            raise ValueError("El nombre debe tener al menos 10 caracteres.")
        return value

    @field_validator("email")
    @classmethod
    def normalizar_email(cls, value: EmailStr | None) -> str:
        if value is None:
            raise ValueError("El correo no puede ser nulo.")
        return str(value).strip().lower()

    @field_validator("password")
    @classmethod
    def limitar_password_bcrypt(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("La contraseña no puede ser nula.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("La contraseña no puede superar 72 bytes.")
        return value

    @model_validator(mode="after")
    def requiere_algun_campo(self):
        if not self.model_fields_set:
            raise ValueError("Debes enviar al menos un campo para actualizar.")
        return self


class UsuarioResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nombre: str
    email: EmailStr


class UserLogin(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    password: str = Field(min_length=1, max_length=72)


class UserUpdateSelf(BaseModel):
    nombre: str = Field(min_length=10, max_length=25)
    email: EmailStr
    password: str | None = Field(default=None, min_length=8, max_length=72)

    @field_validator("nombre")
    @classmethod
    def validar_nombre(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 10:
            raise ValueError("El nombre debe tener al menos 10 caracteres.")
        return value

    @field_validator("email")
    @classmethod
    def normalizar_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class PasswordChangeRequest(BaseModel):
    password: str | None = Field(default=None, min_length=8, max_length=72)
    nombre: str | None = Field(default=None, min_length=10, max_length=25)
    email: EmailStr | None = None

    @model_validator(mode="after")
    def requiere_cambio_seguro(self):
        if not (self.password or self.nombre or self.email):
            raise ValueError("Debes solicitar al menos un cambio.")
        return self


class PasswordChangeConfirmation(BaseModel):
    token: str = Field(min_length=20, max_length=128)
