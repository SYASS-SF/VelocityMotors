import { useEffect, useState } from 'react';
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

const vehicles = [
  { src: bugatti, title: 'Bugatti', description: 'Ingeniería extrema, potencia absoluta y una presencia imposible de ignorar.', alt: 'Automóvil deportivo Bugatti' },
  { src: corvette, title: 'Chevrolet Corvette', description: 'Un icono estadounidense diseñado para dominar cada curva.', alt: 'Automóvil deportivo Chevrolet Corvette' },
  { src: ferrari, title: 'Ferrari', description: 'Diseño italiano y adrenalina pura inspirados en el mundo de la competición.', alt: 'Automóvil deportivo Ferrari' },
  { src: hennessey, title: 'Hennessey', description: 'Rendimiento creado sin límites para pilotos que buscan más.', alt: 'Automóvil deportivo Hennessey' },
  { src: jesko, title: 'Koenigsegg Jesko', description: 'Aerodinámica avanzada y tecnología sueca orientada a la velocidad.', alt: 'Automóvil deportivo Koenigsegg Jesko' },
  { src: mclaren, title: 'McLaren', description: 'Ligereza, precisión y un espíritu de Fórmula 1 en la carretera.', alt: 'Automóvil deportivo McLaren' },
  { src: mustang, title: 'Ford Mustang', description: 'Potencia muscular y una silueta legendaria que representa a los clásicos modernos.', alt: 'Automóvil deportivo Ford Mustang' },
  { src: porsche911, title: 'Porsche 911', description: 'El equilibrio perfecto entre tradición, deportividad y manejo cotidiano.', alt: 'Automóvil deportivo Porsche 911' },
  { src: taycan, title: 'Porsche Taycan', description: 'Rendimiento eléctrico con precisión alemana y diseño contemporáneo.', alt: 'Automóvil eléctrico deportivo Porsche Taycan' },
  { src: testarossa, title: 'Ferrari Testarossa', description: 'Una leyenda de los años ochenta que convirtió el rendimiento en arte.', alt: 'Automóvil clásico Ferrari Testarossa' },
];

export default function Carousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const vehicle = vehicles[activeIndex];

  function showVehicle(index, slideDirection) {
    const nextIndex = (index + vehicles.length) % vehicles.length;
    if (nextIndex === activeIndex) return;

    setPreviousIndex(activeIndex);
    setDirection(slideDirection);
    setActiveIndex(nextIndex);
    setIsTransitioning(true);
  }

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      showVehicle(activeIndex + 1, 1);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [activeIndex]);

  return (
    <section className="carousel" id="galeria" aria-label="Carrusel de vehículos">
      <div className="carousel-heading">
        <p className="eyebrow">Colección exclusiva</p>
        <h1>Máquinas hechas para destacar</h1>
      </div>
      <figure className="photo-card" aria-live="polite">
        <div className="photo-stage">
          {isTransitioning && (
            <img
              className={`slide-out-to-${direction === 1 ? 'left' : 'right'}`}
              src={vehicles[previousIndex].src}
              alt=""
              aria-hidden="true"
            />
          )}
          <img
            key={vehicle.src}
            className={isTransitioning ? `slide-in-from-${direction === 1 ? 'right' : 'left'}` : ''}
            src={vehicle.src}
            alt={vehicle.alt}
            onAnimationEnd={() => setIsTransitioning(false)}
          />
        </div>
        <figcaption>
          <div>
            <h2>{vehicle.title}</h2>
            <p>{vehicle.description}</p>
          </div>
          <span className="photo-count">
            {String(activeIndex + 1).padStart(2, '0')} / {String(vehicles.length).padStart(2, '0')}
          </span>
        </figcaption>
      </figure>

      <div className="carousel-controls">
        <button type="button" aria-label="Vehículo anterior" onClick={() => showVehicle(activeIndex - 1, -1)}>
          ← Anterior
        </button>
        <div className="photo-dots" aria-label="Seleccionar vehículo">
          {vehicles.map((item, index) => (
            <button
              key={item.src}
              className={index === activeIndex ? 'dot active' : 'dot'}
              type="button"
              aria-label={`Mostrar vehículo ${index + 1}: ${item.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => showVehicle(index, index > activeIndex ? 1 : -1)}
            />
          ))}
        </div>
        <button type="button" aria-label="Vehículo siguiente" onClick={() => showVehicle(activeIndex + 1, 1)}>
          Siguiente →
        </button>
      </div>
    </section>
  );
}
