import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Award,
  ChevronDown,
  ChevronUp,
  Crown,
  Loader2,
  Lock,
  Medal,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import api from '../services/api';
import AudioPlayer from '../components/AudioPlayer';
import ResetModal from '../components/ResetModal';
import { PARTICIPANTES } from '../constants/participantes';

function dispararConfete() {
  confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.6 },
    colors: ['#fbbf24', '#10b981', '#f43f5e', '#38bdf8'],
  });
}

const PODIO_ESTILOS = [
  {
    titulo: '1º Lugar — Ouro',
    card: 'border-amber-400/50 bg-gradient-to-b from-amber-500/15 to-zinc-900/90',
    badge: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
    text: 'text-amber-300',
  },
  {
    titulo: '2º Lugar — Prata',
    card: 'border-slate-300/40 bg-gradient-to-b from-slate-300/10 to-zinc-900/90',
    badge: 'bg-slate-300/15 text-slate-200 border-slate-300/30',
    text: 'text-slate-200',
  },
  {
    titulo: '3º Lugar — Bronze',
    card: 'border-orange-400/40 bg-gradient-to-b from-orange-500/10 to-zinc-900/90',
    badge: 'bg-orange-400/15 text-orange-300 border-orange-400/30',
    text: 'text-orange-300',
  },
];

export default function Resultados() {
  const { ano: anoParam } = useParams();
  const ano = /^\d{4}$/.test(anoParam || '') ? Number(anoParam) : 2026;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dados, setDados] = useState(null);
  const [abertos, setAbertos] = useState({});
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    async function loadResultados() {
      try {
        setLoading(true);
        const { data } = await api.get(`/resultados?ano=${ano}`);
        setDados(data);
        dispararConfete();
      } catch (err) {
        setError(
          err?.response?.data?.error ||
            'Os resultados ainda não estão disponíveis.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadResultados();
  }, [ano]);

  const togglePlacar = (catId) => {
    setAbertos((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/3 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(`/${ano}`)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início ({ano})
          </button>

          {dados && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={dispararConfete}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
              >
                <PartyPopper className="h-4 w-4" />
                Soltar confete novamente
              </button>

              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
                Arquivar e reiniciar
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex h-72 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/40">
            <Loader2 className="h-9 w-9 animate-spin text-amber-400" />
          </div>
        ) : error ? (
          <div className="mx-auto max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <Lock className="mx-auto mb-3 h-10 w-10 text-amber-400" />
            <h1 className="text-xl font-bold text-white">Resultados Bloqueados</h1>
            <p className="mt-2 text-sm text-zinc-400">{error}</p>
            <button
              type="button"
              onClick={() => navigate(`/${ano}`)}
              className="mt-6 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-zinc-950 transition hover:brightness-110"
            >
              Ir para a Home ({ano})
            </button>
          </div>
        ) : (
          <>
            {/* Ceremony Hero */}
            <header className="mb-12 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Trophy className="h-4 w-4" />
                Cerimônia de Encerramento
              </div>

              <h1 className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
                Os Grandes Vencedores do Ano
              </h1>
              <p className="mt-3 text-sm text-zinc-400 sm:text-base">
                Todos os {dados.estatisticas.totalVotosComputados} votos secretos foram apurados.
              </p>

              {/* Overall Author Leaderboard */}
              <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
                {dados.estatisticas.rankingAutores.map((autor, idx) => {
                  const perfil = PARTICIPANTES[autor.id];
                  const isLider = idx === 0 && autor.vitorias > 0;
                  return (
                    <div
                      key={autor.id}
                      className={`relative rounded-2xl border p-4 text-center backdrop-blur ${
                        isLider
                          ? 'border-amber-400/60 bg-gradient-to-b from-amber-500/15 to-zinc-900/90 shadow-lg shadow-amber-500/10'
                          : 'border-zinc-800 bg-zinc-900/70'
                      }`}
                    >
                      {isLider && (
                        <Crown className="mx-auto mb-1 h-5 w-5 text-amber-400" />
                      )}
                      <div
                        className={`mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${
                          perfil?.cor || 'from-zinc-600 to-zinc-700'
                        } text-base font-bold text-white`}
                      >
                        {perfil?.inicial || autor.nome[0]}
                      </div>
                      <p className="text-base font-bold text-white">{autor.nome}</p>
                      <p className="mt-1 text-xs font-semibold text-amber-300">
                        {autor.vitorias} {autor.vitorias === 1 ? 'prêmio vencido' : 'prêmios vencidos'}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {autor.totalVotosRecebidos} votos recebidos no total
                      </p>
                    </div>
                  );
                })}
              </div>
            </header>

            {/* Category Winner Posters */}
            <div className="space-y-8">
              {dados.categorias.map((cat) => {
                const isPodio = cat.modo === 'PODIO';
                const badgeStatus = isPodio
                  ? cat.empate
                    ? `Empate no 1º Lugar (${cat.maxVotos} pts)`
                    : `Campeão com ${cat.maxVotos} pts`
                  : cat.empate
                    ? `Empate Técnico (${cat.maxVotos}x${cat.maxVotos})`
                    : cat.unanime
                      ? `Vencedor Unânime (${cat.maxVotos} ${cat.maxVotos === 1 ? 'voto' : 'votos'})`
                      : `Vencedor (${cat.maxVotos} ${cat.maxVotos === 1 ? 'voto' : 'votos'})`;

                const mostrarPlacar = Boolean(abertos[cat.id]);

                return (
                  <article
                    key={cat.id}
                    className="overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-b from-zinc-900 to-zinc-950 p-6 shadow-2xl"
                  >
                    <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800/80 pb-4">
                      <div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
                          <Sparkles className="h-3.5 w-3.5" />
                          Categoria Oficial
                        </span>
                        <h2 className="mt-1 text-2xl font-extrabold text-white">
                          {cat.titulo}
                        </h2>
                        {isPodio && cat.subtitulo && (
                          <p className="mt-0.5 text-xs text-zinc-400">{cat.subtitulo}</p>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                          cat.empate
                            ? 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-300'
                            : 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        <Award className="h-4 w-4" />
                        {badgeStatus}
                      </span>
                    </div>

                    {isPodio ? (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {(cat.podio || []).map((item, idx) => {
                          const estilo = PODIO_ESTILOS[idx] || PODIO_ESTILOS[2];
                          return (
                            <div
                              key={item.id}
                              className={`flex flex-col justify-between rounded-2xl border p-5 ${estilo.card}`}
                            >
                              <div>
                                <div className="mb-3 flex items-center justify-between gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${estilo.badge}`}
                                  >
                                    <Medal className="h-3.5 w-3.5" />
                                    {estilo.titulo}
                                  </span>
                                  <span className={`text-sm font-extrabold tabular-nums ${estilo.text}`}>
                                    {item.pontos} pts
                                  </span>
                                </div>

                                <h3 className="text-lg font-extrabold text-white">
                                  {item.titulo}
                                </h3>
                                {item.descricao && (
                                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                                    {item.descricao}
                                  </p>
                                )}
                              </div>

                              <div className="mt-4 space-y-2 border-t border-zinc-800/80 pt-3 text-xs">
                                <div className="flex items-center justify-between text-zinc-400">
                                  <span>
                                    Indicado por:{' '}
                                    <strong className="text-zinc-200">{item.autor.nome}</strong>
                                  </span>
                                </div>
                                <div className="flex gap-2 text-[11px] text-zinc-400">
                                  <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-300">
                                    Ouro: {item.ouro}
                                  </span>
                                  <span className="rounded bg-slate-300/10 px-2 py-0.5 text-slate-200">
                                    Prata: {item.prata}
                                  </span>
                                  <span className="rounded bg-orange-500/10 px-2 py-0.5 text-orange-300">
                                    Bronze: {item.bronze}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div
                        className={`grid gap-5 ${
                          cat.vencedores.length > 1
                            ? 'grid-cols-1 md:grid-cols-2'
                            : 'grid-cols-1'
                        }`}
                      >
                        {cat.vencedores.map((vencedor) => (
                          <div
                            key={vencedor.id}
                            className="rounded-2xl border border-amber-400/30 bg-zinc-900/90 p-5"
                          >
                            {cat.tipo === 'FOTO' && (
                              <div className="space-y-3">
                                <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                                  <img
                                    src={vencedor.url}
                                    alt={vencedor.legenda || cat.titulo}
                                    className="max-h-[420px] w-full bg-zinc-950 object-contain"
                                  />
                                </div>
                                {vencedor.legenda && (
                                  <p className="text-base font-medium text-zinc-100">
                                    “{vencedor.legenda}”
                                  </p>
                                )}
                              </div>
                            )}

                            {cat.tipo === 'AUDIO' && (
                              <div className="space-y-3">
                                <AudioPlayer
                                  src={vencedor.url}
                                  label={`Áudio Campeão — ${cat.titulo}`}
                                />
                                {vencedor.legenda && (
                                  <p className="text-sm font-medium text-zinc-200">
                                    “{vencedor.legenda}”
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3 text-xs">
                              <span className="font-semibold text-zinc-400">
                                Indicado por:{' '}
                                <span className="text-amber-300">{vencedor.autor.nome}</span>
                              </span>
                              <span className="rounded-lg bg-amber-500/10 px-2.5 py-1 font-bold text-amber-300">
                                {vencedor.votos} {vencedor.votos === 1 ? 'voto' : 'votos'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Expandable full breakdown */}
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => togglePlacar(cat.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-zinc-200"
                      >
                        {mostrarPlacar ? (
                          <>
                            <ChevronUp className="h-4 w-4" />
                            Ocultar todos os indicados
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" />
                            Ver todos os indicados e placar ({cat.candidatos.length})
                          </>
                        )}
                      </button>

                      {mostrarPlacar && (
                        <div className="mt-3 space-y-2 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                          {cat.candidatos.map((cand, idx) => (
                            <div
                              key={cand.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800/70 bg-zinc-900/60 px-3.5 py-2.5 text-xs"
                            >
                              <div className="flex items-center gap-3">
                                {isPodio && (
                                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 font-bold text-zinc-300">
                                    {idx + 1}º
                                  </span>
                                )}
                                {cand.tipo === 'FOTO' && (
                                  <img
                                    src={cand.url}
                                    alt={cand.legenda || 'Indicada'}
                                    className="h-10 w-10 rounded-lg object-cover"
                                  />
                                )}
                                <div>
                                  <p className="font-semibold text-zinc-200">
                                    {cand.tipo === 'ROLE'
                                      ? cand.titulo
                                      : cand.legenda || 'Sem legenda'}
                                  </p>
                                  <p className="text-zinc-500">
                                    Indicado por {cand.autor.nome}
                                  </p>
                                </div>
                              </div>

                              {isPodio ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] text-zinc-400">
                                    O:{cand.ouro} P:{cand.prata} B:{cand.bronze}
                                  </span>
                                  <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 font-bold text-amber-300 tabular-nums">
                                    {cand.pontos} pts
                                  </span>
                                </div>
                              ) : (
                                <span className="rounded-lg bg-zinc-800 px-2.5 py-1 font-bold text-zinc-200 tabular-nums">
                                  {cand.votos} {cand.votos === 1 ? 'voto' : 'votos'}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ResetModal
        open={resetModalOpen}
        anoInicial={ano}
        onClose={() => setResetModalOpen(false)}
        onSuccess={() => navigate(`/${ano}`)}
      />
    </div>
  );
}
