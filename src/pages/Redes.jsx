import { useCallback, useEffect, useMemo, useState } from 'react';
import { gestionApi } from '../api.js';
import { Confirmar, ErrorBox, Fab, Field, Modal, Spinner, useToast } from '../components/ui.jsx';
import { IconEdit, IconTrash } from '../components/Icons.jsx';
import { nombreCompleto } from '../utils.js';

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

function PerfilForm({ red, perfil, personas, usadas, nombre, onClose, onGuardado }) {
  const toast = useToast();
  const disponibles = personas.filter((p) => !usadas.includes(p.id));
  const [personaId, setPersonaId] = useState(perfil ? perfil.usuario_id : disponibles[0]?.id || '');
  const [url, setUrl] = useState(perfil?.url_perfil || '');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const sinPersonas = !perfil && disponibles.length === 0;

  async function enviar(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      if (perfil) {
        await gestionApi.perfiles.actualizar(red.id, perfil.usuario_id, { url_perfil: url.trim() });
      } else {
        await gestionApi.perfiles.crear({ red_social_id: red.id, usuario_id: Number(personaId), url_perfil: url.trim() });
      }
      toast(perfil ? 'Perfil actualizado' : 'Perfil agregado');
      onGuardado();
    } catch (x) {
      setError(x);
      setCargando(false);
    }
  }

  return (
    <Modal titulo={`${perfil ? 'Editar' : 'Nuevo'} perfil en ${red.nombre}`} onClose={onClose} ancho="480px">
      <form onSubmit={enviar} noValidate>
        <ErrorBox error={error} />
        {sinPersonas ? (
          <p className="muted">Todas las personas ya tienen un perfil en esta red (o aún no hay personas registradas).</p>
        ) : (
          <>
            <Field label="Persona *">
              {perfil ? (
                <input className="input" value={nombre(perfil.usuario_id)} disabled />
              ) : (
                <select className="input" value={personaId} onChange={(e) => setPersonaId(e.target.value)}>
                  {disponibles.map((p) => <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>)}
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
          {!sinPersonas && <button className="btn btn-primary" disabled={cargando}>{cargando ? 'Guardando…' : 'Guardar'}</button>}
        </div>
      </form>
    </Modal>
  );
}

export default function Redes() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [redForm, setRedForm] = useState(null);
  const [perfilForm, setPerfilForm] = useState(null); // { red, perfil? }
  const [borrar, setBorrar] = useState(null);         // { tipo: 'red' | 'perfil', red, perfil? }
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError(null);
      const [redes, perfiles, personas] = await Promise.all([
        gestionApi.redes.listar(), gestionApi.perfiles.listar(), gestionApi.usuarios.listar(),
      ]);
      setData({ redes, perfiles, personas });
    } catch (e) {
      setError(e);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const nombre = useCallback((id) => {
    const p = data?.personas.find((x) => x.id === id);
    return p ? nombreCompleto(p) : 'Persona inactiva';
  }, [data]);

  const perfilesDe = useCallback((redId) => data?.perfiles.filter((p) => p.red_social_id === redId) || [], [data]);

  const filtradas = useMemo(() => {
    if (!data) return [];
    const t = q.trim().toLowerCase();
    if (!t) return data.redes;
    return data.redes.filter((r) =>
      `${r.nombre} ${r.url}`.toLowerCase().includes(t) ||
      perfilesDe(r.id).some((p) => `${nombre(p.usuario_id)} ${p.url_perfil}`.toLowerCase().includes(t)));
  }, [data, q, nombre, perfilesDe]);

  async function eliminar() {
    setBorrando(true);
    try {
      if (borrar.tipo === 'red') await gestionApi.redes.eliminar(borrar.red.id);
      else await gestionApi.perfiles.eliminar(borrar.red.id, borrar.perfil.usuario_id);
      toast('Eliminado correctamente');
      setBorrar(null);
      cargar();
    } catch (x) {
      toast(x.message, 'error'); // p. ej. una red con perfiles asociados
      setBorrar(null);
    } finally {
      setBorrando(false);
    }
  }

  return (
    <>
      <h1 className="page-title">Redes sociales</h1>
      <input className="input search" placeholder="Buscar redes o perfiles…" value={q} onChange={(e) => setQ(e.target.value)} />
      <ErrorBox error={error} />
      {!data && !error && <Spinner />}
      {data && (filtradas.length === 0 ? (
        <div className="empty">{data.redes.length === 0 ? 'Aún no hay redes sociales.' : 'Sin resultados para tu búsqueda.'}</div>
      ) : (
        <ul className="cards">
          {filtradas.map((r) => {
            const perfiles = perfilesDe(r.id);
            return (
              <li key={r.id} className="item">
                <div className="item-top">
                  <strong>{r.nombre}</strong>
                  <div className="item-tools">
                    <button className="tool" onClick={() => setRedForm(r)} aria-label="Editar red" title="Editar red">
                      <IconEdit size={18} />
                    </button>
                    <button className="tool danger" onClick={() => setBorrar({ tipo: 'red', red: r })} aria-label="Eliminar red" title="Eliminar red">
                      <IconTrash size={18} />
                    </button>
                  </div>
                </div>
                <a className="item-sub link break" href={r.url} target="_blank" rel="noreferrer noopener">{r.url}</a>

                {perfiles.length > 0 && (
                  <ul className="mini-list">
                    {perfiles.map((p) => (
                      <li key={p.usuario_id}>
                        <div className="grow">
                          <strong>{nombre(p.usuario_id)}</strong>
                          <a className="break" href={p.url_perfil} target="_blank" rel="noreferrer noopener">{p.url_perfil}</a>
                        </div>
                        <div className="nowrap">
                          <button className="tool" onClick={() => setPerfilForm({ red: r, perfil: p })} aria-label="Editar perfil" title="Editar perfil">
                            <IconEdit size={16} />
                          </button>
                          <button className="tool danger" onClick={() => setBorrar({ tipo: 'perfil', red: r, perfil: p })} aria-label="Quitar perfil" title="Quitar perfil">
                            <IconTrash size={16} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="item-actions end">
                  <button className="pill" onClick={() => setPerfilForm({ red: r })}>+ Perfil</button>
                </div>
              </li>
            );
          })}
        </ul>
      ))}

      <Fab onClick={() => setRedForm({})} label="Nueva red social" />

      {redForm && <RedForm red={redForm.id ? redForm : null} onClose={() => setRedForm(null)} onGuardado={() => { setRedForm(null); cargar(); }} />}
      {perfilForm && data && (
        <PerfilForm
          red={perfilForm.red}
          perfil={perfilForm.perfil}
          personas={data.personas}
          usadas={perfilesDe(perfilForm.red.id).map((p) => p.usuario_id)}
          nombre={nombre}
          onClose={() => setPerfilForm(null)}
          onGuardado={() => { setPerfilForm(null); cargar(); }}
        />
      )}
      {borrar && (
        <Confirmar
          titulo={borrar.tipo === 'red' ? 'Eliminar red social' : 'Quitar perfil'}
          mensaje={borrar.tipo === 'red'
            ? `¿Eliminar "${borrar.red.nombre}"? Si tiene perfiles asociados, no se podrá eliminar.`
            : `¿Quitar el perfil de ${nombre(borrar.perfil.usuario_id)} en ${borrar.red.nombre}?`}
          textoBoton={borrar.tipo === 'red' ? 'Eliminar' : 'Quitar'}
          onConfirm={eliminar}
          onClose={() => setBorrar(null)}
          cargando={borrando}
        />
      )}
    </>
  );
}