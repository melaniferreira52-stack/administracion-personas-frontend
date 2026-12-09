import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Field, Modal, Spinner, useToast } from '../components/ui.jsx';
import { formatoFecha, hoyISO, nombreCompleto } from '../utils.js';

const VACIO = {
  primer_nombre: '', segundo_nombre: '', primer_apellido: '', segundo_apellido: '',
  fecha_nacimiento: '', ciudad_domicilio: '',
};

function PersonaForm({ persona, onClose, onGuardado }) {
  const toast = useToast();
  const [d, setD] = useState(
    persona
      ? {
          primer_nombre: persona.primer_nombre,
          segundo_nombre: persona.segundo_nombre || '',
          primer_apellido: persona.primer_apellido,
          segundo_apellido: persona.segundo_apellido || '',
          fecha_nacimiento: persona.fecha_nacimiento,
          ciudad_domicilio: persona.ciudad_domicilio,
        }
      : VACIO
  );
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      if (persona) await gestionApi.usuarios.actualizar(persona.id, d);
      else await gestionApi.usuarios.crear(d);
      toast(persona ? 'Persona actualizada' : 'Persona creada');
      onGuardado();
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <Modal titulo={persona ? 'Editar persona' : 'Nueva persona'} onClose={onClose}>
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <div className="grid2">
          <Field label="Primer nombre *"><input className="input" value={d.primer_nombre} onChange={set('primer_nombre')} /></Field>
          <Field label="Segundo nombre"><input className="input" value={d.segundo_nombre} onChange={set('segundo_nombre')} /></Field>
          <Field label="Primer apellido *"><input className="input" value={d.primer_apellido} onChange={set('primer_apellido')} /></Field>
          <Field label="Segundo apellido"><input className="input" value={d.segundo_apellido} onChange={set('segundo_apellido')} /></Field>
          <Field label="Fecha de nacimiento *">
            <input className="input" type="date" max={hoyISO()} value={d.fecha_nacimiento} onChange={set('fecha_nacimiento')} />
          </Field>
          <Field label="Ciudad de domicilio *"><input className="input" value={d.ciudad_domicilio} onChange={set('ciudad_domicilio')} /></Field>
        </div>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Personas() {
  const toast = useToast();
  const [lista, setLista] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null = cerrado | {} = nueva | persona = editar
  const [borrar, setBorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      setLista(await gestionApi.usuarios.listar());
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const filtrada = useMemo(() => {
    if (!lista) return [];
    const t = q.trim().toLowerCase();
    if (!t) return lista;
    return lista.filter((p) => `${nombreCompleto(p)} ${p.ciudad_domicilio}`.toLowerCase().includes(t));
  }, [lista, q]);

  async function eliminar() {
    setBorrando(true);
    try {
      await gestionApi.usuarios.eliminar(borrar.id);
      toast('Persona eliminada');
      setBorrar(null);
      cargar();
    } catch (x) {
      toast(x.message, 'error');
      setBorrar(null);
    } finally {
      setBorrando(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Personas</h1>
          <p className="muted">Administra las personas registradas, sus teléfonos y redes sociales.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setForm({})}>+ Nueva persona</button>
      </div>

      <div className="card">
        <div className="toolbar">
          <input className="input" placeholder="Buscar por nombre o ciudad…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <ErrorBox error={error} />
        {!lista && !error && <Spinner />}
        {lista && (
          filtrada.length === 0 ? (
            <div className="empty">{lista.length === 0 ? 'Aún no hay personas registradas.' : 'Sin resultados para tu búsqueda.'}</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Nombre</th><th>Edad</th><th>Nacimiento</th><th>Ciudad</th><th className="right">Acciones</th></tr>
                </thead>
                <tbody>
                  {filtrada.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{nombreCompleto(p)}</strong></td>
                      <td>{p.edad}</td>
                      <td>{formatoFecha(p.fecha_nacimiento)}</td>
                      <td>{p.ciudad_domicilio}</td>
                      <td className="right nowrap">
                        <Link className="btn btn-outline btn-sm" to={`/personas/${p.id}`}>Ver</Link>{' '}
                        <button className="btn btn-outline btn-sm" onClick={() => setForm(p)}>Editar</button>{' '}
                        <button className="btn btn-danger-soft btn-sm" onClick={() => setBorrar(p)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {form && (
        <PersonaForm
          persona={form.id ? form : null}
          onClose={() => setForm(null)}
          onGuardado={() => { setForm(null); cargar(); }}
        />
      )}
      {borrar && (
        <Confirmar
          titulo="Eliminar persona"
          mensaje={`¿Seguro que quieres eliminar a ${nombreCompleto(borrar)}?`}
          onConfirm={eliminar}
          onClose={() => setBorrar(null)}
          cargando={borrando}
        />
      )}
    </>
  );
}
