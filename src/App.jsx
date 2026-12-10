import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Verificar from './pages/Verificar.jsx';
import Recuperar from './pages/Recuperar.jsx';
import Restablecer from './pages/Restablecer.jsx';
import OAuthResultado from './pages/OAuthResultado.jsx';
import Personas from './pages/Personas.jsx';
import Inicio from './pages/Inicio.jsx';
import Telefonos from './pages/Telefonos.jsx';
import Redes from './pages/Redes.jsx';
import Reportes from './pages/Reportes.jsx';
import useDeepLinkOAuth from './useDeepLinkOAuth.js';


function Privada({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function Publica({ children }) {
  const { token } = useAuth();
  return token ? <Navigate to="/inicio" replace /> : children;
}

export default function App() {
  useDeepLinkOAuth();
  return (
    <Routes>
      <Route path="/login" element={<Publica><Login /></Publica>} />
      <Route path="/registro" element={<Publica><Registro /></Publica>} />
      <Route path="/verificar" element={<Publica><Verificar /></Publica>} />
      <Route path="/recuperar" element={<Publica><Recuperar /></Publica>} />
      <Route path="/restablecer" element={<Publica><Restablecer /></Publica>} />
      <Route path="/oauth/resultado" element={<OAuthResultado />} />

      <Route element={<Privada><Layout /></Privada>}>
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/personas" element={<Personas />} />
        <Route path="/telefonos" element={<Telefonos />} />
        <Route path="/redes" element={<Redes />} />
        <Route path="/reporte" element={<Reportes />} />
      </Route>

      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  );
}