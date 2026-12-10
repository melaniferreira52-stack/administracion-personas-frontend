import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { reportesApi } from './api.js';
import { hoyISO } from './utils.js';

const blobABase64 = (blob) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onloadend = () => res(String(r.result).split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });

export async function descargarReporte() {
  const blob = await reportesApi.personas();
  const nombre = `reporte_personas_${hoyISO()}.pdf`;

  if (Capacitor.isNativePlatform()) {
    const data = await blobABase64(blob);
    const { uri } = await Filesystem.writeFile({ path: nombre, data, directory: Directory.Cache });
    await Share.share({ title: nombre, url: uri, dialogTitle: 'Abrir o guardar reporte' });
    return;
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}