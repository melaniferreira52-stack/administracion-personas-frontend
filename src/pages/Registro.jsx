import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import SocialButtons from '../components/SocialButtons.jsx';
import { ErrorBox, Field } from '../components/ui.jsx';
import { authApi } from '../api.js';
import { PASSWORD_MSG, PASSWORD_OK } from '../utils.js';

export default function Registro() {
  const nav = useNavigate();
  const [f, setF] = useState({ nombre: '', correo: '', password: '', confirmar: '' });
  const [error, setError] = useState(null);
  const [local, setLocal] = useState({});
  const [cargando, setCargando] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    const errs = {};
    if (!PASSWORD_OK(f.password)) errs.password = PASSWORD_MSG;
    if (f.password !== f.confirmar) errs.confirmar = 'Las contraseñas no coinciden';
    setLocal(errs);
    if (Object.keys(errs).length) return;

    setCargando(true);
    try {
      const correo = f.correo.trim();
      const r = await authApi.registro({ nombre: f.nombre.trim(), correo, password: f.password });
      nav(`/verificar?correo=${encodeURIComponent(correo)}`, { state: { mensaje: r.mensaje } });
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <AuthShell
      titulo="Crear cuenta"
      subtitulo="Te enviaremos un código de 6 dígitos para verificar tu correo."
      pie={<>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
    >
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Nombre">
          <input className="input" value={f.nombre} onChange={set('nombre')} autoComplete="name" required />
        </Field>
        <Field label="Correo electrónico">
          <input className="input" type="email" value={f.correo} onChange={set('correo')} autoComplete="email" required />
        </Field>
        <Field label="Contraseña" error={local.password} hint={PASSWORD_MSG}>
          <input className="input" type="password" value={f.password} onChange={set('password')} autoComplete="new-password" required />
        </Field>
        <Field label="Confirmar contraseña" error={local.confirmar}>
          <input className="input" type="password" value={f.confirmar} onChange={set('confirmar')} autoComplete="new-password" required />
        </Field>
        <button className="btn btn-primary btn-block" disabled={cargando}>{cargando ? 'Creando…' : 'Crear cuenta'}</button>
      </form>
      <SocialButtons />
    </AuthShell>
  );
}
