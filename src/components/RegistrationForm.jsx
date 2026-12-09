import { useState } from 'react';

const initialValues = {
  nombre: '',
  email: '',
  password: '',
  confirmPassword: '',
  aceptaDatos: false,
};

function validate(values) {
  const errors = {};
  const nombre = values.nombre.trim();

  if (nombre.length < 10) {
    errors.nombre = 'El nombre debe tener al menos 10 caracteres.';
  } else if (nombre.length > 25) {
    errors.nombre = 'El nombre no puede superar 25 caracteres.';
  }

  if (!values.email.trim()) {
    errors.email = 'El correo electrónico es obligatorio.';
  } else if (values.email.trim().length > 254) {
    errors.email = 'El correo no puede superar 254 caracteres.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Escribe un correo electrónico válido.';
  }

  if (!values.password) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (values.password.length < 10) {
    errors.password = 'La contraseña debe tener al menos 10 caracteres.';
  } else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password)) {
    errors.password = 'La contraseña debe incluir mayúsculas y minúsculas.';
  } else if (!/\d/.test(values.password)) {
    errors.password = 'La contraseña debe incluir al menos un número.';
  } else if (!/[^A-Za-z0-9]/.test(values.password)) {
    errors.password = 'La contraseña debe incluir al menos un carácter especial.';
  } else if (new TextEncoder().encode(values.password).length > 72) {
    errors.password = 'La contraseña no puede superar 72 bytes.';
  } else {
    const nameParts = nombre.toLowerCase().split(/[^a-z0-9]+/).filter((part) => part.length >= 3);
    if (nameParts.some((part) => values.password.toLowerCase().includes(part))) {
      errors.password = 'La contraseña no puede incluir tu nombre.';
    }
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas deben coincidir.';
  }

  if (!values.aceptaDatos) {
    errors.aceptaDatos = 'Debes aceptar el tratamiento de datos personales.';
  }

  return errors;
}

export default function RegistrationForm({ token }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errors = validate(values);

  function handleChange(event) {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setTouched((current) => ({ ...current, [name]: true }));
    setMessage(null);
  }

  function handleBlur(event) {
    setTouched((current) => ({ ...current, [event.target.name]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setTouched({
      nombre: true,
      email: true,
      password: true,
      confirmPassword: true,
      aceptaDatos: true,
    });

    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${apiUrl}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: values.nombre.trim(),
          email: values.email.trim(),
          password: values.password,
          acepta_datos: values.aceptaDatos,
          apellido: '',
          tipo_documento: 'CC',
          documento: '',
          direccion: '',
          telefono: '',
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        const detail = Array.isArray(result.detail)
          ? result.detail
              .map((item) => item.msg?.replace(/^Value error, /, '') || 'Revisa los datos ingresados.')
              .join(' ')
          : typeof result.detail === 'string'
            ? result.detail
            : 'Revisa los datos e inténtalo de nuevo.';
        throw new Error(detail);
      }

      setValues(initialValues);
      setTouched({});
      setMessage({ type: 'success', text: `Cuenta creada para ${result.email}.` });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof TypeError
          ? 'No se pudo conectar con el servidor. Comprueba que FastAPI esté en ejecución.'
          : error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const fields = [
    { name: 'nombre', label: 'Nombre completo', type: 'text', autoComplete: 'name', maxLength: 25, minLength: 10 },
    { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email', maxLength: 254 },
    { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password', maxLength: 72, minLength: 10 },
    { name: 'confirmPassword', label: 'Confirmar contraseña', type: 'password', autoComplete: 'new-password', maxLength: 72 },
  ];

  if (token) {
    return (
      <section className="registration registration-blocked" id="registro" aria-labelledby="registration-blocked-title">
        <span className="registration-block-icon" aria-hidden="true">A</span>
        <div>
          <p className="registration-kicker">Sesión administrativa activa</p>
          <h2 id="registration-blocked-title">No puedes crear una cuenta</h2>
          <p className="registration-intro">
            Ya iniciaste sesión como administrador. Desde el panel puedes gestionar las cuentas existentes.
          </p>
          <a className="registration-admin-link" href="#administracion">Ir al panel de administración</a>
        </div>
      </section>
    );
  }

  return (
    <section className="registration" id="registro" aria-labelledby="registration-title">
      <h2 id="registration-title">Crear una cuenta</h2>
      <p className="registration-intro">
        Completa tus datos. La contraseña se protegerá antes de guardarse.
      </p>
      <form className="registration-form" onSubmit={handleSubmit} noValidate>
        {fields.map((field) => {
          const error = touched[field.name] ? errors[field.name] : null;
          const errorId = `${field.name}-error`;

          return (
            <label className="form-field" key={field.name} htmlFor={field.name}>
              {field.label}
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                value={values[field.name]}
                onChange={handleChange}
                onBlur={handleBlur}
                minLength={field.minLength}
                maxLength={field.maxLength}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                required
              />
              <span className="field-feedback">
                {error && <span className="field-error" id={errorId}>{error}</span>}
              </span>
            </label>
          );
        })}
        <label className="data-consent-card" htmlFor="aceptaDatos">
          <input
            id="aceptaDatos"
            name="aceptaDatos"
            type="checkbox"
            checked={values.aceptaDatos}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.aceptaDatos && errors.aceptaDatos)}
            aria-describedby={errors.aceptaDatos ? 'aceptaDatos-error' : undefined}
            required
          />
          <span className="data-consent-copy">
            <strong>Tratamiento de datos personales</strong>
            <small>Acepto el uso autorizado de mis datos para crear y administrar mi cuenta.</small>
          </span>
          {touched.aceptaDatos && errors.aceptaDatos && (
            <span className="field-error" id="aceptaDatos-error">{errors.aceptaDatos}</span>
          )}
        </label>
        <button className="registration-submit" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creando cuenta…' : 'Registrarme'}
        </button>
        {message && (
          <p className={`form-message ${message.type}`} role="status">
            {message.text}
          </p>
        )}
      </form>
    </section>
  );
}
