import { Link, useLocation } from 'react-router';
import notebook from '../assets/footer-notebook.png';
import Icon from './Icon.jsx';
import { resetScroll } from './ScrollToTop.jsx';
import './SiteFooter.css';

const groups = [
  { title: 'Explorar', links: [['Inicio', '/'], ['Cursos', '/catalog']] },
  { title: 'Enseñar', links: [['Quiero enseñar', '/registro?rol=instructor']] },
  { title: 'Tu cuenta', links: [['Iniciar sesión', '/login'], ['Crear cuenta', '/registro']] },
  { title: 'MiniAula', links: [['Cómo funciona', '/#como-funciona'], ['Ventajas', '/#ventajas']] },
];

export default function SiteFooter() {
  const { pathname } = useLocation();

  function scrollToHomeTop(event) {
    if (pathname === '/' && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      resetScroll();
    }
  }

  return (
    <footer className="mini-footer">
      <div className="mini-footer-panel">
        <div className="mini-footer-top">
          <div className="mini-footer-brand">
            <Link to="/" className="mini-footer-wordmark" aria-label="MiniAula, ir al inicio">
              <Icon name="menu_book" />
              MiniAula
            </Link>
            <p>Cursos online simples.<br />Aprendizaje a tu medida.</p>
          </div>

          <div className="mini-footer-note">
            <img src={notebook} alt="" width={1402} height={1122} loading="lazy" decoding="async" />
            <p className="mini-footer-message">
              <span>Una lección a la vez.</span>
              <span>Aprende a tu ritmo.</span>
            </p>
          </div>
        </div>

        <div className="mini-footer-divider" aria-hidden="true">
          <div className="mini-footer-arch">
            <div className="mini-footer-stickers">
              {['menu_book', 'play_arrow', 'check_box'].map((name) => (
                <span key={name}><Icon name={name} /></span>
              ))}
            </div>
          </div>
        </div>

        <nav className="mini-footer-links" aria-label="Navegación del pie de página">
          {groups.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(([label, to]) => (
                  <li key={to}>
                    <Link to={to} onClick={to === '/' ? scrollToHomeTop : undefined}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className="mini-footer-copyright">© 2026 MiniAula LMS</p>
      </div>
    </footer>
  );
}
