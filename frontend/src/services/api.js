import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

const DEVICE_ID_KEY = 'retrospectiva_device_id';

function usuarioKey(ano) {
  return `retrospectiva_usuario_${ano || 2026}`;
}

export function getDeviceId() {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function getSavedUsuarioId(ano = 2026) {
  return localStorage.getItem(usuarioKey(ano)) || '';
}

export function setSavedUsuarioId(usuarioId, ano = 2026) {
  if (usuarioId) {
    localStorage.setItem(usuarioKey(ano), usuarioId);
    window.dispatchEvent(new Event('retrospectiva-identity-change'));
  }
}

export function clearSavedUsuarioId(ano = 2026) {
  localStorage.removeItem(usuarioKey(ano));
  window.dispatchEvent(new Event('retrospectiva-identity-change'));
}

export async function getAnos() {
  const { data } = await api.get('/anos');
  return data;
}

export async function iniciarAno(ano) {
  const { data } = await api.post(`/anos/${ano}/iniciar`);
  return data;
}

export async function confirmarPresenca(usuarioId, ano = 2026) {
  const deviceId = getDeviceId();
  const { data } = await api.post(`/presenca/${usuarioId}`, { deviceId, ano });
  setSavedUsuarioId(usuarioId, ano);
  return data;
}

export async function sairPresenca(usuarioId, ano = 2026) {
  if (!usuarioId) return;
  const deviceId = getDeviceId();
  try {
    await api.post('/presenca/sair', { usuarioId, deviceId, ano });
  } catch {
    // ignore network error on leave
  } finally {
    clearSavedUsuarioId(ano);
  }
}

export async function reiniciarRetrospectiva(ano = 2026) {
  const { data } = await api.post('/reiniciar', { ano });
  clearSavedUsuarioId(ano);
  return data;
}

export async function uploadMidia(file, onProgress) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return response.data;
}

export default api;
