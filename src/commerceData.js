import bugatti from './assets/images/bugatti.jpg';
import corvette from './assets/images/corvette.jpg';
import ferrari from './assets/images/ferrari.jpg';
import porsche from './assets/images/Porsche 911.jpg';
import taycan from './assets/images/taycan.jpg';
import mclaren from './assets/images/maclaren.jpg';

export const products = [
  { id: 'p1', name: 'Kit deportivo Velocity', category: 'Accesorios', price: 850000, stock: 8, image: bugatti, short: 'Kit aerodinámico premium con acabado de fibra de carbono.', description: 'Diseño ligero para mejorar la presencia visual y el rendimiento aerodinámico.', features: ['Fibra de carbono', 'Instalación profesional', 'Garantía de 12 meses'], available: true },
  { id: 'p2', name: 'Escape Titan X', category: 'Rendimiento', price: 3200000, stock: 3, image: corvette, short: 'Sistema de escape deportivo con sonido profundo.', description: 'Escape de alta calidad fabricado en acero inoxidable, pensado para potenciar el carácter de tu vehículo.', features: ['Acero inoxidable', 'Diseño deportivo', 'Ajuste personalizado'], available: true },
  { id: 'p3', name: 'Rines Forza 20″', category: 'Rines', price: 4600000, stock: 5, image: ferrari, short: 'Rines forjados de bajo peso y máximo estilo.', description: 'Juego de rines forjados, equilibrados y preparados para modelos deportivos.', features: ['20 pulgadas', 'Forjado ligero', 'Opciones de acabado'], available: true },
  { id: 'p4', name: 'Sistema de telemetría', category: 'Tecnología', price: 1750000, stock: 12, image: porsche, short: 'Monitoreo avanzado de rendimiento y conducción.', description: 'Analiza tiempos, aceleración, temperaturas y recorridos desde una aplicación intuitiva.', features: ['Sensor GPS', 'App móvil', 'Exportación de datos'], available: true },
  { id: 'p5', name: 'Interfaz de conducción EV', category: 'Tecnología', price: 2100000, stock: 4, image: taycan, short: 'Control y visualización inteligente para vehículos eléctricos.', description: 'Panel digital y módulo de gestión de carga compatibles con múltiples plataformas.', features: ['Carga inteligente', 'Panel táctil', 'Actualización OTA'], available: true },
  { id: 'p6', name: 'Set track day', category: 'Rendimiento', price: 980000, stock: 0, image: mclaren, short: 'Equipamiento completo para circuito y preparación.', description: 'Incluye elementos esenciales de seguridad y protección para una jornada en pista.', features: ['Cubre butaca', 'Fundas protectoras', 'Kit de identificación'], available: false },
];

export const services = [
  { id: 's1', name: 'Diagnóstico integral', category: 'Mecánica', price: 180000, image: corvette, description: 'Revisión completa de motor, transmisión, frenos y sistemas electrónicos.', features: ['Inspección digital', 'Informe detallado', 'Estimación de 90 minutos'], conditions: 'Cita previa. El diagnóstico no incluye reparación ni repuestos.' },
  { id: 's2', name: 'Detailing premium', category: 'Estética', price: 650000, image: ferrari, description: 'Lavado profundo, corrección de pintura, protección cerámica y acabado interior.', features: ['Corrección de pintura', 'Protección cerámica', 'Entrega programada'], conditions: 'Duración aproximada de 1 a 2 días según el estado del vehículo.' },
  { id: 's3', name: 'Preparación en pista', category: 'Rendimiento', price: 1250000, image: mclaren, description: 'Ajuste de suspensión, frenos y puesta a punto antes de una jornada deportiva.', features: ['Configuración personalizada', 'Prueba de control', 'Revisión post pista'], conditions: 'Requiere inspección previa y disponibilidad de taller.' },
  { id: 's4', name: 'Transferencia y entrega', category: 'Logística', price: 290000, image: porsche, description: 'Recepción documental, transporte especializado y entrega de vehículo.', features: ['Traslado seguro', 'Seguimiento', 'Entrega en domicilio'], conditions: 'Cobertura dentro del área metropolitana; zonas externas cotizadas por separado.' },
];

export const formatCOP = (value) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
