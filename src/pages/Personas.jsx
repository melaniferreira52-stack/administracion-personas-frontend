import { useCallback, useEffect, useMemo, useState } from 'react';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Fab, Field, Modal, Spinner, useToast } from '../components/ui.jsx';
import { IconEdit, IconTrash } from '../components/Icons.jsx';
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
  const [form, setForm] = useState(null);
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

  async function desactivar() {
    setBorrando(true);
    try {
      await gestionApi.usuarios.eliminar(borrar.id);
      toast('Persona desactivada');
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
      <h1 className="page-title">Personas</h1>
      <input className="input search" placeholder="Buscar por nombre o ciudad…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ErrorBox error={error} />
      {!lista && !error && <Spinner />}
      {lista && (filtrada.length === 0 ? (
        <div className="empty">{lista.length === 0 ? 'Aún no hay personas registradas.' : 'Sin resultados para tu búsqueda.'}</div>
      ) : (
        <ul className="cards">
          {filtrada.map((p) => (
            <li key={p.id} className="item">
              <div className="item-top">
                <strong>{nombreCompleto(p)}</strong>
                <div className="item-tools">
                  <button className="tool" onClick={() => setForm(p)} aria-label="Editar persona" title="Editar">
                    <IconEdit size={18} />
                  </button>
                  <button className="tool danger" onClick={() => setBorrar(p)} aria-label="Desactivar persona" title="Desactivar">
                    <IconTrash size={18} />
                  </button>
                </div>
              </div>
              <div className="item-sub">{p.ciudad_domicilio} · {p.edad} años · Nac. {formatoFecha(p.fecha_nacimiento)}</div>
            </li>
          ))}
        </ul>
      ))}

      <Fab onClick={() => setForm({})} label="Nueva persona" />

      {form && (
        <PersonaForm persona={form.id ? form : null} onClose={() => setForm(null)} onGuardado={() => { setForm(null); cargar(); }} />
      )}
      {borrar && (
        <Confirmar
          titulo="Desactivar persona"
          mensaje={`¿Seguro que quieres desactivar a ${nombreCompleto(borrar)}?`}
          textoBoton="Desactivar"
          onConfirm={desactivar}
          onClose={() => setBorrar(null)}
          cargando={borrando}
        />
      )}
    </>
  );
}