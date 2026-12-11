import { useEffect, useRef, useState } from 'react';
import { products, services, formatCOP } from '../commerceData.js';

const baseReplies = [
  '¿Qué productos tienes?',
  '¿Qué servicios ofrecen?',
  'Métodos de pago',
  'Horarios de atención',
  'Estado de mi pedido',
];

const pageNames = {
  '#inicio': 'Inicio',
  '#galeria': 'Vehículos',
  '#productos': 'Productos',
  '#servicios': 'Servicios',
  '#carrito': 'Carrito',
  '#checkout': 'Checkout',
  '#usuario-panel': 'Mi cuenta',
  '#administracion': 'Administración',
  '#quienes-somos': 'Quiénes somos',
  '#contacto': 'Contacto',
};

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function getContextReply(question, page) {
  const text = normalize(question);
  const pageName = pageNames[page] || 'la página actual';

  if (/hola|buenas|saludos|hey/.test(text)) {
    return `¡Hola! Estoy listo para ayudarte desde ${pageName}. Puedes preguntarme por productos, servicios, pagos, pedidos o cómo usar esta sección.`;
  }

  if (/gracias|muchas gracias|perfecto|excelente/.test(text)) {
    return 'Con gusto. Si necesitas algo más, dime qué parte de la tienda quieres consultar.';
  }

  if (/precio|cuanto cuesta|cuánto cuesta|costos?/.test(text)) {
    if (page === '#productos') {
      const prices = products.map((item) => `${item.name}: ${formatCOP(item.price)}`).slice(0, 4).join(' · ');
      return `Estos son algunos precios disponibles: ${prices}. ¿Quieres conocer las características de uno específico?`;
    }
    if (page === '#servicios') {
      const prices = services.map((item) => `${item.name}: ${formatCOP(item.price)}`).join(' · ');
      return `Precios actuales de nuestros servicios: ${prices}.`;
    }
  }

  if (/producto|catalogo|accesorio|rin|escape|telemetria/.test(text)) {
    if (/agregar|carrito|comprar/.test(text)) {
      return 'Para agregar un producto, abre su detalle, selecciona la cantidad y presiona “Agregar al carrito”. Puedes revisar el pedido desde el botón Carrito.';
    }

    const found = products.find((item) => normalize(item.name).includes(text) || text.includes(normalize(item.name)));
    if (found) {
      return `${found.name}: ${found.description} Precio ${formatCOP(found.price)}. ${found.available ? `Hay ${found.stock} unidades disponibles.` : 'Actualmente está agotado.'} Puedes consultar el detalle desde el catálogo.`;
    }

    const available = products.filter((item) => item.available);
    return `Tenemos ${available.length} productos disponibles. Algunos destacados son ${available.slice(0, 3).map((item) => item.name).join(', ')}. Puedes buscarlos y filtrarlos en “Productos”.`;
  }

  if (/servicio|diagnostico|detail|pista|entrega|contratar|agendar|cita/.test(text)) {
    const found = services.find((item) => text.includes(normalize(item.name)));
    if (found) {
      return `${found.name}: ${found.description} Tiene un valor de ${formatCOP(found.price)}. Condiciones: ${found.conditions}`;
    }
    return `Ofrecemos ${services.map((item) => item.name).join(', ')}. Abre “Servicios” para consultar características y solicitar una contratación.`;
  }

  if (/pago|pagar|tarjeta|pse|nequi|wompi|reembolso/.test(text)) {
    return 'Puedes pagar con tarjeta, PSE, Nequi y otros métodos habilitados por Wompi. El proceso cuenta con estados de pendiente, aprobada, rechazada y cancelada.';
  }

  if (/horario|hora|abierto|atienden|atencion/.test(text)) {
    return 'Atendemos de lunes a sábado de 8:00 a. m. a 6:00 p. m. Los domingos atendemos con cita previa.';
  }

  if (/pedido|compra|estado|envio|entrega/.test(text)) {
    return 'Para ver tus pedidos, inicia sesión en “Mi cuenta”. Allí encontrarás el número, productos, total, fecha y estados del pedido y del pago.';
  }

  if (/ubicacion|direccion|donde estan|donde queda|bello|medellin/.test(text)) {
    return 'Estamos en Bello, Medellín, Colombia. La ubicación exacta y el mapa están disponibles en el pie de página y en “Contacto”.';
  }

  if (/contacto|correo|telefono|llamar|whatsapp/.test(text)) {
    return 'Puedes escribir a contacto@velocitymotors.com, llamar al +57 300 000 0000 o usar el botón verde de WhatsApp para comunicarte directamente.';
  }

  if (/quienes|empresa|sobre nosotros|historia/.test(text)) {
    return 'Somos Velocity Motors, una empresa apasionada por los automóviles deportivos y los servicios especializados. Puedes conocer nuestra historia en “Quiénes somos”.';
  }

  if (/como|ayuda|navegar|usar|esta pagina|esta seccion/.test(text)) {
    if (page === '#productos') return 'Estás en Productos. Puedes buscar por nombre, filtrar por categoría, abrir “Ver detalle” y agregar cantidades al carrito.';
    if (page === '#servicios') return 'Estás en Servicios. Selecciona “Consultar servicio” para ver características y condiciones antes de solicitarlo.';
    if (page === '#carrito') return 'Estás en el Carrito. Puedes aumentar o disminuir cantidades, eliminar productos y continuar hacia Finalizar compra.';
    if (page === '#checkout') return 'Estás en Checkout. Completa los datos del cliente y entrega, revisa el resumen y continúa al pago.';
    if (page === '#usuario-panel') return 'Estás en Mi cuenta. Puedes actualizar tu perfil, revisar preferencias y consultar el estado de tus pedidos.';
    if (page === '#galeria') return 'Estás en Vehículos. Puedes explorar eventos y conocer los modelos destacados de la colección.';
  }

  if (text.length < 3) {
    return 'Cuéntame un poco más. ¿Buscas información sobre productos, servicios, pagos, pedidos, horarios o contacto?';
  }

  const sectionSuggestion = page === '#productos'
    ? 'Puedes consultar el catálogo, comparar precios o abrir el detalle de algún producto.'
    : page === '#servicios'
      ? 'Puedes revisar los servicios disponibles, sus condiciones y solicitar una contratación.'
      : page === '#carrito'
        ? 'Puedes revisar cantidades, subtotal, costos adicionales y continuar al checkout.'
        : page === '#checkout'
          ? 'Puedes completar tus datos de entrega y elegir un método de pago.'
          : 'Puedes explorar Productos, Servicios, Checkout, Mi cuenta o contactar a nuestro equipo.';

  return `Entiendo que buscas información relacionada con “${question.trim()}”. ${sectionSuggestion} Si me indicas si necesitas un producto, servicio, precio, pago, pedido o ubicación, te doy una respuesta más específica.`;
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [page, setPage] = useState(window.location.hash || '#inicio');
  const [messages, setMessages] = useState(() => [{
    role: 'bot',
    text: '¡Hola! Soy el asistente de Velocity Motors. ¿En qué puedo ayudarte?',
  }]);
  const messagesRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const updatePage = () => setPage(window.location.hash || '#inicio');
    window.addEventListener('hashchange', updatePage);
    return () => window.removeEventListener('hashchange', updatePage);
  }, []);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, typing, open]);

  useEffect(() => () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
  }, []);

  function send(text) {
    const question = text.trim();
    if (!question || typing) return;

    setMessages((current) => [...current, { role: 'user', text: question }]);
    setInput('');
    setTyping(true);

    timeoutRef.current = window.setTimeout(() => {
      const response = getContextReply(question, page);
      setMessages((current) => [...current, { role: 'bot', text: response }]);
      setTyping(false);
    }, 520);
  }

  function submit(event) {
    event.preventDefault();
    send(input);
  }

  function resetConversation() {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    setTyping(false);
    setMessages([{ role: 'bot', text: `Conversación reiniciada. Ahora estamos en ${pageNames[page] || 'la página actual'}. ¿Qué deseas consultar?` }]);
  }

  const quickReplies = page === '#productos'
    ? ['¿Qué productos disponibles hay?', '¿Cuál tiene el mejor precio?', '¿Cómo agrego al carrito?', 'Métodos de pago']
    : page === '#servicios'
      ? ['¿Qué servicios ofrecen?', '¿Cuánto cuesta el diagnóstico?', '¿Cómo contrato un servicio?', 'Horarios de atención']
      : page === '#usuario-panel'
        ? ['¿Cómo veo mis pedidos?', '¿Cómo cambio mi perfil?', 'Estado de mi pedido', 'Contacto']
        : baseReplies;

  return (
    <div className="chatbot">
      <button type="button" className="chatbot-toggle" onClick={() => setOpen((value) => !value)} aria-label={open ? 'Cerrar chat' : 'Abrir chat'}>
        {open ? '×' : 'V'}
      </button>

      {open && (
        <aside className="chatbot-window" aria-label="Asistente virtual">
          <header>
            <div>
              <span className="chatbot-status" />
              <strong>Asistente Velocity</strong>
            </div>
            <button type="button" onClick={resetConversation}>Reiniciar</button>
          </header>

          <div className="chatbot-context"><span /> Consultando {pageNames[page] || 'la página actual'}</div>

          <div className="chatbot-messages" ref={messagesRef}>
            {messages.map((message, index) => (
              <p key={`${message.role}-${index}`} className={`chat-message ${message.role}`}>{message.text}</p>
            ))}
            {typing && <p className="chat-message bot typing" aria-label="El asistente está escribiendo"><i /><i /><i /></p>}
          </div>

          <div className="chatbot-options">
            {quickReplies.map((reply) => (
              <button type="button" key={reply} onClick={() => send(reply)} disabled={typing}>{reply}</button>
            ))}
          </div>

          <form onSubmit={submit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Escribe tu pregunta"
              aria-label="Mensaje"
              disabled={typing}
            />
            <button type="submit" disabled={typing || !input.trim()}>Enviar</button>
          </form>
        </aside>
      )}
    </div>
  );
}
