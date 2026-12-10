export default function AuthShell({ titulo, subtitulo, children, pie }) {
  return (
    <div className="auth">
      <header className="auth-hero">
        <div className="auth-hero-in">
          <span className="brand-logo big">♥</span>
          <h1>Administración Personas</h1>
          <p>Gestión de personal, clara y centralizada</p>
        </div>
      </header>
      <main className="auth-sheet">
        <div className="auth-sheet-in">
          <h2>{titulo}</h2>
          {subtitulo && <p className="muted">{subtitulo}</p>}
          {children}
          {pie && <div className="auth-foot">{pie}</div>}
        </div>
      </main>
    </div>
  );
}