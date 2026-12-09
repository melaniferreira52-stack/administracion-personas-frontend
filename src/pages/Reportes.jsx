import { useState } from 'react';
import { reportesApi } from '../api.js';
import { ErrorBox, useToast } from '../components/ui.jsx';
import { hoyISO } from '../utils.js';

export default function Reportes() {
  const toast = useToast();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  async function generar() {
    setError(null);
    setCargando(true);
    try {
      const blob = await reportesApi.personas();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte_personas_${hoyISO()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast('Reporte descargado');
    } catch (x) {
      setError(x);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reportes</h1>
          <p className="muted">Genera un PDF con todas las personas, sus teléfonos y redes sociales.</p>
        </div>
      </div>
      <div className="card report">
        <div className="report-icon">📄</div>
        <div>
          <h2>Reporte de personas</h2>
          <p className="muted">Incluye datos personales, teléfonos y perfiles sociales de cada persona activa.</p>
          <ErrorBox error={error} />
          <button className="btn btn-primary" onClick={generar} disabled={cargando}>
            {cargando ? 'Generando PDF…' : 'Descargar PDF'}
          </button>
        </div>
      </div>
    </>
  );
}
