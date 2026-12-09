import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { Alert, ErrorBox, Field } from '../components/ui.jsx';
import { authApi } from '../api.js';
import { PASSWORD_MSG, PASSWORD_OK } from '../utils.js';

export default function Restablecer() {
  const nav = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [f, setF] = useState({ correo: params.get('correo') || '', codigo: '', nueva: '', confirmar: '' });
  const [error, setError] = useState(null);
  const [local, setLocal] = useState({});
  const [cargando, setCargando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    const errs = {};
    if (!PASSWORD_OK(f.nueva)) errs.nueva = PASSWORD_MSG;
    if (f.nueva !== f.confirmar) errs.confirmar = 'Las contraseñas no coinciden';
    setLocal(errs);
    if (Object.keys(errs).length) return;

    setCargando(true);
    try {
      const r = await authApi.restablecer({ correo: f.correo.trim(), codigo: f.codigo.trim(), nueva_password: f.nueva });
      nav('/login', { state: { mensaje: r.mensaje } });
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <AuthShell
      titulo="Nueva contraseña"
      subtitulo="Ingresa el código que recibiste y elige tu nueva contraseña."
      pie={<Link to="/login">Volver a iniciar sesión</Link>}
    >
      <Alert>{state?.mensaje}</Alert>
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Correo electrónico">
          <input className="input" type="email" value={f.correo} onChange={set('correo')} required />
        </Field>
        <Field label="Código de 6 dígitos">
          <input className="input code" inputMode="numeric" maxLength={6} value={f.codigo}
            onChange={(e) => setF({ ...f, codigo: e.target.value.replace(/\D/g, '') })} placeholder="000000" required />
        </Field>
        <Field label="Nueva contraseña" error={local.nueva} hint={PASSWORD_MSG}>
          <input className="input" type="password" value={f.nueva} onChange={set('nueva')} autoComplete="new-password" required />
        </Field>
        <Field label="Confirmar contraseña" error={local.confirmar}>
          <input className="input" type="password" value={f.confirmar} onChange={set('confirmar')} autoComplete="new-password" required />
        </Field>
        <button className="btn btn-primary btn-block" disabled={cargando}>{cargando ? 'Guardando…' : 'Restablecer contraseña'}</button>
      </form>
    </AuthShell>
  );
}
