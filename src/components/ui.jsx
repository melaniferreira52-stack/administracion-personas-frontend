import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export function Alert({ tipo = 'ok', children }) {
  if (!children) return null;
  return <div className={`alert alert-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>{children}</div>;
}

// Muestra el mensaje del backend y la lista de campos inválidos ({campo, mensaje})
export function ErrorBox({ error }) {
  if (!error) return null;
  return (
    <div className="alert alert-error" role="alert">
      <strong>{error.message}</strong>
      {error.detalles?.length > 0 && (
        <ul>
          {error.detalles.map((d, i) => (
            <li key={i}>{d.campo ? `${d.campo.replace(/_/g, ' ')}: ` : ''}{d.mensaje}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {error ? <small className="error">{error}</small> : hint && <small className="hint">{hint}</small>}
    </label>
  );
}

export function Modal({ titulo, onClose, children, ancho }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo} style={ancho ? { maxWidth: ancho } : undefined}>
        <div className="modal-head">
          <h3>{titulo}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Confirmar({ titulo, mensaje, textoBoton = 'Eliminar', onConfirm, onClose, cargando }) {
  return (
    <Modal titulo={titulo} onClose={onClose} ancho="420px">
      <p>{mensaje}</p>
      <div className="actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={cargando}>
          {cargando ? 'Procesando…' : textoBoton}
        </button>
      </div>
    </Modal>
  );
}

export function Spinner({ texto = 'Cargando…' }) {
  return <div className="spinner-box"><span className="spinner" />{texto}</div>;
}

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((mensaje, tipo = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, mensaje, tipo }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((i) => <div key={i.id} className={`toast toast-${i.tipo}`}>{i.mensaje}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

export function Fab({ onClick, label }) {
  return (
    <div className="fab-wrap">
      <div className="fab-in">
        <button type="button" className="fab" onClick={onClick} aria-label={label} title={label}>+</button>
      </div>
    </div>
  );
}