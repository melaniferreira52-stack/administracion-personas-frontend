export default function AuthShell({ titulo, subtitulo, children, pie }) {
  return (
    <div className="auth">
      <aside className="auth-aside">
        <div className="auth-brand">
          <span className="brand-logo big">♥</span>
          <h1>Administración de Personas</h1>
          <p>Gestiona personas, teléfonos y redes sociales en un solo lugar.</p>
        </div>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <h2>{titulo}</h2>
          {subtitulo && <p className="muted">{subtitulo}</p>}
          {children}
          {pie && <div className="auth-foot">{pie}</div>}
        </div>
      </main>
    </div>
  );
}
