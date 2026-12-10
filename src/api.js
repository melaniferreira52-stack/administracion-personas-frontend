const AUTH = import.meta.env.VITE_AUTH_URL || 'http://localhost:3001';
const GESTION = import.meta.env.VITE_GESTION_URL || 'http://localhost:3000';
const REPORTES = import.meta.env.VITE_REPORTES_URL || 'http://localhost:3002';

export class ApiError extends Error {
  constructor(status, message, detalles = []) {
    super(message);
    this.status = status;
    this.detalles = Array.isArray(detalles) ? detalles : [];
  }
}

// ---- token ----
const CLAVE = 'token';
export const getToken = () => localStorage.getItem(CLAVE);
export const setToken = (t) => localStorage.setItem(CLAVE, t);
export const clearToken = () => localStorage.removeItem(CLAVE);

let alExpirar = () => {};
export const onUnauthorized = (fn) => { alExpirar = fn; };

async function request(base, ruta, { method = 'GET', body, auth = true, blob = false } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(base + ruta, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'No se pudo conectar con el servidor. Si el servicio estaba dormido, espera unos segundos e inténtalo de nuevo.'
    );
  }

  if (res.ok) return blob ? res.blob() : res.json();

  let data = {};
  try { data = await res.json(); } catch { /* respuesta sin JSON */ }
  if (res.status === 401 && auth) alExpirar();
  throw new ApiError(res.status, data.error || 'Error inesperado del servidor', data.detalles);
}

const json = (method, body) => ({ method, body });

// ---- autenticación (puerto 3001) ----
export const authApi = {
  login: (b) => request(AUTH, '/api/auth/login', { ...json('POST', b), auth: false }),
  registro: (b) => request(AUTH, '/api/auth/registro', { ...json('POST', b), auth: false }),
  verificar: (b) => request(AUTH, '/api/auth/verificar', { ...json('POST', b), auth: false }),
  reenviar: (b) => request(AUTH, '/api/auth/reenviar-verificacion', { ...json('POST', b), auth: false }),
  recuperar: (b) => request(AUTH, '/api/auth/recuperar', { ...json('POST', b), auth: false }),
  restablecer: (b) => request(AUTH, '/api/auth/restablecer', { ...json('POST', b), auth: false }),
  canjear: (codigo) => request(AUTH, '/api/auth/oauth/token', { ...json('POST', { codigo }), auth: false }),
  perfil: () => request(AUTH, '/api/auth/perfil'),
  oauthUrl: (proveedor) => `${AUTH}/api/auth/${proveedor}`,
};

// ---- gestión de personal (puerto 3000) ----
export const gestionApi = {
  usuarios: {
    listar: () => request(GESTION, '/api/usuarios'),
    obtener: (id) => request(GESTION, `/api/usuarios/${id}`),
    crear: (b) => request(GESTION, '/api/usuarios', json('POST', b)),
    actualizar: (id, b) => request(GESTION, `/api/usuarios/${id}`, json('PUT', b)),
    eliminar: (id) => request(GESTION, `/api/usuarios/${id}`, json('DELETE')),
  },
  telefonos: {
    listar: () => request(GESTION, '/api/telefonos'),
    listarPorUsuario: (uid) => request(GESTION, `/api/telefonos/usuario/${uid}`),
    crear: (b) => request(GESTION, '/api/telefonos', json('POST', b)),
    actualizar: (id, b) => request(GESTION, `/api/telefonos/${id}`, json('PUT', b)),
    eliminar: (id) => request(GESTION, `/api/telefonos/${id}`, json('DELETE')),
  },
  redes: {
    listar: () => request(GESTION, '/api/redes-sociales'),
    crear: (b) => request(GESTION, '/api/redes-sociales', json('POST', b)),
    actualizar: (id, b) => request(GESTION, `/api/redes-sociales/${id}`, json('PUT', b)),
    eliminar: (id) => request(GESTION, `/api/redes-sociales/${id}`, json('DELETE')),
  },
  perfiles: {
    listar: () => request(GESTION, '/api/perfiles-sociales'),
    listarPorUsuario: (uid) => request(GESTION, `/api/perfiles-sociales/usuario/${uid}`),
    crear: (b) => request(GESTION, '/api/perfiles-sociales', json('POST', b)),
    actualizar: (rid, uid, b) => request(GESTION, `/api/perfiles-sociales/${rid}/${uid}`, json('PUT', b)),
    eliminar: (rid, uid) => request(GESTION, `/api/perfiles-sociales/${rid}/${uid}`, json('DELETE')),
  },
};

// ---- reportes (puerto 3002) ----
export const reportesApi = {
  personas: () => request(REPORTES, '/api/reportes/personas', { blob: true }),
};
