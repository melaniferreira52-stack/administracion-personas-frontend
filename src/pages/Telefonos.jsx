import { useCallback, useEffect, useMemo, useState } from 'react';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Fab, Field, Modal, Spinner, useToast } from '../components/ui.jsx';
import { IconEdit, IconTrash } from '../components/Icons.jsx';
import { nombreCompleto } from '../utils.js';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function TelefonoForm({ telefono, personas, onClose, onGuardado }) {
  const toast = useToast();
  const [d, setD] = useState({
    usuario_id: telefono ? telefono.usuario_id : personas[0]?.id || '',
    numero_telefono: telefono?.numero_telefono || '',
    tipo_telefono: telefono?.tipo_telefono || 'Celular',
    activo: telefono ? telefono.activo : 1,
  });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    const body = {
      numero_telefono: d.numero_telefono.trim(),
      tipo_telefono: d.tipo_telefono,
      usuario_id: Number(d.usuario_id),
      activo: Number(d.activo),
    };
    try {
      if (telefono) await gestionApi.telefonos.actualizar(telefono.id, body);
      else await gestionApi.telefonos.crear(body);
      toast(telefono ? 'Teléfono actualizado' : 'Teléfono agregado');
      onGuardado();
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <Modal titulo={telefono ? 'Editar teléfono' : 'Nuevo teléfono'} onClose={onClose} ancho="480px">
      {personas.length === 0 ? (
        <p className="muted">Primero registra una persona en la sección Personas.</p>
      ) : (
        <form onSubmit={enviar} noValidate>
          <ErrorBox error={error} />
          <Field label="Persona *">
            <select className="input" value={d.usuario_id} onChange={set('usuario_id')}>
              {personas.map((p) => <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>)}
            </select>
          </Field>
          <Field label="Número *" hint="Entre 7 y 15 dígitos; puede empezar con +">
            <input className="input" value={d.numero_telefono} onChange={set('numero_telefono')} placeholder="+573001234567" />
          </Field>
          <div className="grid2">
            <Field label="Tipo *">
              <select className="input" value={d.tipo_telefono} onChange={set('tipo_telefono')}>
                {TIPOS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Estado">
              <select className="input" value={d.activo} onChange={set('activo')}>
                <option value={1}>Activo</option>
                <option value={0}>Inactivo</option>
              </select>
            </Field>
          </div>
          <div className="actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default function Telefonos() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [borrar, setBorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      const [telefonos, personas] = await Promise.all([gestionApi.telefonos.listar(), gestionApi.usuarios.listar()]);
      setData({ telefonos, personas });
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const nombre = useCallback((id) => {
    const p = data?.personas.find((x) => x.id === id);
    return p ? nombreCompleto(p) : 'Persona inactiva';
  }, [data]);

  const filtrados = useMemo(() => {
    if (!data) return [];
    const t = q.trim().toLowerCase();
    if (!t) return data.telefonos;
    return data.telefonos.filter((x) => `${x.numero_telefono} ${x.tipo_telefono} ${nombre(x.usuario_id)}`.toLowerCase().includes(t));
  }, [data, q, nombre]);

  async function eliminar() {
    setBorrando(true);
    try {
      await gestionApi.telefonos.eliminar(borrar.id);
      toast('Teléfono eliminado');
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
      <h1 className="page-title">Teléfonos</h1>
      <input className="input search" placeholder="Buscar por número, tipo o persona…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ErrorBox error={error} />
      {!data && !error && <Spinner />}
      {data && (filtrados.length === 0 ? (
        <div className="empty">{data.telefonos.length === 0 ? 'Aún no hay teléfonos registrados.' : 'Sin resultados para tu búsqueda.'}</div>
      ) : (
        <ul className="cards">
          {filtrados.map((t) => (
            <li key={t.id} className="item">
              <div className="item-top">
                <strong>{t.numero_telefono}</strong>
                <div className="item-tools">
                  {!t.activo && <span className="badge badge-off">INACTIVO</span>}
                  <button className="tool" onClick={() => setForm(t)} aria-label="Editar teléfono" title="Editar">
                    <IconEdit size={18} />
                  </button>
                  <button className="tool danger" onClick={() => setBorrar(t)} aria-label="Eliminar teléfono" title="Eliminar">
                    <IconTrash size={18} />
                  </button>
                </div>
              </div>
              <div className="item-sub">{t.tipo_telefono} · {nombre(t.usuario_id)}</div>
            </li>
          ))}
        </ul>
      ))}

      <Fab onClick={() => setForm({})} label="Nuevo teléfono" />

      {form && data && (
        <TelefonoForm telefono={form.id ? form : null} personas={data.personas} onClose={() => setForm(null)} onGuardado={() => { setForm(null); cargar(); }} />
      )}
      {borrar && (
        <Confirmar titulo="Eliminar teléfono" mensaje={`¿Eliminar el número ${borrar.numero_telefono}?`} onConfirm={eliminar} onClose={() => setBorrar(null)} cargando={borrando} />
      )}
    </>
  );
}