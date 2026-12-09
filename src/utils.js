export const hoyISO = () => new Date().toLocaleDateString('en-CA');

// '1990-05-12' -> '12/05/1990' (sin pasar por Date para evitar desfases de zona horaria)
export const formatoFecha = (iso) => {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
};

export const nombreCompleto = (p) =>
  [p.primer_nombre, p.segundo_nombre, p.primer_apellido, p.segundo_apellido].filter(Boolean).join(' ');

export const PASSWORD_OK = (v) => v.length >= 8 && /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v);
export const PASSWORD_MSG = 'Mínimo 8 caracteres, con mayúscula, minúscula y número';
