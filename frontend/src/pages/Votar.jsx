import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  EyeOff,
  Loader2,
  Medal,
  Sparkles,
  Vote,
} from 'lucide-react';
import api, { confirmarPresenca } from '../services/api';
import { PARTICIPANTES } from '../constants/participantes';
import AudioPlayer from '../components/AudioPlayer';

const MEDALHAS = [
  {
    key: 'ouro',
    label: 'Ouro',
    pontos: '3 pts',
    activeBtn: 'border-amber-400 bg-amber-400 text-zinc-950 shadow-md shadow-amber-500/20',
    activeCard: 'border-amber-400 bg-amber-500/10 ring-2 ring-amber-400',
    slotBorder: 'border-amber-400/50 bg-amber-500/10 text-amber-200',
    badgeText: 'text-amber-300',
  },
  {
    key: 'prata',
    label: 'Prata',
    pontos: '2 pts',
    activeBtn: 'border-slate-300 bg-slate-200 text-zinc-950 shadow-md shadow-slate-300/20',
    activeCard: 'border-slate-300 bg-slate-300/10 ring-2 ring-slate-300',
    slotBorder: 'border-slate-300/50 bg-slate-300/10 text-slate-200',
    badgeText: 'text-slate-300',
  },
  {
    key: 'bronze',
    label: 'Bronze',
    pontos: '1 pt',
    activeBtn: 'border-orange-400 bg-orange-400 text-zinc-950 shadow-md shadow-orange-500/20',
    activeCard: 'border-orange-400 bg-orange-500/10 ring-2 ring-orange-400',
    slotBorder: 'border-orange-400/50 bg-orange-500/10 text-orange-200',
    badgeText: 'text-orange-300',
  },
];

export default function Votar() {
  const { ano: anoParam, usuarioId } = useParams();
  const ano = /^\d{4}$/.test(anoParam || '') ? Number(anoParam) : 2026;
  const navigate = useNavigate();
  const perfil = PARTICIPANTES[usuarioId];

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [jaVotou, setJaVotou] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [escolhas, setEscolhas] = useState({});

  useEffect(() => {
    if (!perfil) {
      navigate(`/${ano}`);
      return;
    }

    async function loadCedula() {
      try {
        setLoading(true);
        confirmarPresenca(usuarioId, ano).catch(() => {});
        const { data } = await api.get(`/votacao/${usuarioId}?ano=${ano}`);
        setJaVotou(Boolean(data.usuario?.votouTudo));
        setCategorias(data.categorias || []);
      } catch (err) {
        setError(err?.response?.data?.error || 'Não foi possível carregar a votação.');
      } finally {
        setLoading(false);
      }
    }

    loadCedula();
  }, [ano, usuarioId, perfil, navigate]);

  if (!perfil) return null;

  const isCategoriaRespondida = (cat) => {
    const val = escolhas[cat.id];
    if (cat.tipo === 'ROLE') {
      return Boolean(val?.ouro && val?.prata && val?.bronze);
    }
    return Boolean(val);
  };

  const totalCategorias = categorias.length;
  const totalRespondidas = categorias.filter(isCategoriaRespondida).length;
  const tudoRespondido = totalCategorias > 0 && totalRespondidas === totalCategorias;

  const selecionarOpcao = (categoriaId, itemId) => {
    setEscolhas((prev) => ({
      ...prev,
      [categoriaId]: itemId,
    }));
  };

  const selecionarMedalhaRole = (categoriaId, medalhaKey, itemId) => {
    setEscolhas((prev) => {
      const atual = prev[categoriaId] || { ouro: '', prata: '', bronze: '' };
      const jaTemEssaMedalha = atual[medalhaKey] === itemId;

      const proximo = {
        ouro: atual.ouro === itemId ? '' : atual.ouro,
        prata: atual.prata === itemId ? '' : atual.prata,
        bronze: atual.bronze === itemId ? '' : atual.bronze,
      };

      proximo[medalhaKey] = jaTemEssaMedalha ? '' : itemId;

      return {
        ...prev,
        [categoriaId]: proximo,
      };
    });
  };

  const handleConfirmarVotos = async () => {
    if (!tudoRespondido) return;

    try {
      setSubmitting(true);
      setError('');

      const votos = categorias.map((cat) =>
        cat.tipo === 'ROLE'
          ? { categoria: cat.id, podio: escolhas[cat.id] }
          : { categoria: cat.id, itemVotadoId: escolhas[cat.id] }
      );

      await api.post(`/votacao/${usuarioId}`, { ano, votos });
      navigate(`/${ano}`);
    } catch (err) {
      setError(err?.response?.data?.error || 'Erro ao registrar seus votos.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(`/${ano}`)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início ({ano})
          </button>

          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${perfil.cor} font-bold text-white`}
            >
              {perfil.inicial}
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-400">Votação secreta de</p>
              <p className="text-sm font-bold text-white">{perfil.nome}</p>
            </div>
          </div>
        </div>

        {/* Hero Notice */}
        <div className="mb-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-xl font-bold text-white sm:text-2xl">
                <Vote className="h-6 w-6 text-emerald-400" />
                Cédula de Votação
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-200/90">
                <EyeOff className="h-4 w-4 shrink-0 text-emerald-400" />
                Escolha o melhor (seus envios foram ocultados)
              </p>
            </div>

            {!loading && !jaVotou && totalCategorias > 0 && (
              <div className="rounded-xl border border-emerald-500/30 bg-zinc-950/70 px-4 py-2 text-center">
                <span className="text-xs text-zinc-400">Progresso</span>
                <p className="text-base font-bold text-emerald-400 tabular-nums">
                  {totalRespondidas} / {totalCategorias}
                </p>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/40">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          </div>
        ) : jaVotou ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-zinc-900 p-8 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">Seus votos já foram confirmados!</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Aguarde todos os amigos votarem para desbloquear a tela de resultados.
            </p>
            <button
              type="button"
              onClick={() => navigate(`/${ano}`)}
              className="mt-6 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              Voltar para a Home
            </button>
          </div>
        ) : error && categorias.length === 0 ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
            <p className="text-sm font-medium text-rose-300">{error}</p>
            <button
              type="button"
              onClick={() => navigate(`/${ano}`)}
              className="mt-4 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white"
            >
              Voltar para a Home
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-8">
              {categorias.map((categoria, index) => {
                const respondida = isCategoriaRespondida(categoria);
                const podioAtual = escolhas[categoria.id] || { ouro: '', prata: '', bronze: '' };

                return (
                  <section
                    key={categoria.id}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                          Categoria {index + 1} de {totalCategorias}
                        </span>
                        <h2 className="text-lg font-bold text-white sm:text-xl">
                          {categoria.titulo}
                        </h2>
                        {categoria.subtitulo && (
                          <p className="text-xs text-zinc-400">{categoria.subtitulo}</p>
                        )}
                      </div>

                      {respondida && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {categoria.tipo === 'ROLE' ? 'Pódio Completo' : 'Selecionado'}
                        </span>
                      )}
                    </div>

                    {/* Pódio Preview para Melhor Rolê */}
                    {categoria.tipo === 'ROLE' && (
                      <div className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {MEDALHAS.map((m) => {
                          const escolhido = categoria.opcoes.find(
                            (o) => o.id === podioAtual[m.key]
                          );
                          return (
                            <div
                              key={m.key}
                              className={`rounded-xl border px-3.5 py-2.5 text-xs transition ${
                                escolhido
                                  ? m.slotBorder
                                  : 'border-zinc-800 bg-zinc-950/60 text-zinc-500'
                              }`}
                            >
                              <div className="flex items-center justify-between font-bold">
                                <span className="inline-flex items-center gap-1">
                                  <Medal className="h-3.5 w-3.5" />
                                  {m.label}
                                </span>
                                <span className="opacity-80">{m.pontos}</span>
                              </div>
                              <p className="mt-1 truncate font-medium">
                                {escolhido ? escolhido.titulo : 'Selecione abaixo'}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div
                      className={`grid gap-4 ${
                        categoria.tipo === 'ROLE'
                          ? 'grid-cols-1 md:grid-cols-2'
                          : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {categoria.opcoes.map((opcao, opIdx) => {
                        if (categoria.tipo === 'ROLE') {
                          const medalhaAtiva = MEDALHAS.find(
                            (m) => podioAtual[m.key] === opcao.id
                          );

                          return (
                            <div
                              key={opcao.id}
                              className={`flex flex-col justify-between rounded-2xl border bg-zinc-950/75 p-4 transition-all ${
                                medalhaAtiva
                                  ? medalhaAtiva.activeCard
                                  : 'border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              <div>
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
                                    Rolê #{opIdx + 1}
                                  </span>
                                  {medalhaAtiva && (
                                    <span
                                      className={`inline-flex items-center gap-1 text-xs font-bold ${medalhaAtiva.badgeText}`}
                                    >
                                      <Award className="h-3.5 w-3.5" />
                                      {medalhaAtiva.label} ({medalhaAtiva.pontos})
                                    </span>
                                  )}
                                </div>

                                <h3 className="text-base font-bold text-white">{opcao.titulo}</h3>
                                {opcao.descricao && (
                                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                                    {opcao.descricao}
                                  </p>
                                )}
                              </div>

                              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-800/80 pt-3">
                                {MEDALHAS.map((m) => {
                                  const isBtnActive = podioAtual[m.key] === opcao.id;
                                  return (
                                    <button
                                      key={m.key}
                                      type="button"
                                      onClick={() =>
                                        selecionarMedalhaRole(categoria.id, m.key, opcao.id)
                                      }
                                      className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-xs font-bold transition ${
                                        isBtnActive
                                          ? m.activeBtn
                                          : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800'
                                      }`}
                                    >
                                      <span>{m.label}</span>
                                      <span className="text-[10px] font-medium opacity-80">
                                        {m.pontos}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }

                        const isSelected = escolhas[categoria.id] === opcao.id;

                        return (
                          <div
                            key={opcao.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => selecionarOpcao(categoria.id, opcao.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                selecionarOpcao(categoria.id, opcao.id);
                              }
                            }}
                            className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-zinc-950/75 p-4 transition-all ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500'
                                : 'border-zinc-800 hover:border-zinc-600'
                            }`}
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <span className="rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-400">
                                Opção {opIdx + 1}
                              </span>
                              <div
                                className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                                  isSelected
                                    ? 'border-emerald-400 bg-emerald-500 text-zinc-950'
                                    : 'border-zinc-700 bg-zinc-900'
                                }`}
                              >
                                {isSelected && <CheckCircle2 className="h-4 w-4" />}
                              </div>
                            </div>

                            {categoria.tipo === 'FOTO' && (
                              <div className="space-y-2.5">
                                <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                                  <img
                                    src={opcao.url}
                                    alt={opcao.legenda || `Opção ${opIdx + 1}`}
                                    className="h-60 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                                  />
                                </div>
                                {opcao.legenda && (
                                  <p className="text-sm font-medium text-zinc-200">
                                    “{opcao.legenda}”
                                  </p>
                                )}
                              </div>
                            )}

                            {categoria.tipo === 'AUDIO' && (
                              <div className="space-y-2.5">
                                <AudioPlayer
                                  src={opcao.url}
                                  label={`Áudio candidato #${opIdx + 1}`}
                                />
                                {opcao.legenda && (
                                  <p className="text-sm font-medium text-zinc-300">
                                    Contexto: <span className="text-zinc-100">{opcao.legenda}</span>
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
                {error}
              </div>
            )}

            {/* Bottom submit */}
            <div className="mt-10 flex flex-col items-center gap-3 border-t border-zinc-800 pt-8 text-center">
              <button
                type="button"
                disabled={!tudoRespondido || submitting}
                onClick={handleConfirmarVotos}
                className={`inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 text-base font-bold transition ${
                  tudoRespondido
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-zinc-950 shadow-xl shadow-emerald-500/25 hover:brightness-110'
                    : 'cursor-not-allowed border border-zinc-800 bg-zinc-900 text-zinc-500'
                }`}
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Sparkles className="h-5 w-5" />
                )}
                Confirmar Meus Votos
              </button>

              {!tudoRespondido && (
                <p className="text-xs text-zinc-500">
                  Complete todas as {totalCategorias} categorias (incluindo Ouro, Prata e Bronze nos rolês) para confirmar.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
