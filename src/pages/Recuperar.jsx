import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { ErrorBox, Field } from '../components/ui.jsx';
import { authApi } from '../api.js';

export default function Recuperar() {
  const nav = useNavigate();
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const c = correo.trim();
      const r = await authApi.recuperar({ correo: c });
      nav(`/restablecer?correo=${encodeURIComponent(c)}`, { state: { mensaje: r.mensaje } });
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <AuthShell
      titulo="Recuperar contraseña"
      subtitulo="Te enviaremos un código de 6 dígitos a tu correo."
      pie={<Link to="/login">Volver a iniciar sesión</Link>}
    >
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Correo electrónico">
          <input className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </Field>
        <button className="btn btn-primary btn-block" disabled={cargando}>{cargando ? 'Enviando…' : 'Enviar código'}</button>
      </form>
    </AuthShell>
  );
}
