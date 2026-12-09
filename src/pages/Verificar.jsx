import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { Alert, ErrorBox, Field } from '../components/ui.jsx';
import { authApi } from '../api.js';

export default function Verificar() {
  const nav = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const [correo, setCorreo] = useState(params.get('correo') || '');
  const [codigo, setCodigo] = useState('');
  const [info, setInfo] = useState(state?.mensaje || '');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [espera, setEspera] = useState(0);

  useEffect(() => {
    if (espera <= 0) return undefined;
    const t = setTimeout(() => setEspera(espera - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const r = await authApi.verificar({ correo: correo.trim(), codigo: codigo.trim() });
      nav('/login', { state: { mensaje: r.mensaje } });
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  async function reenviar() {
    setError(null);
    try {
      const r = await authApi.reenviar({ correo: correo.trim() });
      setInfo(r.mensaje);
      setEspera(30);
    } catch (x) {
      setError(x);
    }
  }

  return (
    <AuthShell
      titulo="Verifica tu cuenta"
      subtitulo="Escribe el código de 6 dígitos que enviamos a tu correo."
      pie={<Link to="/login">Volver a iniciar sesión</Link>}
    >
      <Alert>{info}</Alert>
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Correo electrónico">
          <input className="input" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </Field>
        <Field label="Código de verificación">
          <input className="input code" inputMode="numeric" maxLength={6} value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} placeholder="000000" required />
        </Field>
        <button className="btn btn-primary btn-block" disabled={cargando}>{cargando ? 'Verificando…' : 'Verificar'}</button>
      </form>
      <button type="button" className="btn btn-ghost btn-block" onClick={reenviar} disabled={espera > 0 || !correo.trim()}>
        {espera > 0 ? `Reenviar código (${espera}s)` : 'Reenviar código'}
      </button>
    </AuthShell>
  );
}
