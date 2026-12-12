import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Lock,
  LogOut,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  Vote,
} from 'lucide-react';
import api, {
  confirmarPresenca,
  getSavedUsuarioId,
  sairPresenca,
} from '../services/api';
import { PARTICIPANTES } from '../constants/participantes';
import UserCard from '../components/UserCard';
import IdentityModal from '../components/IdentityModal';
import ResetModal from '../components/ResetModal';

export default function Home() {
  const { ano: anoParam } = useParams();
  const navigate = useNavigate();
  const anoValido = /^\d{4}$/.test(anoParam || '');
  const ano = anoValido ? Number(anoParam) : 2026;

  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [modalError, setModalError] = useState('');
  const [highlightCards, setHighlightCards] = useState(false);
  const [meuUsuarioId, setMeuUsuarioId] = useState(() => getSavedUsuarioId(ano));
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetNotice, setResetNotice] = useState('');

  useEffect(() => {
    if (!anoValido) {
      navigate('/', { replace: true });
    }
  }, [anoValido, navigate]);

  useEffect(() => {
    setMeuUsuarioId(getSavedUsuarioId(ano));
  }, [ano]);

  const fetchStatus = async () => {
    try {
      const { data } = await api.get(`/status?ano=${ano}`);
      setStatus(data);
      setError('');
    } catch {
      setError('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!anoValido) return undefined;
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    const syncIdentity = () => setMeuUsuarioId(getSavedUsuarioId(ano));
    window.addEventListener('retrospectiva-identity-change', syncIdentity);

    return () => {
      clearInterval(interval);
      window.removeEventListener('retrospectiva-identity-change', syncIdentity);
    };
  }, [ano, anoValido]);

  if (!anoValido) return null;

  const handleOpenModal = (usuario) => {
    setModalError('');
    setSelectedUser(usuario);
  };

  const handleConfirmIdentity = async (usuario) => {
    try {
      setConfirming(true);
      setModalError('');
      const res = await confirmarPresenca(usuario.id, ano);
      setMeuUsuarioId(usuario.id);
      setSelectedUser(null);

      await fetchStatus();

      if (status?.fase === 'PREENCHIMENTO') {
        navigate(`/${ano}/preencher/${usuario.id}`);
      } else if (status?.fase === 'VOTACAO' || res?.votacaoIniciada) {
        navigate(`/${ano}/votar/${usuario.id}`);
      }
    } catch (err) {
      setModalError(
        err?.response?.data?.error ||
          'Não foi possível confirmar sua identidade neste dispositivo.'
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleTrocarDispositivo = async () => {
    await sairPresenca(meuUsuarioId, ano);
    setMeuUsuarioId('');
    fetchStatus();
  };

  const handleResetSuccess = (res) => {
    setResetModalOpen(false);
    setMeuUsuarioId('');
    if (res?.arquivado && res?.pastaArquivada) {
      setResetNotice(`Dados arquivados em ${res.pastaArquivada}/ e edição ${ano} reiniciada.`);
    } else {
      setResetNotice(`Edição ${ano} reiniciada para a fase inicial.`);
    }
    fetchStatus();
  };

  const fase = status?.fase || 'PREENCHIMENTO';
  const totalPreenchidos = status?.totalPreenchidos || 0;
  const totalOnline = status?.totalOnline || 0;
  const totalVotados = status?.totalVotados || 0;

  const meuUsuario = status?.usuarios?.find((u) => u.id === meuUsuarioId);
  const meuPerfil = PARTICIPANTES[meuUsuarioId];

  const etapas = [
    { id: 'PREENCHIMENTO', label: `1. Submissões (${totalPreenchidos}/3)`, done: totalPreenchidos === 3 },
    {
      id: 'AGUARDANDO_PRESENCA',
      label: `2. Presença (${totalOnline}/3)`,
      done: Boolean(status?.votacaoIniciada) || totalVotados === 3,
    },
    { id: 'VOTACAO', label: `3. Votação (${totalVotados}/3)`, done: totalVotados === 3 },
    { id: 'RESULTADO', label: '4. Resultados', done: fase === 'RESULTADO' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col justify-between px-4 py-8 sm:px-6 lg:px-8">
        {/* Top bar: back to Retrospec AGR + connected device */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Retrospec AGR
          </button>

          {meuPerfil && (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-4 py-1.5 text-xs text-zinc-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>
                Conectado como <strong className="text-white">{meuPerfil.nome}</strong>
              </span>
              <button
                type="button"
                onClick={handleTrocarDispositivo}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300 transition hover:bg-zinc-700 hover:text-white"
              >
                <LogOut className="h-3 w-3" />
                Trocar
              </button>
            </div>
          )}
        </div>

        {/* Header */}
        <header className="text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Edição {ano}
          </div>

          <h1 className="bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            Retrospectiva {ano}
          </h1>
          <p className="mt-3 text-sm text-zinc-400 sm:text-lg">
            Adrian, Giovanna &amp; Raí — Celebrando as melhores fotos, rolês e áudios do ano
          </p>

          {/* Phase Stepper */}
          <div className="mx-auto mt-7 flex max-w-3xl flex-wrap items-center justify-center gap-2 sm:gap-3">
            {etapas.map((etapa) => {
              const isActive = fase === etapa.id;
              return (
                <div
                  key={etapa.id}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 sm:text-xs ${
                    etapa.done && !isActive
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : isActive
                        ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-sm shadow-amber-500/20'
                        : 'border-zinc-800 bg-zinc-900/60 text-zinc-500'
                  }`}
                >
                  {etapa.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Award className="h-3.5 w-3.5" />
                  )}
                  <span>{etapa.label}</span>
                </div>
              );
            })}
          </div>
        </header>

        {/* Main 3 User Cards */}
        <main className="my-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/50"
                />
              ))}
            </div>
          ) : error ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
              <p className="text-sm font-medium text-rose-300">{error}</p>
              <button
                type="button"
                onClick={fetchStatus}
                className="mt-4 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 rounded-3xl transition-all duration-500 md:grid-cols-3 ${
                highlightCards ? 'ring-2 ring-emerald-500/50 ring-offset-8 ring-offset-zinc-950' : ''
              }`}
            >
              {status?.usuarios?.map((usuario) => (
                <UserCard
                  key={usuario.id}
                  usuario={usuario}
                  fase={fase}
                  isMe={meuUsuarioId === usuario.id}
                  onSelect={handleOpenModal}
                />
              ))}
            </div>
          )}
        </main>

        {/* Central Footer Action */}
        <footer className="flex flex-col items-center gap-3 text-center">
          {fase === 'PREENCHIMENTO' && (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center gap-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/80 px-6 py-4 text-sm font-semibold text-zinc-400"
            >
              <Lock className="h-4 w-4 text-zinc-500" />
              Aguardando amigos preencherem ({totalPreenchidos}/3)
            </button>
          )}

          {fase === 'AGUARDANDO_PRESENCA' && (
            <button
              type="button"
              onClick={() => {
                if (!meuUsuario?.online) {
                  setHighlightCards(true);
                  setTimeout(() => setHighlightCards(false), 1800);
                }
              }}
              className={`inline-flex items-center gap-2.5 rounded-2xl px-7 py-4 text-sm font-bold transition sm:text-base ${
                meuUsuario?.online
                  ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                  : 'animate-pulse bg-gradient-to-r from-amber-500 to-orange-500 text-zinc-950 shadow-xl shadow-amber-500/20'
              }`}
            >
              {meuUsuario?.online ? (
                <>
                  <Users className="h-5 w-5 text-amber-300" />
                  Você está online! Aguardando todos os dispositivos ({totalOnline}/3)
                </>
              ) : (
                <>
                  <Smartphone className="h-5 w-5" />
                  Toque no seu nome acima para confirmar presença ({totalOnline}/3 online)
                </>
              )}
            </button>
          )}

          {fase === 'VOTACAO' && (
            <button
              type="button"
              onClick={() => {
                if (meuUsuario && !meuUsuario.votouTudo) {
                  navigate(`/${ano}/votar/${meuUsuario.id}`);
                } else {
                  setHighlightCards(true);
                  setTimeout(() => setHighlightCards(false), 1800);
                }
              }}
              className="inline-flex animate-pulse items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-8 py-4 text-sm font-bold text-zinc-950 shadow-xl shadow-emerald-500/25 transition hover:brightness-110 sm:text-base"
            >
              <Vote className="h-5 w-5" />
              {meuUsuario && !meuUsuario.votouTudo
                ? `Votação Liberada! Abrir cédula de ${meuUsuario.nome}`
                : `Votação Liberada! Clique no seu nome para votar (${totalVotados}/3)`}
            </button>
          )}

          {fase === 'RESULTADO' && (
            <button
              type="button"
              onClick={() => navigate(`/${ano}/resultados`)}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 px-9 py-4 text-base font-extrabold text-zinc-950 shadow-2xl shadow-amber-500/30 transition hover:scale-105 hover:brightness-110"
            >
              <Trophy className="h-5 w-5" />
              Ver Resultados do Ano
            </button>
          )}

          <p className="max-w-md text-xs text-zinc-500">
            {fase === 'PREENCHIMENTO' &&
              'Todos os 3 precisam preencher e depois estar juntos nos celulares para iniciar a votação.'}
            {fase === 'AGUARDANDO_PRESENCA' &&
              'Sala de espera: assim que os 3 estiverem conectados ao mesmo tempo em seus dispositivos, a votação começa!'}
            {fase === 'VOTACAO' &&
              'Seus envios ficam ocultos para você na hora de votar.'}
            {fase === 'RESULTADO' &&
              'Todos os votos foram computados. Hora da cerimônia!'}
          </p>

          {resetNotice && (
            <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-300">
              {resetNotice}
            </div>
          )}

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/70 px-3.5 py-2 text-xs font-medium text-zinc-400 transition hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar e arquivar {ano}
          </button>
        </footer>
      </div>

      <IdentityModal
        usuario={selectedUser}
        fase={fase}
        loading={confirming}
        error={modalError}
        onConfirm={handleConfirmIdentity}
        onClose={() => setSelectedUser(null)}
      />

      <ResetModal
        open={resetModalOpen}
        anoInicial={ano}
        onClose={() => setResetModalOpen(false)}
        onSuccess={handleResetSuccess}
      />
    </div>
  );
}
