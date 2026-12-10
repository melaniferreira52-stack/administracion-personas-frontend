import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { IconHome, IconLogout, IconPdf, IconPeople, IconPhone, IconShare } from './Icons.jsx';

const TABS = [
  ['/inicio', 'Inicio', IconHome],
  ['/personas', 'Personas', IconPeople],
  ['/telefonos', 'Teléfonos', IconPhone],
  ['/redes', 'Redes', IconShare],
  ['/reporte', 'Reporte', IconPdf],
];

export default function Layout() {
  const { logout } = useAuth();
  return (
    <div className="shell">
      <header className="top">
        <div className="top-in">
          <div className="brand"><span className="brand-logo">♥</span><span>Administración Personas</span></div>
          <button type="button" className="icon-btn" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
            <IconLogout />
          </button>
        </div>
      </header>
      <main className="content"><Outlet /></main>
      <nav className="tabbar" aria-label="Navegación principal">
        <div className="tabbar-in">
          {TABS.map(([to, texto, Icono]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
              <span className="tab-ico"><Icono size={22} /></span>
              <span>{texto}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}