import { useCallback, useEffect, useState } from 'react';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Field, Modal, Spinner, useToast } from '../components/ui.jsx';

function RedForm({ red, onClose, onGuardado }) {
  const toast = useToast();
  const [d, setD] = useState({ nombre: red?.nombre || '', url: red?.url || '' });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    const body = { nombre: d.nombre.trim(), url: d.url.trim() };
    try {
      if (red) await gestionApi.redes.actualizar(red.id, body);
      else await gestionApi.redes.crear(body);
      toast(red ? 'Red social actualizada' : 'Red social creada');
      onGuardado();
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <Modal titulo={red ? 'Editar red social' : 'Nueva red social'} onClose={onClose} ancho="460px">
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Nombre *"><input className="input" value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} placeholder="Instagram" /></Field>
        <Field label="URL base *"><input className="input" value={d.url} onChange={(e) => setD({ ...d, url: e.target.value })} placeholder="https://www.instagram.com" /></Field>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Redes() {
  const toast = useToast();
  const [lista, setLista] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(null);
  const [borrar, setBorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setLista(await gestionApi.redes.listar());
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  async function eliminar() {
    setBorrando(true);
    try {
      await gestionApi.redes.eliminar(borrar.id);
      toast('Red social eliminada');
      setBorrar(null);
      cargar();
    } catch (x) {
      toast(x.message, 'error'); // p. ej. si tiene perfiles asociados
      setBorrar(null);
    } finally {
      setBorrando(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Redes sociales</h1>
          <p className="muted">Catálogo de redes disponibles para los perfiles de las personas.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setForm({})}>+ Nueva red</button>
      </div>

      <div className="card">
        <ErrorBox error={error} />
        {!lista && !error && <Spinner />}
        {lista && (lista.length === 0 ? <div className="empty">Aún no hay redes sociales.</div> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nombre</th><th>URL</th><th className="right">Acciones</th></tr></thead>
              <tbody>
                {lista.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.nombre}</strong></td>
                    <td><a href={r.url} target="_blank" rel="noreferrer noopener" className="break">{r.url}</a></td>
                    <td className="right nowrap">
                      <button className="btn btn-outline btn-sm" onClick={() => setForm(r)}>Editar</button>{' '}
                      <button className="btn btn-danger-soft btn-sm" onClick={() => setBorrar(r)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {form && (
        <RedForm red={form.id ? form : null} onClose={() => setForm(null)} onGuardado={() => { setForm(null); cargar(); }} />
      )}
      {borrar && (
        <Confirmar
          titulo="Eliminar red social"
          mensaje={`¿Eliminar "${borrar.nombre}"? Si tiene perfiles asociados, no se podrá eliminar.`}
          onConfirm={eliminar}
          onClose={() => setBorrar(null)}
          cargando={borrando}
        />
      )}
    </>
  );
}
