import bugatti from '../assets/images/bugatti.jpg';
import corvette from '../assets/images/corvette.jpg';
import ferrari from '../assets/images/ferrari.jpg';
import hennessey from '../assets/images/Hennessey.jpg';
import jesko from '../assets/images/jesko.jpg';
import mclaren from '../assets/images/maclaren.jpg';
import mustang from '../assets/images/mustang.jpg';
import porsche911 from '../assets/images/Porsche 911.jpg';
import taycan from '../assets/images/taycan.jpg';
import testarossa from '../assets/images/testorosa.jpg';

const events = [
  {
    src: ferrari,
    tag: 'Exhibición',
    title: 'Noche italiana',
    place: 'Plaza Mayor · Medellín',
    date: '15 de diciembre',
    time: '6:00 PM',
  },
  {
    src: mustang,
    tag: 'Car meet',
    title: 'Encuentro muscle',
    place: 'Parque de Bello · Bello',
    date: '21 de diciembre',
    time: '4:30 PM',
  },
  {
    src: porsche911,
    tag: 'Ruta premium',
    title: 'Curvas de Oriente',
    place: 'Punto de salida · El Poblado',
    date: '28 de diciembre',
    time: '7:00 AM',
  },
];

const vehicles = [
  { src: bugatti, brand: 'Bugatti', model: 'Chiron Super Sport', year: '2024', power: '1.578 hp', acceleration: '2.4 s', topSpeed: '440 km/h', drivetrain: 'AWD', description: 'Hipercoche diseñado para alcanzar velocidades extraordinarias sin sacrificar lujo.' },
  { src: corvette, brand: 'Chevrolet', model: 'Corvette Z06', year: '2024', power: '670 hp', acceleration: '2.6 s', topSpeed: '312 km/h', drivetrain: 'RWD', description: 'Motor central, respuesta inmediata y una personalidad exclusivamente deportiva.' },
  { src: ferrari, brand: 'Ferrari', model: '296 GTB', year: '2024', power: '830 hp', acceleration: '2.9 s', topSpeed: '330 km/h', drivetrain: 'RWD', description: 'Un biplaza híbrido que combina tecnología avanzada con la pasión italiana.' },
  { src: hennessey, brand: 'Hennessey', model: 'Venom F5', year: '2024', power: '1.817 hp', acceleration: '2.6 s', topSpeed: '500+ km/h', drivetrain: 'RWD', description: 'Ingeniería estadounidense creada para competir por el máximo rendimiento posible.' },
  { src: jesko, brand: 'Koenigsegg', model: 'Jesko', year: '2024', power: '1.600 hp', acceleration: '2.6 s', topSpeed: '480+ km/h', drivetrain: 'RWD', description: 'Aerodinámica activa y peso ligero para una experiencia cercana a la competición.' },
  { src: mclaren, brand: 'McLaren', model: '750S', year: '2024', power: '740 hp', acceleration: '2.7 s', topSpeed: '332 km/h', drivetrain: 'RWD', description: 'Ligereza, precisión y dirección directa heredada de la experiencia en pista.' },
  { src: mustang, brand: 'Ford', model: 'Mustang Dark Horse', year: '2024', power: '500 hp', acceleration: '4.1 s', topSpeed: '250 km/h', drivetrain: 'RWD', description: 'Potencia V8 y carácter americano para una nueva generación de muscle cars.' },
  { src: porsche911, brand: 'Porsche', model: '911 Carrera GTS', year: '2025', power: '541 hp', acceleration: '3.0 s', topSpeed: '312 km/h', drivetrain: 'AWD', description: 'El deportivo definitivo: rendimiento, precisión y facilidad de conducción diaria.' },
  { src: taycan, brand: 'Porsche', model: 'Taycan Turbo S', year: '2025', power: '938 hp', acceleration: '2.4 s', topSpeed: '260 km/h', drivetrain: 'AWD', description: 'Electrificación, lujo y aceleración instantánea con ingeniería alemana.' },
  { src: testarossa, brand: 'Ferrari', model: 'Testarossa', year: '1988', power: '390 hp', acceleration: '5.2 s', topSpeed: '290 km/h', drivetrain: 'RWD', description: 'Una leyenda clásica que convirtió su motor plano y diseño atrevido en iconos históricos.' },
];

export default function VehicleGallery() {
  return (
    <section className="vehicle-gallery" aria-labelledby="vehicles-title">
      <header className="vehicle-gallery-heading">
        <p className="eyebrow">Velocity Motors</p>
        <h1 id="vehicles-title">Vehículos y eventos</h1>
      </header>

      <div className="events-heading">
        <div>
          <p className="section-kicker">Próximamente</p>
          <h2>Encuentros destacados</h2>
        </div>
        <span>{events.length} eventos</span>
      </div>

      <div className="events-grid">
        {events.map((event) => (
          <article className="event-card" key={event.title}>
            <img src={event.src} alt={event.title} />
            <div className="event-overlay">
              <span className="event-tag">{event.tag}</span>
              <div>
                <h3>{event.title}</h3>
                <p>{event.place}</p>
              </div>
              <div className="event-meta">
                <span>{event.date}</span>
                <span>{event.time}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="vehicles-heading">
        <div>
          <p className="section-kicker">Colección seleccionada</p>
          <h2>Descubre los vehículos</h2>
        </div>
        <span>{vehicles.length} modelos</span>
      </div>

      <div className="vehicle-grid">
        {vehicles.map((vehicle) => (
          <article className="vehicle-card" key={`${vehicle.brand}-${vehicle.model}`}>
            <div className="vehicle-image">
              <img src={vehicle.src} alt={`${vehicle.brand} ${vehicle.model}`} />
              <span className="vehicle-year">{vehicle.year}</span>
            </div>
            <div className="vehicle-card-content">
              <p className="vehicle-brand">{vehicle.brand}</p>
              <h3>{vehicle.model}</h3>
              <p className="vehicle-description">{vehicle.description}</p>
              <dl className="vehicle-specs">
                <div><dt>Potencia</dt><dd>{vehicle.power}</dd></div>
                <div><dt>0–100 km/h</dt><dd>{vehicle.acceleration}</dd></div>
                <div><dt>Velocidad</dt><dd>{vehicle.topSpeed}</dd></div>
                <div><dt>Tracción</dt><dd>{vehicle.drivetrain}</dd></div>
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
