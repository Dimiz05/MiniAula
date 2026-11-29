import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import Alert from '../../components/Alert.jsx';
import Button from '../../components/Button.jsx';
import CourseCover from '../../components/CourseCover.jsx';
import CoursePagination from '../../components/CoursePagination.jsx';
import Icon from '../../components/Icon.jsx';
import { listarCursos, sugerirCursos } from '../../services/CursoService.js';
import {
  construirParamsCatalogo,
  paginaDentroDeRango,
} from '../../utils/catalogParams.js';
import { COURSES_PER_PAGE } from '../../utils/coursePagination.js';

const courseGrid = 'grid gap-5 sm:gap-6 min-[560px]:grid-cols-2 lg:grid-cols-3';

const CATEGORIAS = [
  { value: '', label: 'Todas' },
  { value: 'Programación', label: 'Programación' },
  { value: 'Diseño', label: 'Diseño' },
  { value: 'Idiomas', label: 'Idiomas' },
];

const NIVELES = {
  basico: { label: 'Principiante', dot: 'bg-success' },
  intermedio: { label: 'Intermedio', dot: 'bg-warning' },
  avanzado: { label: 'Avanzado', dot: 'bg-error' },
};

const FILTROS_NIVEL = [
  { value: '', label: 'Todos' },
  { value: 'basico', label: 'Básico' },
  { value: 'intermedio', label: 'Intermedio' },
  { value: 'avanzado', label: 'Avanzado' },
];

const ICONO_CATEGORIA = {
  Programación: 'code',
  Diseño: 'palette',
  Idiomas: 'translate',
};

function nivelInfo(nivel) {
  return NIVELES[nivel] ?? { label: nivel ?? 'Sin nivel', dot: 'bg-on-surface-variant/50' };
}

function parsePage(value) {
  const parsed = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

function CatalogFilterGroup({ label, name, options, value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-headline-sm text-secondary">{label}</legend>
      <div className="mt-2 space-y-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-2 text-body-sm text-secondary hover:bg-surface"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="h-4 w-4 shrink-0 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const search = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const nivelParam = searchParams.get('nivel');
  const nivel = Object.hasOwn(NIVELES, nivelParam) ? nivelParam : '';
  const page = parsePage(searchParams.get('page'));

  const [cursos, setCursos] = useState([]);
  const [paginacion, setPaginacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchInput, setSearchInput] = useState(search);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState({ categoria, nivel });
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsResult, setSuggestionsResult] = useState(null);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [retryKey, setRetryKey] = useState(0);
  const searchRef = useRef(null);
  const filtersButtonRef = useRef(null);
  const resultsHeadingRef = useRef(null);
  const suggestionListId = 'catalog-search-suggestions';
  const suggestionQuery = searchInput.trim();
  const showSuggestions = suggestionsOpen && suggestionQuery.length >= 2;
  const currentSuggestions = suggestionsResult?.query === suggestionQuery
    && suggestionsResult.categoria === categoria
    && suggestionsResult.nivel === nivel ? suggestionsResult : null;
  const suggestions = currentSuggestions?.courses ?? [];
  const activeCourse = suggestions[activeSuggestion];

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    setDraftFilters({ categoria, nivel });
  }, [categoria, nivel]);

  useEffect(() => {
    if (!showSuggestions) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const courses = await sugerirCursos({ q: suggestionQuery, categoria, nivel }, controller.signal);
        if (!controller.signal.aborted) {
          setSuggestionsResult({ query: suggestionQuery, categoria, nivel, courses });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestionsResult({ query: suggestionQuery, categoria, nivel, error: true });
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [showSuggestions, suggestionQuery, categoria, nivel]);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    listarCursos({
      q: search || undefined,
      categoria: categoria || undefined,
      nivel: nivel || undefined,
      page,
      limit: COURSES_PER_PAGE,
    })
      .then((data) => {
        if (!active) {
          return;
        }
        setCursos(Array.isArray(data?.cursos) ? data.cursos : []);
        setPaginacion(data?.paginacion ?? null);
      })
      .catch((err) => {
        if (active) {
          setError(err);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [search, categoria, nivel, page, retryKey]);

  const totalPages = paginacion?.totalPaginas ?? 0;
  const total = paginacion?.total ?? cursos.length;
  const limite = paginacion?.limite ?? COURSES_PER_PAGE;

  // A shared URL can point past the last page once the results are known.
  useEffect(() => {
    if (!loading && !error && totalPages > 0 && page > totalPages) {
      const params = construirParamsCatalogo({
        q: search,
        categoria,
        nivel,
        page: paginaDentroDeRango(page, totalPages),
      });
      setSearchParams(params, { replace: true });
    }
  }, [loading, error, totalPages, page, search, categoria, nivel, setSearchParams]);

  const desde = total === 0 ? 0 : (page - 1) * limite + 1;
  const hasta = Math.min(page * limite, total);
  const hayFiltros = Boolean(search || categoria || nivel);
  const categoriaActiva = CATEGORIAS.find((item) => item.value === categoria);
  const nivelActivo = FILTROS_NIVEL.find((item) => item.value === nivel);

  function actualizarParams(next, { replace = false } = {}) {
    setSearchParams(construirParamsCatalogo(next), { replace });
  }

  function actualizarFiltros({ q = search, categoria: nextCategoria = categoria, nivel: nextLevel = nivel }) {
    actualizarParams({ q, categoria: nextCategoria, nivel: nextLevel });
  }

  function handleSearch(event) {
    event.preventDefault();
    closeSuggestions();
    actualizarFiltros({ q: searchInput.trim() });
  }

  function closeSuggestions() {
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  }

  function openSuggestedCourse(curso) {
    closeSuggestions();
    navigate(`/catalog/${curso.id}`);
  }

  function handleSuggestionKeys(event) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'Escape' && suggestionsOpen) {
      event.preventDefault();
      closeSuggestions();
    } else if (event.key === 'Enter' && showSuggestions && activeCourse) {
      event.preventDefault();
      openSuggestedCourse(activeCourse);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!showSuggestions && suggestionQuery.length >= 2) {
        event.preventDefault();
        setSuggestionsOpen(true);
        return;
      }
      if (!suggestions.length) return;

      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = activeSuggestion < 0
        ? (step > 0 ? 0 : suggestions.length - 1)
        : Math.min(Math.max(activeSuggestion + step, 0), suggestions.length - 1);
      setActiveSuggestion(next);
      document.getElementById(`${suggestionListId}-${suggestions[next].id}`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }

  function handlePage(nextPage) {
    if (nextPage === page) {
      return;
    }

    // Push a history entry so Back/Forward restore the previous page along
    // with the active search and category filters.
    actualizarParams({ q: search, categoria, nivel, page: nextPage });

    if (typeof window === 'undefined') {
      return;
    }

    window.requestAnimationFrame(() => {
      resultsHeadingRef.current?.focus({ preventScroll: true });
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      resultsHeadingRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }

  function limpiarFiltros() {
    actualizarParams({});
    setFiltersOpen(false);
    searchRef.current?.focus();
  }

  function quitarBusqueda() {
    actualizarFiltros({ q: '' });
    searchRef.current?.focus();
  }

  function quitarCategoria() {
    actualizarFiltros({ categoria: '' });
  }

  function limpiarCampoBusqueda() {
    setSearchInput('');
    closeSuggestions();
    if (search) {
      actualizarFiltros({ q: '' });
    }
    searchRef.current?.focus();
  }

  function reintentar() {
    setRetryKey((value) => value + 1);
  }

  const nivelesCatalogo = Object.entries(NIVELES);

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="relative isolate overflow-hidden rounded-panel border border-paper-line bg-background shadow-card">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute -right-20 -top-24 h-60 w-60 rounded-full border border-primary/10" />
          <span className="absolute -right-6 -top-12 h-44 w-44 rounded-full border border-primary/10" />
          <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </div>

        <div className="relative grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8 lg:gap-10 lg:p-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Catálogo abierto
            </span>
            <h1 className="mt-3 text-headline-lg-mobile text-secondary sm:text-display-lg">
              Catálogo de cursos
            </h1>
            <p className="mt-3 max-w-xl text-body-md leading-6 text-on-surface-variant text-pretty sm:text-body-lg sm:leading-7">
              Cursos cortos creados por instructores. Filtra por categoría,
              revisa el nivel y elige tu próxima ruta de aprendizaje.
            </p>
          </div>

          <div className="rounded-card border border-primary/25 bg-surface px-4 py-3 shadow-card">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
              Niveles del catálogo
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {nivelesCatalogo.map(([key, info]) => (
                <li
                  key={key}
                  className="inline-flex items-center gap-1.5 text-body-sm text-on-surface-variant"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${info.dot}`}
                  />
                  {info.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <section
        aria-labelledby="catalog-filters-heading"
        className="rounded-panel border border-outline bg-surface p-4 shadow-card sm:p-5"
      >
        <h2 id="catalog-filters-heading" className="sr-only">
          Buscar y filtrar cursos
        </h2>

        <form role="search" onSubmit={handleSearch} className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative min-w-0 flex-1">
              <label
                htmlFor="catalog-search"
                className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-on-surface-variant"
              >
                Buscar por título
              </label>
              <div className="mt-2 flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant"
                  />
                  <input
                    ref={searchRef}
                    type="search"
                    name="q"
                    id="catalog-search"
                    value={searchInput}
                    onChange={(event) => {
                      setSearchInput(event.target.value);
                      setSuggestionsOpen(true);
                      setActiveSuggestion(-1);
                    }}
                    onFocus={() => setSuggestionsOpen(true)}
                    onBlur={closeSuggestions}
                    onKeyDown={handleSuggestionKeys}
                    placeholder="Ej. React, PostgreSQL, inglés"
                    autoComplete="off"
                    maxLength={120}
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    aria-controls={showSuggestions ? suggestionListId : undefined}
                    aria-activedescendant={showSuggestions && activeCourse
                      ? `${suggestionListId}-${activeCourse.id}`
                      : undefined}
                    className="h-11 w-full rounded-control border border-outline bg-surface pl-11 pr-12 text-body-md text-secondary shadow-control placeholder:text-on-surface-variant/70 transition-colors duration-200 [&::-ms-clear]:hidden [&::-webkit-search-cancel-button]:appearance-none focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={limpiarCampoBusqueda}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-200 hover:bg-surface-variant hover:text-secondary"
                    >
                      <Icon name="close" className="text-[18px]" />
                    </button>
                  )}
                </div>
                <Button
                  type="submit"
                  icon="search"
                  aria-label="Buscar cursos"
                  className="h-11 w-11 shrink-0 px-0 sm:hidden"
                />
              </div>
              {showSuggestions && (
                <div className="static z-20 mt-2 overflow-hidden rounded-panel border border-outline bg-surface p-1 shadow-hover sm:absolute sm:inset-x-0 sm:top-full">
                  <ul
                    id={suggestionListId}
                    role="listbox"
                    aria-label="Cursos sugeridos"
                    aria-busy={!currentSuggestions}
                    className="max-h-72 overflow-y-auto overscroll-contain"
                  >
                    {suggestions.map((curso, index) => (
                      <li
                        key={curso.id}
                        id={`${suggestionListId}-${curso.id}`}
                        role="option"
                        aria-selected={index === activeSuggestion}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => openSuggestedCourse(curso)}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 py-2 hover:bg-surface-variant ${index === activeSuggestion ? 'bg-surface-variant' : ''}`}
                      >
                        <CourseCover
                          portada={curso.portada}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-control"
                          iconClassName="text-[18px]"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-label-md font-semibold text-secondary">
                            {curso.titulo}
                          </span>
                          {curso.instructor?.nombre && (
                            <span className="block truncate text-label-sm text-on-surface-variant">
                              {curso.instructor.nombre}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {suggestions.length === 0 && (
                    <p role="status" className="px-3 py-2 text-body-sm text-on-surface-variant">
                      {!currentSuggestions && 'Buscando cursos…'}
                      {currentSuggestions?.error && 'No pudimos cargar sugerencias.'}
                      {currentSuggestions && !currentSuggestions.error && 'No encontramos cursos con ese título.'}
                    </p>
                  )}
                </div>
              )}
            </div>

            <Button type="submit" icon="search" iconPosition="start" className="shrink-0 max-sm:hidden">
              Buscar
            </Button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-outline-light pt-4">
          <div className="min-w-0 space-y-2">
            <p className="text-label-sm font-semibold text-on-surface-variant">Filtros activos</p>
            {!hayFiltros && <p className="text-body-sm text-on-surface-variant">Ninguno</p>}
            {hayFiltros && (
              <div className="flex flex-wrap items-center gap-2">
                {search && (
                  <button
                    type="button"
                    onClick={quitarBusqueda}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-label-md text-primary transition-colors duration-200 hover:border-primary/50 hover:bg-primary/10"
                  >
                    <Icon name="search" className="text-[14px]" />
                    <span className="max-w-40 truncate">«{search}»</span>
                    <Icon name="close" className="text-[14px]" />
                    <span className="sr-only">Quitar filtro de búsqueda</span>
                  </button>
                )}
                {categoriaActiva && categoriaActiva.value && (
                  <button
                    type="button"
                    onClick={quitarCategoria}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-label-md text-primary transition-colors duration-200 hover:border-primary/50 hover:bg-primary/10"
                  >
                    <Icon name="label" className="text-[14px]" />
                    {categoriaActiva.label}
                    <Icon name="close" className="text-[14px]" />
                    <span className="sr-only">Quitar filtro de categoría</span>
                  </button>
                )}
                {nivel && (
                  <button
                    type="button"
                    onClick={() => actualizarFiltros({ nivel: '' })}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/25 bg-primary/[0.06] px-3 py-1 text-label-md text-primary transition-colors duration-200 hover:border-primary/50 hover:bg-primary/10"
                  >
                    {nivelActivo.label}
                    <Icon name="close" className="text-[14px]" />
                    <span className="sr-only">Quitar filtro de nivel</span>
                  </button>
                )}
              </div>
            )}
          </div>
          <Button
            ref={filtersButtonRef}
            variant="secondary"
            icon={filtersOpen ? 'expand_less' : 'expand_more'}
            aria-expanded={filtersOpen}
            aria-controls="catalog-advanced-filters"
            onClick={() => {
              if (!filtersOpen) setDraftFilters({ categoria, nivel });
              setFiltersOpen(!filtersOpen);
            }}
          >
            Filtros avanzados
          </Button>
        </div>

        <form
          id="catalog-advanced-filters"
          hidden={!filtersOpen}
          className="mt-4 rounded-control border border-outline-light bg-surface-variant/30 p-4 sm:p-5"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setFiltersOpen(false);
              filtersButtonRef.current?.focus();
            }
          }}
          onSubmit={(event) => {
            event.preventDefault();
            actualizarFiltros(draftFilters);
            setFiltersOpen(false);
            filtersButtonRef.current?.focus();
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
            <CatalogFilterGroup
              label="Categoría"
              name="categoria"
              options={CATEGORIAS}
              value={draftFilters.categoria}
              onChange={(value) => setDraftFilters((draft) => ({ ...draft, categoria: value }))}
            />
            <CatalogFilterGroup
              label="Nivel"
              name="nivel"
              options={FILTROS_NIVEL}
              value={draftFilters.nivel}
              onChange={(value) => setDraftFilters((draft) => ({ ...draft, nivel: value }))}
            />
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-outline-light pt-4">
            <Button variant="secondary" onClick={() => setDraftFilters({ categoria: '', nivel: '' })}>
              Limpiar selección
            </Button>
            <Button type="submit">Aplicar filtros</Button>
          </div>
        </form>
      </section>

      <div className="flex flex-col gap-3 border-b border-paper-line pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            ref={resultsHeadingRef}
            tabIndex={-1}
            className="scroll-mt-28 text-headline-sm text-secondary focus:outline-none"
          >
            {hayFiltros ? 'Resultados de tu búsqueda' : 'Cursos disponibles'}
          </h2>
          <p
            role="status"
            aria-live="polite"
            className="mt-1 text-body-sm text-on-surface-variant tabular-nums"
          >
            {loading
              ? 'Cargando cursos…'
              : total === 0
                ? 'Sin cursos para mostrar'
                : `Mostrando ${desde}–${hasta} de ${total} ${total === 1 ? 'curso' : 'cursos'}`}
          </p>
        </div>
      </div>

      {loading && (
        <section
          aria-hidden="true"
          className={courseGrid}
        >
          {Array.from({ length: COURSES_PER_PAGE }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-panel border border-outline bg-surface shadow-card"
            >
              <div className="h-40 animate-pulse bg-surface-variant motion-reduce:animate-none sm:h-44" />
              <div className="space-y-3 p-5">
                <div className="h-2.5 w-16 animate-pulse rounded-full bg-surface-variant motion-reduce:animate-none" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-surface-variant motion-reduce:animate-none" />
                <div className="h-3 w-full animate-pulse rounded bg-surface-variant motion-reduce:animate-none" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface-variant motion-reduce:animate-none" />
                <div className="mt-6 h-11 animate-pulse rounded-control bg-surface-variant motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </section>
      )}

      {!loading && error && (
        <section className="space-y-3">
          <Alert variant="error" title="No pudimos cargar el catálogo">
            {error.message || 'Revisa tu conexión e inténtalo de nuevo.'}
          </Alert>
          <Button
            variant="secondary"
            icon="refresh"
            iconPosition="start"
            onClick={reintentar}
          >
            Reintentar
          </Button>
        </section>
      )}

      {!loading && !error && cursos.length === 0 && (
        <section className="relative overflow-hidden rounded-panel border border-outline bg-surface px-6 py-12 text-center shadow-card sm:py-16">
          <span
            aria-hidden="true"
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/[0.08] text-primary"
          >
            <Icon name={hayFiltros ? 'search_off' : 'auto_stories'} className="text-[28px]" />
          </span>
          <h2 className="mt-4 text-headline-md text-secondary text-balance">
            {hayFiltros
              ? 'No encontramos cursos con esos filtros'
              : 'Todavía no hay cursos publicados'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-body-md leading-6 text-on-surface-variant text-pretty">
            {hayFiltros
              ? search
                ? `No hay resultados para «${search}» con los filtros seleccionados.`
                : 'No hay cursos con los filtros seleccionados.'
              : 'Los cursos aparecerán aquí en cuanto los instructores los publiquen.'}
          </p>
          {hayFiltros && (
            <Button
              icon="arrow_forward"
              onClick={limpiarFiltros}
              className="mt-6"
            >
              Ver todos los cursos
            </Button>
          )}
        </section>
      )}

      {!loading && !error && cursos.length > 0 && (
        <>
          <section
            aria-label="Listado de cursos"
            className={courseGrid}
          >
            {cursos.map((curso) => {
              const nivel = nivelInfo(curso.nivel);

              return (
                <article
                  key={curso.id}
                  className="flex flex-col overflow-hidden rounded-card border border-outline bg-surface shadow-card transition-[border-color,box-shadow] duration-150 focus-within:border-primary/50 hover:border-primary/40 hover:shadow-hover"
                >
                  <CourseCover
                    portada={curso.portada}
                    alt={`Portada de ${curso.titulo}`}
                    icon={ICONO_CATEGORIA[curso.categoria] ?? 'auto_stories'}
                    className="aspect-video border-b border-outline"
                    gradientClassName="bg-linear-to-br from-brand-mint to-primary"
                    iconClassName="absolute bottom-3 right-4 text-[80px] text-white/20"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full border border-white/10"
                    />
                  </CourseCover>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate rounded-full bg-brand-mint/40 px-2.5 py-1 text-label-sm font-semibold text-secondary">
                        {curso.categoria ?? 'Sin categoría'}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-label-sm text-on-surface-variant">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${nivel.dot}`}
                        />
                        {nivel.label}
                      </span>
                    </div>

                    <h3 className="mt-3 text-balance text-headline-sm leading-snug break-words text-secondary">
                      {curso.titulo}
                    </h3>

                    <p className="mt-2 mb-5 line-clamp-2 text-body-md leading-5 text-on-surface-variant">
                      {curso.descripcion || 'Sin descripción disponible.'}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                          <Icon name="person" className="text-[16px]" />
                        </span>
                        <span className="min-w-0 break-words text-label-md font-semibold text-secondary">
                          {curso.instructor?.nombre ?? 'Por confirmar'}
                        </span>
                      </span>
                      <Link
                        to={`/catalog/${curso.id}`}
                        aria-label={`Ver curso: ${curso.titulo}`}
                        className="inline-flex min-h-11 min-w-28 shrink-0 items-center justify-center rounded-control border border-primary bg-transparent px-3 py-2 text-label-md font-semibold whitespace-nowrap text-primary transition-colors duration-150 hover:bg-brand-mint/35 active:bg-brand-mint/50"
                      >
                        Ver curso
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <CoursePagination page={page} totalPages={totalPages} onPageChange={handlePage} />
        </>
      )}
    </div>
  );
}
