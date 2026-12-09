import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import SocialButtons from '../components/SocialButtons.jsx';
import { Alert, ErrorBox, Field } from '../components/ui.jsx';
import { authApi } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ correo: '', password: '' });
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const r = await authApi.login({ correo: f.correo.trim(), password: f.password });
      login(r.token);
      nav('/personas', { replace: true });
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <AuthShell
      titulo="Iniciar sesión"
      subtitulo="Bienvenida/o de nuevo. Ingresa tus datos para continuar."
      pie={<>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></>}
    >
      <Alert>{state?.mensaje}</Alert>
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        {error?.status === 403 && (
          <p className="muted small">
            <Link to={`/verificar?correo=${encodeURIComponent(f.correo.trim())}`}>Verificar mi cuenta ahora</Link>
          </p>
        )}
        <Field label="Correo electrónico">
          <input className="input" type="email" autoComplete="email" value={f.correo} onChange={set('correo')} placeholder="tucorreo@ejemplo.com" required />
        </Field>
        <Field label="Contraseña">
          <div className="input-wrap">
            <input className="input" type={ver ? 'text' : 'password'} autoComplete="current-password" value={f.password} onChange={set('password')} placeholder="••••••••" required />
            <button type="button" className="link-btn" onClick={() => setVer(!ver)}>{ver ? 'Ocultar' : 'Mostrar'}</button>
          </div>
        </Field>
        <div className="right"><Link to="/recuperar" className="small">¿Olvidaste tu contraseña?</Link></div>
        <button className="btn btn-primary btn-block" disabled={cargando}>{cargando ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
      <SocialButtons />
    </AuthShell>
  );
}
