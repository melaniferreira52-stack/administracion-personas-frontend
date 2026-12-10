import { useEffect, useState } from 'react';
import { gestionApi } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorBox, Spinner, useToast } from '../components/ui.jsx';
import { descargarReporte } from '../descargarReporte.js';
import { nombreCompleto } from '../utils.js';

function fechaLarga() {
  const t = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export default function Inicio() {
  const { cuenta } = useAuth();
  const toast = useToast();
  const [personas, setPersonas] = useState(null);
  const [error, setError] = useState(null);
  const [bajando, setBajando] = useState(false);
  const [errorPdf, setErrorPdf] = useState(null);

  useEffect(() => {
    gestionApi.usuarios.listar().then(setPersonas).catch(setError);
  }, []);

  async function bajar() {
    setErrorPdf(null);
    setBajando(true);
    try {
      await descargarReporte();
      toast('Reporte descargado');
    } catch (x) {
      setErrorPdf(x);
    } finally {
      setBajando(false);
    }
  }

  const recientes = personas ? [...personas].sort((a, b) => b.id - a.id).slice(0, 5) : [];

  return (
    <>
      <h1 className="page-title">Hola, {cuenta?.nombre || '…'}</h1>
      <p className="muted">{fechaLarga()}</p>

      <ErrorBox error={errorPdf} />
      <button className="btn btn-primary cta" onClick={bajar} disabled={bajando}>
        {bajando ? 'Generando PDF…' : 'Descargar reporte PDF'}
      </button>

      <ErrorBox error={error} />
      {!personas && !error && <Spinner />}
      {personas && (
        <>
          <div className="section-label">Últimas personas registradas</div>
          {recientes.length === 0 ? <div className="empty">Aún no hay personas registradas.</div> : (
            <ul className="cards">
              {recientes.map((p) => (
                <li key={p.id} className="item">
                  <strong>{nombreCompleto(p)}</strong>
                  <div className="item-sub">{p.ciudad_domicilio} · {p.edad} años</div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}