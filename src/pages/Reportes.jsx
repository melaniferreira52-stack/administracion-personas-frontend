import { useState } from 'react';
import { ErrorBox, useToast } from '../components/ui.jsx';
import { IconPdf } from '../components/Icons.jsx';
import { descargarReporte } from '../descargarReporte.js';

export default function Reportes() {
  const toast = useToast();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  async function generar() {
    setError(null);
    setCargando(true);
    try {
      await descargarReporte();
      toast('Reporte descargado');
    } catch (x) {
      setError(x);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Reporte PDF</h1>
      <p className="muted">
        Genera el reporte con todas las personas activas: nombres, fechas de nacimiento, edades, ciudades, teléfonos y
        perfiles sociales. El documento se genera con la fecha y hora actuales y tu correo como solicitante.
      </p>
      <div className="report-card">
        <span className="report-icon"><IconPdf size={34} /></span>
        <h2>Reporte de personas</h2>
        <p className="muted small">Formato PDF · Paginado · Generado en el servidor</p>
        <ErrorBox error={error} />
        <button className="btn btn-primary cta" onClick={generar} disabled={cargando}>
          {cargando ? 'Generando PDF…' : 'Descargar reporte'}
        </button>
      </div>
    </>
  );
}