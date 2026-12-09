import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Field, Modal, Spinner, useToast } from '../components/ui.jsx';
import { formatoFecha, nombreCompleto } from '../utils.js';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

function TelefonoForm({ usuarioId, telefono, onClose, onGuardado }) {
  const toast = useToast();
  const [d, setD] = useState({
    numero_telefono: telefono?.numero_telefono || '',
    tipo_telefono: telefono?.tipo_telefono || 'Celular',
    activo: telefono ? telefono.activo : 1,
  });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    const body = {
      numero_telefono: d.numero_telefono.trim(),
      tipo_telefono: d.tipo_telefono,
      usuario_id: Number(usuarioId),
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
    <Modal titulo={telefono ? 'Editar teléfono' : 'Nuevo teléfono'} onClose={onClose} ancho="460px">
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        <Field label="Número *" hint="Entre 7 y 15 dígitos; puede empezar con +">
          <input className="input" value={d.numero_telefono} onChange={(e) => setD({ ...d, numero_telefono: e.target.value })} placeholder="+573001234567" />
        </Field>
        <Field label="Tipo *">
          <select className="input" value={d.tipo_telefono} onChange={(e) => setD({ ...d, tipo_telefono: e.target.value })}>
            {TIPOS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Estado">
          <select className="input" value={d.activo} onChange={(e) => setD({ ...d, activo: e.target.value })}>
            <option value={1}>Activo</option>
            <option value={0}>Inactivo</option>
          </select>
        </Field>
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}

function PerfilForm({ usuarioId, perfil, redes, usadas, nombreRed, onClose, onGuardado }) {
  const toast = useToast();
  const disponibles = redes.filter((r) => !usadas.includes(r.id));
  const [redId, setRedId] = useState(perfil ? perfil.red_social_id : disponibles[0]?.id || '');
  const [url, setUrl] = useState(perfil?.url_perfil || '');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      if (perfil) {
        await gestionApi.perfiles.actualizar(perfil.red_social_id, usuarioId, { url_perfil: url.trim() });
      } else {
        await gestionApi.perfiles.crear({
          red_social_id: Number(redId),
          usuario_id: Number(usuarioId),
          url_perfil: url.trim(),
        });
      }
      toast(perfil ? 'Perfil actualizado' : 'Perfil agregado');
      onGuardado();
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  const sinRedes = !perfil && disponibles.length === 0;

  return (
    <Modal titulo={perfil ? 'Editar perfil social' : 'Nuevo perfil social'} onClose={onClose} ancho="480px">
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        {sinRedes ? (
          <p className="muted">
            No hay redes sociales disponibles. Crea una en <Link to="/redes-sociales">Redes sociales</Link> o ya tienes un perfil en todas.
          </p>
        ) : (
          <>
            <Field label="Red social *">
              {perfil ? (
                <input className="input" value={nombreRed(perfil.red_social_id)} disabled />
              ) : (
                <select className="input" value={redId} onChange={(e) => setRedId(e.target.value)}>
                  {disponibles.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              )}
            </Field>
            <Field label="URL del perfil *">
              <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" />
            </Field>
          </>
        )}
        <div className="actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          {!sinRedes && <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>}
        </div>
      </form>
    </Modal>
  );
}

export default function PersonaDetalle() {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [telForm, setTelForm] = useState(null);
  const [perForm, setPerForm] = useState(null);
  const [borrar, setBorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      const [persona, telefonos, perfiles, redes] = await Promise.all([
        gestionApi.usuarios.obtener(id),
        gestionApi.telefonos.listarPorUsuario(id),
        gestionApi.perfiles.listarPorUsuario(id),
        gestionApi.redes.listar(),
      ]);
      setData({ persona, telefonos, perfiles, redes });
    } catch (e) {
      setError(e);
    }
  }, [id]);
  useEffect(() => { setData(null); cargar(); }, [cargar]);

  async function eliminar() {
    setBorrando(true);
    try {
      if (borrar.tipo === 'tel') await gestionApi.telefonos.eliminar(borrar.item.id);
      else await gestionApi.perfiles.eliminar(borrar.item.red_social_id, id);
      toast('Eliminado correctamente');
      setBorrar(null);
      cargar();
    } catch (x) {
      toast(x.message, 'error');
      setBorrar(null);
    } finally {
      setBorrando(false);
    }
  }

  if (error) {
    return (
      <>
        <ErrorBox error={error} />
        <Link className="btn btn-outline" to="/personas">← Volver a personas</Link>
      </>
    );
  }
  if (!data) return <Spinner />;

  const { persona, telefonos, perfiles, redes } = data;
  const nombreRed = (rid) => redes.find((r) => r.id === rid)?.nombre || 'Red desconocida';

  return (
    <>
      <p><Link to="/personas" className="small">← Volver a personas</Link></p>
      <div className="page-head">
        <div>
          <h1>{nombreCompleto(persona)}</h1>
          <p className="muted">{persona.edad} años · {formatoFecha(persona.fecha_nacimiento)} · {persona.ciudad_domicilio}</p>
        </div>
      </div>

      <div className="grid-cards">
        <section className="card">
          <div className="card-head">
            <h2>Teléfonos</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setTelForm({})}>+ Agregar</button>
          </div>
          {telefonos.length === 0 ? <div className="empty">Sin teléfonos registrados.</div> : (
            <ul className="list">
              {telefonos.map((t) => (
                <li key={t.id}>
                  <div>
                    <strong>{t.numero_telefono}</strong>{' '}
                    <span className="badge">{t.tipo_telefono}</span>{' '}
                    <span className={`badge ${t.activo ? 'badge-ok' : 'badge-off'}`}>{t.activo ? 'Activo' : 'Inactivo'}</span>
                  </div>
                  <div className="nowrap">
                    <button className="btn btn-outline btn-sm" onClick={() => setTelForm(t)}>Editar</button>{' '}
                    <button className="btn btn-danger-soft btn-sm" onClick={() => setBorrar({ tipo: 'tel', item: t })}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Redes sociales</h2>
            <button className="btn btn-primary btn-sm" onClick={() => setPerForm({})}>+ Agregar</button>
          </div>
          {perfiles.length === 0 ? <div className="empty">Sin perfiles sociales.</div> : (
            <ul className="list">
              {perfiles.map((p) => (
                <li key={p.red_social_id}>
                  <div className="grow">
                    <strong>{nombreRed(p.red_social_id)}</strong><br />
                    <a href={p.url_perfil} target="_blank" rel="noreferrer noopener" className="small break">{p.url_perfil}</a>
                  </div>
                  <div className="nowrap">
                    <button className="btn btn-outline btn-sm" onClick={() => setPerForm(p)}>Editar</button>{' '}
                    <button className="btn btn-danger-soft btn-sm" onClick={() => setBorrar({ tipo: 'per', item: p })}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {telForm && (
        <TelefonoForm
          usuarioId={id}
          telefono={telForm.id ? telForm : null}
          onClose={() => setTelForm(null)}
          onGuardado={() => { setTelForm(null); cargar(); }}
        />
      )}
      {perForm && (
        <PerfilForm
          usuarioId={id}
          perfil={perForm.red_social_id ? perForm : null}
          redes={redes}
          usadas={perfiles.map((p) => p.red_social_id)}
          nombreRed={nombreRed}
          onClose={() => setPerForm(null)}
          onGuardado={() => { setPerForm(null); cargar(); }}
        />
      )}
      {borrar && (
        <Confirmar
          titulo={borrar.tipo === 'tel' ? 'Eliminar teléfono' : 'Eliminar perfil social'}
          mensaje="Esta acción no se puede deshacer. ¿Continuar?"
          onConfirm={eliminar}
          onClose={() => setBorrar(null)}
          cargando={borrando}
        />
      )}
    </>
  );
}
