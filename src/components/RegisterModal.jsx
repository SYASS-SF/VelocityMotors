import { useEffect, useState } from 'react';

const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const initial = { nombre:'', apellido:'', tipoDocumento:'CC', documento:'', direccion:'', telefono:'', email:'', password:'', confirmPassword:'', datos:true };

export default function RegisterModal({ open, onClose, onRegistered }) {
  const [values, setValues] = useState(initial);
  const [touched, setTouched] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event) { if (event.key === 'Escape') onClose(); }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose]);

  if (!open) return null;

  const fullName = `${values.nombre} ${values.apellido}`.trim().toLowerCase();
  const errors = {};
  if (!values.nombre.trim()) errors.nombre = 'Los nombres son obligatorios.';
  else if (values.nombre.length > 40) errors.nombre = 'Máximo 40 caracteres.';
  if (!values.apellido.trim()) errors.apellido = 'Los apellidos son obligatorios.';
  else if (values.apellido.length > 40) errors.apellido = 'Máximo 40 caracteres.';
  if (!/^\d{6,15}$/.test(values.documento)) errors.documento = 'Ingresa entre 6 y 15 dígitos.';
  if (!values.direccion.trim()) errors.direccion = 'La dirección es obligatoria.';
  if (!/^\+?\d{7,15}$/.test(values.telefono.trim())) errors.telefono = 'Ingresa un teléfono válido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Escribe un correo válido.';
  const forbiddenNameParts = `${values.nombre} ${values.apellido}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length >= 3);
  const passwordContainsName = forbiddenNameParts.some((part) => values.password.toLowerCase().includes(part));
  const passwordRules = { length: values.password.length >= 10, upper:/[A-Z]/.test(values.password), lower:/[a-z]/.test(values.password), number:/\d/.test(values.password), special:/[^A-Za-z0-9]/.test(values.password), name: !passwordContainsName };
  if (!Object.values(passwordRules).every(Boolean)) errors.password = 'La contraseña no cumple todos los requisitos.';
  if (values.confirmPassword !== values.password || !values.confirmPassword) errors.confirmPassword = 'Las contraseñas deben coincidir.';
  if (!values.datos) errors.datos = 'Debes aceptar el tratamiento de datos.';

  function change(event) { const { name, value, checked, type } = event.target; setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value })); setTouched((current) => ({ ...current, [name]: true })); setMessage(null); }

  async function submit(event) {
    event.preventDefault();
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    if (Object.keys(errors).length) return;
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/usuarios`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ nombre:`${values.nombre.trim()} ${values.apellido.trim()}`, email:values.email.trim(), password:values.password, apellido:values.apellido.trim(), tipo_documento:values.tipoDocumento, documento:values.documento, direccion:values.direccion.trim(), telefono:values.telefono.trim(), acepta_datos:values.datos }) });
      const result = await response.json();
      if (!response.ok) {
        const detail = Array.isArray(result.detail)
          ? result.detail.map((item) => item.msg?.replace(/^Value error, /, '') || 'Revisa los datos ingresados.').join(' ')
          : typeof result.detail === 'string'
            ? result.detail
            : 'No se pudo crear la cuenta.';
        throw new Error(detail);
      }
      setValues(initial); setTouched({}); setMessage({ type:'success', text:'Cuenta creada correctamente. Ahora puedes iniciar sesión.' });
      onRegistered?.(result);
    } catch (error) { setMessage({ type:'error', text:error.message }); }
    finally { setLoading(false); }
  }

  const field = (name, label, type='text', extra={}) => <label className="form-field" key={name}>{label}<input name={name} type={type} value={values[name]} onChange={change} onBlur={() => setTouched((current) => ({ ...current, [name]:true }))} aria-invalid={Boolean(touched[name] && errors[name])} {...extra}/><span className="field-feedback">{touched[name] && errors[name] && <span className="field-error">{errors[name]}</span>}</span></label>;

  return <div className="commerce-modal-backdrop" role="presentation" onMouseDown={onClose}><section className="register-modal" role="dialog" aria-modal="true" aria-label="Crear cuenta" onMouseDown={(event) => event.stopPropagation()}><button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">×</button><div className="register-modal-heading"><p className="section-kicker">Velocity Motors</p><h2>Crear una cuenta</h2></div><form className="registration-form register-modal-form" onSubmit={submit} noValidate>{field('nombre','Nombres','text',{maxLength:40})}{field('apellido','Apellidos','text',{maxLength:40})}<label className="form-field">Tipo de documento<select name="tipoDocumento" value={values.tipoDocumento} onChange={change}><option value="CC">Cédula de ciudadanía</option><option value="CE">Cédula de extranjería</option><option value="TI">Tarjeta de identidad</option><option value="PAS">Pasaporte</option></select></label>{field('documento','Número de documento','text',{inputMode:'numeric', maxLength:15})}{field('direccion','Dirección','text',{maxLength:120})}{field('telefono','Teléfono','tel',{maxLength:15})}{field('email','Correo electrónico','email',{maxLength:254})}{field('password','Contraseña','password',{maxLength:72})}<div className="password-checklist"><span className={passwordRules.length?'valid':'invalid'}>10 caracteres</span><span className={passwordRules.upper?'valid':'invalid'}>Mayúscula</span><span className={passwordRules.lower?'valid':'invalid'}>Minúscula</span><span className={passwordRules.number?'valid':'invalid'}>Número</span><span className={passwordRules.special?'valid':'invalid'}>Caracter especial</span><span className={passwordRules.name?'valid':'invalid'}>Sin nombre/apellido</span></div>{field('confirmPassword','Confirmar contraseña','password',{maxLength:72})}<label className="data-consent"><input name="datos" type="checkbox" checked={values.datos} onChange={change}/><span>He leído y acepto la autorización para el tratamiento de datos personales.</span></label>{touched.datos && errors.datos && <span className="field-error">{errors.datos}</span>}<button className="registration-submit register-modal-submit" type="submit" disabled={loading}>{loading?'Creando cuenta…':'Crear cuenta'}</button>{message && <p className={`form-message ${message.type}`}>{message.text}</p>}</form></section></div>;
}
