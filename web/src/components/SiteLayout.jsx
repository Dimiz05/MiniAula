import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import SiteFooter from './SiteFooter.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { getInitials } from '../utils/initials.js';

function navClass({ isActive }) {
  return `inline-flex min-h-11 shrink-0 items-center whitespace-nowrap border-b-2 text-[12px] font-normal uppercase tracking-[0.12em] transition-colors duration-200 lg:text-[12px] ${
    isActive
      ? 'border-primary text-primary'
      : 'border-transparent text-ink-muted hover:border-primary/40 hover:text-primary'
  }`;
}

function mobileNavClass({ isActive }) {
  return `flex min-h-12 items-center justify-between border-b border-outline-light px-1 text-label-lg font-semibold transition-colors last:border-b-0 ${
    isActive ? 'text-primary' : 'text-secondary'
  }`;
}

export default function SiteLayout() {
  const { isAuthenticated, usuario, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === '/';
  const isInstructor = isAuthenticated && usuario?.rol === 'instructor';

  const links = [];

  if (!isInstructor) {
    links.push({
      to: isAuthenticated ? '/panel' : '/',
      label: 'Inicio',
      end: true,
    });
  }

  if (isAuthenticated && !isInstructor) {
    links.push({ to: '/mis-cursos', label: 'Mis cursos' });
  }

  if (!isInstructor) {
    links.push({ to: '/catalog', label: 'Explorar cursos' });
  }

  if (isInstructor) {
    links.push({ to: '/instructor/cursos', label: 'Panel principal', end: true });
    links.push({ to: '/instructor/cursos/nuevo', label: 'Crear curso' });
    links.push({ to: '/instructor/analiticas', label: 'Analíticas' });
  }

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-label-lg focus:text-primary focus:shadow-hover"
      >
        Saltar al contenido
      </a>

      <header className={`${isHome
        ? 'fixed inset-x-0 top-0 z-30 border-b border-paper-line/75 bg-paper/90 shadow-nav backdrop-blur-lg'
        : 'sticky top-0 z-30 border-b border-paper-line bg-paper shadow-nav'} safe-top`}
      >
        <div className="site-gutter relative mx-auto w-full max-w-7xl">
          <div className="flex h-16 items-center justify-between gap-2 lg:h-20">
            <div className="flex min-w-0 items-center gap-3 lg:gap-8">
              <Logo
                size="sm"
                instructor={isInstructor}
                to={isInstructor ? '/instructor/cursos' : isAuthenticated ? '/panel' : '/'}
              />

              {isInstructor && (
                <nav
                  aria-label="Navegación principal"
                  className="hidden items-center gap-5 md:flex lg:gap-6"
                >
                  {links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={navClass}
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              )}

              {!isInstructor && (
                <nav
                  aria-label="Navegación principal tablet"
                  className="hidden items-center gap-5 md:flex lg:hidden"
                >
                  {links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.end}
                      className={navClass}
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              )}
            </div>

            {!isInstructor && (
              <nav
                aria-label="Navegación principal"
                className="absolute inset-y-0 left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex lg:translate-y-[2.5px]"
              >
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={navClass}
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>
            )}

            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
              {isAuthenticated && usuario ? (
                <>
                  <Link
                    to="/perfil"
                    aria-label={`Mi perfil de ${usuario.nombre}`}
                    className="flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-primary/5"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-on-primary">
                      {getInitials(usuario.nombre)}
                    </span>
                    <span className="hidden text-left leading-tight lg:block">
                      <span className="block max-w-40 truncate text-[11px] font-semibold text-secondary">
                        {usuario.nombre}
                      </span>
                      <span className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                        {usuario.rol === 'instructor' ? 'Instructor' : 'Estudiante'}
                      </span>
                    </span>
                  </Link>

                  <Button
                    variant="ghost"
                    icon="logout"
                    iconPosition="start"
                    aria-label="Cerrar sesión"
                    title="Cerrar sesión"
                    className="min-w-11 px-2 py-2 max-[360px]:hidden"
                    onClick={handleLogout}
                  >
                    <span className="sr-only lg:not-sr-only">Cerrar sesión</span>
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`${navClass({ isActive: false })} max-sm:hidden lg:translate-y-[2.5px]`}
                  >
                    <span className="hidden sm:inline">Iniciar sesión</span>
                    <span className="sm:hidden">Entrar</span>
                  </Link>
                  <Button
                    as={Link}
                    to="/registro"
                    shape="pill"
                    className="max-[480px]:hidden px-[calc(1.3rem+1.8ch)]"
                  >
                    Crear cuenta
                  </Button>
                </>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="site-mobile-menu"
                aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                className="flex h-11 w-11 items-center justify-center rounded-control text-on-surface-variant transition-colors hover:bg-surface-variant hover:text-secondary md:hidden"
              >
                <Icon name={menuOpen ? 'close' : 'menu'} className="text-[24px]" />
              </button>
            </div>
          </div>

          {menuOpen && (
            <div
              id="site-mobile-menu"
              className="border-t border-paper-line py-2 pb-3 md:hidden"
            >
              <nav aria-label="Navegación principal móvil" className="flex flex-col">
                {links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMenuOpen(false)}
                    className={mobileNavClass}
                  >
                    {link.label}
                    <Icon name="arrow_forward" className="text-[18px] text-on-surface-variant" />
                  </NavLink>
                ))}
              </nav>

              {!isAuthenticated && (
                <div className="mt-3 flex flex-col gap-2 border-t border-outline-light pt-3 sm:hidden">
                  <Button as={Link} to="/login" variant="secondary" className="w-full">
                    Iniciar sesión
                  </Button>
                  <Button as={Link} to="/registro" className="w-full">
                    Crear cuenta
                  </Button>
                </div>
              )}

              {isAuthenticated && (
                <div className="mt-3 border-t border-outline-light pt-3">
                  <Button
                    variant="ghost"
                    icon="logout"
                    iconPosition="start"
                    onClick={handleLogout}
                    className="w-full justify-start"
                  >
                    Cerrar sesión
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main
        id="main-content"
        className={isHome
          ? 'w-full flex-1'
          : 'site-gutter mx-auto w-full max-w-7xl flex-1 space-y-6 py-6 sm:py-8'}
      >
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  );
}
