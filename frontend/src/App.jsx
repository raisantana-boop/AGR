import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Preencher from './pages/Preencher';
import Votar from './pages/Votar';
import Resultados from './pages/Resultados';
import api, { getDeviceId, getSavedUsuarioId } from './services/api';

function extractAnoFromPath(pathname) {
  const match = pathname.match(/^\/(\d{4})(\/|$)/);
  return match ? Number(match[1]) : null;
}

function PresenceHeartbeat() {
  const { pathname } = useLocation();

  useEffect(() => {
    const sendPing = () => {
      const ano = extractAnoFromPath(pathname);
      if (!ano) return;
      const usuarioId = getSavedUsuarioId(ano);
      if (!usuarioId) return;
      api
        .post('/presenca/ping', {
          usuarioId,
          deviceId: getDeviceId(),
          ano,
        })
        .catch(() => {});
    };

    sendPing();
    const interval = setInterval(sendPing, 3000);
    window.addEventListener('retrospectiva-identity-change', sendPing);

    const handlePageHide = () => {
      const ano = extractAnoFromPath(pathname);
      if (!ano) return;
      const usuarioId = getSavedUsuarioId(ano);
      if (!usuarioId || !navigator.sendBeacon) return;
      const blob = new Blob(
        [JSON.stringify({ usuarioId, deviceId: getDeviceId(), ano })],
        { type: 'application/json' }
      );
      navigator.sendBeacon('/api/presenca/sair', blob);
    };

    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(interval);
      window.removeEventListener('retrospectiva-identity-change', sendPing);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <PresenceHeartbeat />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/:ano" element={<Home />} />
        <Route path="/:ano/preencher/:usuarioId" element={<Preencher />} />
        <Route path="/:ano/votar/:usuarioId" element={<Votar />} />
        <Route path="/:ano/resultados" element={<Resultados />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
