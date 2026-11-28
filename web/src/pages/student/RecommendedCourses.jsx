import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Button from '../../components/Button.jsx';
import CourseCover from '../../components/CourseCover.jsx';

const niveles = {
  basico: 'Básico',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

export default function RecommendedCourses({ cursos }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ previous: false, next: false });

  useEffect(() => {
    const track = trackRef.current;

    function updateEdges() {
      const previous = track.scrollLeft > 2;
      const next = track.scrollLeft + track.clientWidth < track.scrollWidth - 2;
      setEdges((current) => current.previous === previous && current.next === next
        ? current
        : { previous, next });
    }

    updateEdges();
    track.addEventListener('scroll', updateEdges, { passive: true });
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    return () => {
      track.removeEventListener('scroll', updateEdges);
      observer.disconnect();
    };
  }, [cursos]);

  function move(direction) {
    const track = trackRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  return (
    <div className="relative">
      <ul
        id="recommended-course-track"
        ref={trackRef}
        aria-label="Cursos recomendados"
        tabIndex={0}
        className="grid snap-x snap-mandatory auto-cols-[86%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain rounded-card pb-2 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:auto-cols-[calc((100%_-_1rem)/2)] lg:auto-cols-[calc((100%_-_2rem)/3)] xl:auto-cols-[calc((100%_-_3rem)/4)]"
      >
        {cursos.map((curso) => (
          <li key={curso.id} className="min-w-0 snap-start">
            <article className="flex h-full flex-col rounded-card border border-outline bg-surface p-3.5">
              <CourseCover portada={curso.portada} className="aspect-video rounded-control">
                {curso.categoria && (
                  <span className="absolute left-2 top-2 rounded-md bg-surface px-2 py-1 text-label-sm font-semibold text-primary">
                    {curso.categoria}
                  </span>
                )}
              </CourseCover>

              <h3 className="mt-3 break-words text-headline-sm leading-snug text-secondary">
                {curso.titulo}
              </h3>
              {curso.instructor?.nombre && (
                <p className="mt-1 text-body-sm text-on-surface-variant">
                  {curso.instructor.nombre}
                </p>
              )}
              {curso.descripcion && (
                <p className="mt-2 line-clamp-2 text-body-sm text-on-surface-variant">
                  {curso.descripcion}
                </p>
              )}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                {niveles[curso.nivel] && (
                  <span className="rounded-md border border-outline px-2 py-1 text-label-sm text-on-surface-variant">
                    {niveles[curso.nivel]}
                  </span>
                )}
                <Button
                  as={Link}
                  to={`/catalog/${curso.id}`}
                  aria-label={`Ver curso: ${curso.titulo}`}
                  variant="soft"
                  size="sm"
                  className="ml-auto"
                >
                  Ver curso
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {(edges.previous || edges.next) && (
        <div className="mt-2 flex justify-end gap-2">
          <Button
            variant="secondary"
            shape="pill"
            icon="chevron_left"
            aria-label="Ver recomendaciones anteriores"
            aria-controls="recommended-course-track"
            disabled={!edges.previous}
            onClick={() => move(-1)}
            className="w-11"
          />
          <Button
            variant="secondary"
            shape="pill"
            icon="chevron_right"
            aria-label="Ver más recomendaciones"
            aria-controls="recommended-course-track"
            disabled={!edges.next}
            onClick={() => move(1)}
            className="w-11"
          />
        </div>
      )}
    </div>
  );
}
