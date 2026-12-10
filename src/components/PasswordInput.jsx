import { useState } from 'react';

export default function PasswordInput({ value, onChange, autoComplete = 'new-password', placeholder }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="input-wrap">
      <input
        className="input"
        type={ver ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
      />
      <button
        type="button"
        className="link-btn"
        onClick={() => setVer(!ver)}
        aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {ver ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  );
}