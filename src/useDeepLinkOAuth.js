import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

export default function useDeepLinkOAuth() {
  const nav = useNavigate();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = CapApp.addListener('appUrlOpen', ({ url }) => {
      try {
        const codigo = new URL(url).searchParams.get('codigo');
        if (codigo) nav(`/oauth/resultado?codigo=${codigo}`, { replace: true });
      } catch { /* enlace no válido */ }
    });
    return () => { handle.then((h) => h.remove()); };
  }, [nav]);
}