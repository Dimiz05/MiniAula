import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, watch: null, hmr: false },
  appType: 'custom',
});
after(() => vite.close());

const { default: RouterConfig } = await vite.ssrLoadModule('/src/routes/RouterConfig.jsx');
const { AuthProvider } = await vite.ssrLoadModule('/src/hooks/useAuth.jsx');
const session = await vite.ssrLoadModule('/src/services/SessionService.js');
const { MemoryRouter } = await import('react-router');

function createMemoryStorage() {
  const data = new Map();

  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => {
      data.set(key, String(value));
    },
    removeItem: (key) => {
      data.delete(key);
    },
    clear: () => {
      data.clear();
    },
    key: (index) => [...data.keys()][index] ?? null,
    get length() {
      return data.size;
    },
  };
}

const storage = createMemoryStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: storage,
  configurable: true,
  writable: true,
});

beforeEach(() => {
  storage.clear();
});

function render(path) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [path] },
      createElement(AuthProvider, null, createElement(RouterConfig)),
    ),
  );
}

test('shows the learning route panel only to signed-in users', () => {
  assert.doesNotMatch(render('/'), /Tu ruta de aprendizaje/);

  session.writeSession({ token: 'stored-token', usuario: demoUsuario });
  const home = render('/');
  assert.match(home, /Tu ruta de aprendizaje/);
  assert.match(home, /Hola, Carla/);

  session.clearSession();
});

test('the illustrated homepage section addresses prospective and signed-in instructors', (t) => {
  t.after(() => session.clearSession());
  const home = render('/');
  assert.match(home, /id="empezar"/);
  assert.match(home, /learning-cta\.png/);
  assert.match(home, /Quiero enseñar/);
  assert.match(home, /href="\/registro\?rol=instructor"/);
  assert.match(home, /Publica tu curso/);
  assert.doesNotMatch(home, /id="instructors-heading"/);

  session.writeSession({ token: 'stored-token', usuario: demoUsuario });
  assert.doesNotMatch(render('/'), /id="empezar"/);

  session.writeSession({ token: 'stored-token', usuario: { ...demoUsuario, rol: 'instructor' } });
  assert.match(render('/'), /Ir al panel de instructor/);
});

test('shows a themed illustration on each authentication screen', async () => {
  const { default: AuthIllustration } = await vite.ssrLoadModule(
    '/src/components/AuthIllustration.jsx',
  );

  assert.match(render('/login'), /escalones de cursos completados/i);
  assert.match(render('/registro'), /planta de estudiantes aprendiendo/i);
  assert.match(
    renderToStaticMarkup(createElement(AuthIllustration, { variant: 'instructor' })),
    /escenas de enseñanza/i,
  );
});

const demoUsuario = {
  id: 7,
  nombre: 'Carla Méndez',
  email: 'carla.estudiante@miniaula.test',
  rol: 'estudiante',
  creadoEn: '2026-01-15T12:00:00.000Z',
};

test('renders the public home, catalog and not-found routes', () => {
  for (const [path, heading] of [
    ['/', 'Aprende una lección a la vez.'],
    ['/catalog', 'Catálogo de cursos'],
    ['/unknown', 'Página no encontrada'],
  ]) {
    const html = render(path);
    assert.match(html, /aria-label="Navegación principal"/);
    assert.match(html, /<img[^>]*src="\/miniaula-wordmark-green\.png"/);
    assert.match(html, new RegExp(`<h1[^>]*>${heading}</h1>`));
  }
});

test('only the homepage places navigation over a fullscreen hero', () => {
  const home = render('/');
  const catalog = render('/catalog');
  assert.match(home, /<header class="[^"]*fixed[^"]*backdrop-blur/);
  assert.match(home, /<section[^>]*id="home-hero"[^>]*min-h-svh/);
  assert.match(catalog, /<header class="sticky/);
  assert.doesNotMatch(catalog, /id="home-hero"/);
});

test('the catalog shows active filters and preselects them in the collapsed filter panel', () => {
  const html = render('/catalog?categoria=Dise%C3%B1o&nivel=avanzado');
  assert.match(html, /Filtros activos/);
  assert.match(html, /aria-expanded="false" aria-controls="catalog-advanced-filters"/);
  assert.match(html, /id="catalog-advanced-filters" hidden=""/);
  assert.match(html, /name="categoria" checked="" value="Diseño"/);
  assert.match(html, /name="nivel" checked="" value="avanzado"/);
  assert.match(html, /Aplicar filtros/);
});

test('renders the login and registration screens with their forms', () => {
  const login = render('/login');
  assert.match(login, /<h1[^>]*>¡Qué bueno tenerte de vuelta!<\/h1>/);
  assert.match(login, /name="email"/);
  assert.match(login, /name="password"/);
  assert.match(login, /Iniciar sesión/);
  assert.match(login, /href="\/registro"/);

  const register = render('/registro');
  assert.match(register, /<h1[^>]*>Crea tu cuenta<\/h1>/);
  assert.match(register, /value="estudiante"/);
  assert.match(register, /value="instructor"/);
  assert.match(register, /name="confirmPassword"/);
  assert.match(register, /href="\/login"/);
});

test('registration preselects instructor only when requested by the teaching link', () => {
  assert.match(render('/registro?rol=instructor'), /name="rol" checked="" value="instructor"/);
  assert.match(render('/registro'), /name="rol" checked="" value="estudiante"/);
  assert.match(render('/registro?rol=otro'), /name="rol" checked="" value="estudiante"/);
});

test('keeps a stored session across a reload and shows the profile', () => {
  session.writeSession({ token: 'stored-token', usuario: demoUsuario });

  const html = render('/perfil');
  assert.match(html, /Datos personales/);
  assert.match(html, /Carla Méndez/);
  assert.match(html, /carla\.estudiante@miniaula\.test/);
  assert.match(html, /Miembro desde/);
  assert.match(html, /Cerrar sesión/);
  assert.match(html, /name="nombre"/);
  assert.match(html, /Ir al panel principal/);
  assert.match(html, /<a[^>]*href="\/panel"[^>]*>(?:(?!<\/a>)[\s\S])*Ir al panel principal/);
});

test('does not render the profile without a session', () => {
  const html = render('/perfil');
  assert.doesNotMatch(html, /Datos personales/);
  assert.match(html, /aria-label="Navegación principal"/);
});

test('ignores a malformed stored session', () => {
  storage.setItem(
    session.SESSION_STORAGE_KEY,
    JSON.stringify({ token: '', usuario: { rol: 'admin' } }),
  );

  const html = render('/perfil');
  assert.doesNotMatch(html, /Datos personales/);
});

test('only instructors see course management routes and navigation', () => {
  const paths = [
    '/instructor/cursos',
    '/instructor/cursos/nuevo',
    '/instructor/cursos/7/editar',
    '/instructor/analiticas',
  ];
  for (const usuario of [null, demoUsuario]) {
    if (usuario) session.writeSession({ token: 'stored-token', usuario });
    for (const path of paths) {
      assert.doesNotMatch(
        render(path),
        /Nuevo curso|Cargando curso|name="titulo"|href="\/instructor\/cursos"|Analíticas detalladas/,
      );
    }
  }

  session.writeSession({ token: 'stored-token', usuario: { ...demoUsuario, rol: 'instructor' } });
  assert.match(render(paths[0]), /Cargando tus cursos/);
  const perfil = render('/perfil');
  assert.match(perfil, /Ir al panel principal/);
  assert.match(perfil, /<a[^>]*href="\/instructor\/cursos"[^>]*>(?:(?!<\/a>)[\s\S])*Ir al panel principal/);
  const nuevo = render(paths[1]);
  assert.match(nuevo, /Nuevo curso/);
  assert.match(nuevo, /Borrador/);
  assert.match(nuevo, /name="titulo"/);
  const editar = render(paths[2]);
  assert.match(editar, /Cargando curso/);
  assert.doesNotMatch(editar, /name="titulo"/);
});

test('instructor navigation shows the three management links and analytics route', () => {
  session.writeSession({ token: 'stored-token', usuario: { ...demoUsuario, rol: 'instructor' } });
  const panel = render('/instructor/cursos');
  assert.match(panel, /aria-label="MiniAula para instructores"[^>]*><img[^>]*src="\/miniaula-wordmark-green\.png"/);
  assert.match(panel, /Panel principal/);
  assert.match(panel, /Crear curso/);
  assert.match(panel, /Analíticas/);
  assert.match(panel, /href="\/instructor\/analiticas"/);
  assert.doesNotMatch(panel, /Explorar cursos/);

  const analiticas = render('/instructor/analiticas');
  assert.match(analiticas, /Analíticas detalladas del curso/);
  assert.match(analiticas, /Cargando tus cursos…/);

  session.writeSession({ token: 'stored-token', usuario: demoUsuario });
  assert.match(render('/panel'), /Explorar cursos/);

  session.clearSession();
  assert.match(render('/'), /Explorar cursos/);
});

test('renders the student panel only for students', () => {
  session.writeSession({ token: 'stored-token', usuario: demoUsuario });
  const panel = render('/panel');
  assert.match(panel, /Resumen de aprendizaje/);
  assert.match(panel, /Hola, Carla/);
  assert.match(panel, /Continúa aprendiendo/);
  assert.match(panel, /Cursos recomendados para ti/);

  session.writeSession({ token: 'stored-token', usuario: { ...demoUsuario, rol: 'instructor' } });
  assert.doesNotMatch(render('/panel'), /Resumen de aprendizaje/);

  session.clearSession();
  assert.doesNotMatch(render('/panel'), /Resumen de aprendizaje/);
});

test('keeps the student My Courses screen separate from instructor management', () => {
  session.writeSession({ token: 'stored-token', usuario: demoUsuario });
  const student = render('/mis-cursos');
  assert.match(student, /<h1[^>]*>Mis cursos<\/h1>/);
  assert.match(student, /Revisa tus cursos inscritos/);
  assert.match(student, /Cargando tus cursos/);
  assert.match(student, /href="\/mis-cursos"/);

  session.writeSession({ token: 'stored-token', usuario: { ...demoUsuario, rol: 'instructor' } });
  const instructor = render('/mis-cursos');
  assert.doesNotMatch(instructor, /Revisa tus cursos inscritos/);
  assert.doesNotMatch(instructor, /Cargando tus cursos/);
  assert.match(instructor, /href="\/instructor\/cursos"/);
  assert.doesNotMatch(instructor, /Crea tu cuenta/);

  session.clearSession();
  assert.doesNotMatch(render('/mis-cursos'), /Revisa tus cursos inscritos/);
});

test('session helpers persist, validate and clear the stored session', () => {
  assert.equal(session.readSession(), null);

  assert.equal(session.writeSession({ token: 'abc', usuario: demoUsuario }), true);
  assert.deepEqual(session.readSession(), { token: 'abc', usuario: demoUsuario });

  storage.setItem(session.SESSION_STORAGE_KEY, '{not-json');
  assert.equal(session.readSession(), null);

  session.writeSession({ token: 'abc', usuario: demoUsuario });
  session.clearSession();
  assert.equal(session.readSession(), null);
});
