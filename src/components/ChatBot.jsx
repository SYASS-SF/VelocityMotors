import { useState } from 'react';

const quickReplies = ['Productos disponibles', 'Servicios ofrecidos', 'Métodos de pago', 'Horarios de atención', 'Estado de mi pedido'];

function getResponse(question) {
  const text = question.toLowerCase();
  if (text.includes('producto') || text.includes('catálogo')) return 'Tenemos accesorios, rines, tecnología y componentes de rendimiento. Consulta el catálogo en “Productos”.';
  if (text.includes('servicio')) return 'Ofrecemos diagnóstico integral, detailing premium, preparación en pista y entrega especializada. Visita “Servicios”.';
  if (text.includes('pago') || text.includes('pagar')) return 'Aceptamos pagos con tarjeta, PSE y otros métodos habilitados por Wompi en ambiente seguro de pruebas.';
  if (text.includes('horario')) return 'Atendemos de lunes a sábado, de 8:00 a.m. a 6:00 p.m. En domingos atendemos con cita previa.';
  if (text.includes('pedido') || text.includes('compra')) return 'Para consultar tu pedido debes iniciar sesión en “Mi cuenta”. Allí podrás ver tu historial y estado.';
  if (text.includes('ubicación') || text.includes('dirección') || text.includes('donde')) return 'Estamos en Medellín, Antioquia. Usa la sección de ubicación en el pie de página.';
  if (text.includes('contacto') || text.includes('correo')) return 'Puedes escribirnos a velocitymotors@email.com o llamarnos al +57 300 000 0000.';
  return 'No encontré una respuesta exacta. Puedes preguntarme por productos, servicios, precios, pagos, horarios, ubicación o pedidos.';
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([{ role: 'bot', text: '¡Hola! Soy el asistente de Velocity Motors. ¿En qué puedo ayudarte?' }]);

  function send(text) {
    const question = text.trim();
    if (!question) return;
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setInput(''); setTyping(true);
    window.setTimeout(() => { setMessages((current) => [...current, { role: 'bot', text: getResponse(question) }]); setTyping(false); }, 500);
  }

  function submit(event) { event.preventDefault(); send(input); }

  return <div className="chatbot"><button type="button" className="chatbot-toggle" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Cerrar chat' : 'Abrir chat'}>{open ? '×' : 'V'}</button>{open && <aside className="chatbot-window" aria-label="Asistente virtual"><header><div><span className="chatbot-status" /><strong>Asistente Velocity</strong></div><button type="button" onClick={() => setMessages([{ role: 'bot', text: 'Conversación reiniciada. ¿Cómo puedo ayudarte?' }])}>Reiniciar</button></header><div className="chatbot-messages">{messages.map((message, index) => <p key={index} className={`chat-message ${message.role}`}>{message.text}</p>)}{typing && <p className="chat-message bot typing"><i /><i /><i /></p>}</div><div className="chatbot-options">{quickReplies.map((reply) => <button type="button" key={reply} onClick={() => send(reply)}>{reply}</button>)}</div><form onSubmit={submit}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Escribe tu pregunta" aria-label="Mensaje" /><button type="submit">Enviar</button></form></aside>}</div>;
}
