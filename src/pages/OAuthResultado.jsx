import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { ErrorBox, Spinner } from '../components/ui.jsx';
import { ApiError, authApi } from '../api.js';
import { useAuth } from '../auth.jsx';

// Google/Facebook redirigen aquí con ?codigo=... (un solo uso) y lo cambiamos por el JWT
export default function OAuthResultado() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [error, setError] = useState(null);
  const yaIntentado = useRef(false); // el código es de un solo uso: evita el doble efecto de StrictMode

  useEffect(() => {
    if (yaIntentado.current) return;
    yaIntentado.current = true;

    const codigo = params.get('codigo');
    if (!codigo) {
      setError(new ApiError(400, 'No se recibió ningún código de acceso'));
      return;
    }
    authApi.canjear(codigo)
      .then((r) => { login(r.token); nav('/personas', { replace: true }); })
      .catch(setError);
  }, [params, login, nav]);

  return (
    <AuthShell titulo="Iniciando sesión" pie={error && <Link to="/login">Volver a iniciar sesión</Link>}>
      {error ? <ErrorBox error={error} /> : <Spinner texto="Validando tu acceso…" />}
    </AuthShell>
  );
}
