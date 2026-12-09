import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const LINKS = [
  ['/personas', 'Personas', '👥'],
  ['/redes-sociales', 'Redes sociales', '🔗'],
  ['/reportes', 'Reportes', '📄'],
];

export default function Layout() {
  const { cuenta, logout } = useAuth();
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-logo">♥</span>
          <span>Administración<br />de Personas</span>
        </div>
        <nav>
          {LINKS.map(([to, texto, icono]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <span aria-hidden="true">{icono}</span> {texto}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <span>Hola, <strong>{cuenta?.nombre || '…'}</strong></span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>Cerrar sesión</button>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
