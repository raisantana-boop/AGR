import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Loader2,
  MapPin,
  Mic,
  Save,
} from 'lucide-react';
import api, { confirmarPresenca } from '../services/api';
import { PARTICIPANTES } from '../constants/participantes';
import MediaUploader from '../components/MediaUploader';

const PASSOS = [
  { id: 1, titulo: 'Fotos do Ano', icon: Camera },
  { id: 2, titulo: 'Top 3 Rolês', icon: MapPin },
  { id: 3, titulo: 'Melhores Áudios', icon: Mic },
];

export default function Preencher() {
  const { ano: anoParam, usuarioId } = useParams();
  const ano = /^\d{4}$/.test(anoParam || '') ? Number(anoParam) : 2026;
  const navigate = useNavigate();
  const perfil = PARTICIPANTES[usuarioId];

  const [passo, setPasso] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [midias, setMidias] = useState({});
  const [roles, setRoles] = useState([
    { posicao: 1, titulo: '', descricao: '' },
    { posicao: 2, titulo: '', descricao: '' },
    { posicao: 3, titulo: '', descricao: '' },
  ]);

  useEffect(() => {
    if (!perfil) {
      navigate(`/${ano}`);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        confirmarPresenca(usuarioId, ano).catch(() => {});
        const [statusRes, subRes] = await Promise.all([
          api.get(`/status?ano=${ano}`),
          api.get(`/submissoes/${usuarioId}?ano=${ano}`),
        ]);

        if (statusRes.data.fase !== 'PREENCHIMENTO') {
          setError('A fase de preenchimento já foi encerrada porque os 3 amigos finalizaram.');
        }

        const midiasMap = {};
        for (const m of subRes.data.midias || []) {
          midiasMap[m.categoria] = {
            tipo: m.tipo,
            categoria: m.categoria,
            url: m.url,
            legenda: m.legenda || '',
          };
        }
        setMidias(midiasMap);

        if (subRes.data.roles?.length) {
          setRoles(
            [1, 2, 3].map((pos) => {
              const found = subRes.data.roles.find((r) => r.posicao === pos);
              return {
                posicao: pos,
                titulo: found?.titulo || '',
                descricao: found?.descricao || '',
              };
            })
          );
        }
      } catch (err) {
        setError(err?.response?.data?.error || 'Erro ao carregar seus dados.');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [ano, usuarioId, perfil, navigate]);

  if (!perfil) return null;

  const fotoSlots = [
    {
      categoria: 'FOTO_TRIO',
      titulo: 'Foto dos 3 juntos',
      descricao: 'A melhor foto de Adrian, Giovanna e Raí juntos neste ano',
    },
    ...perfil.duplas,
  ];

  const audioSlots = perfil.audios;

  const updateMidia = (tipo, categoria, payload) => {
    setMidias((prev) => ({
      ...prev,
      [categoria]: {
        tipo,
        categoria,
        url: payload.url || '',
        legenda: payload.legenda || '',
      },
    }));
  };

  const updateRole = (posicao, field, value) => {
    setRoles((prev) =>
      prev.map((r) => (r.posicao === posicao ? { ...r, [field]: value } : r))
    );
  };

  const fotosCompletas = fotoSlots.every((slot) => Boolean(midias[slot.categoria]?.url));
  const rolesCompletos = roles.every((r) => r.titulo.trim().length > 0);
  const audiosCompletos = audioSlots.every((slot) => Boolean(midias[slot.categoria]?.url));

  const validateCurrentStep = () => {
    setError('');
    if (passo === 1 && !fotosCompletas) {
      setError('Envie todas as 3 fotos antes de avançar para o próximo passo.');
      return false;
    }
    if (passo === 2 && !rolesCompletos) {
      setError('Preencha o título dos seus 3 melhores rolês antes de avançar.');
      return false;
    }
    if (passo === 3 && !audiosCompletos) {
      setError('Envie todos os 3 áudios antes de salvar.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setPasso((p) => Math.min(3, p + 1));
    }
  };

  const handleSubmit = async () => {
    if (!fotosCompletas) {
      setPasso(1);
      setError('Confira o Passo 1: todas as 3 fotos são obrigatórias.');
      return;
    }
    if (!rolesCompletos) {
      setPasso(2);
      setError('Confira o Passo 2: preencha os títulos dos 3 rolês.');
      return;
    }
    if (!audiosCompletos) {
      setError('Confira o Passo 3: todos os 3 áudios são obrigatórios.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      const midiasPayload = [
        ...fotoSlots.map((s) => ({
          tipo: 'FOTO',
          categoria: s.categoria,
          url: midias[s.categoria]?.url,
          legenda: midias[s.categoria]?.legenda || '',
        })),
        ...audioSlots.map((s) => ({
          tipo: 'AUDIO',
          categoria: s.categoria,
          url: midias[s.categoria]?.url,
          legenda: midias[s.categoria]?.legenda || '',
        })),
      ];

      await api.post(`/submissoes/${usuarioId}`, {
        ano,
        midias: midiasPayload,
        roles,
      });

      setSuccessMsg('Escolhas salvas com sucesso! Redirecionando...');
      setTimeout(() => navigate(`/${ano}`), 900);
    } catch (err) {
      setError(err?.response?.data?.error || 'Erro ao salvar suas escolhas.');
    } finally {
      setSaving(false);
    }
  };

  const medalhas = ['1º Lugar', '2º Lugar', '3º Lugar'];

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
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
              <p className="text-xs text-zinc-400">Enviando como</p>
              <p className="text-sm font-bold text-white">{perfil.nome}</p>
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="mb-8 grid grid-cols-3 gap-3">
          {PASSOS.map((item) => {
            const Icon = item.icon;
            const active = passo === item.id;
            const done =
              (item.id === 1 && fotosCompletas) ||
              (item.id === 2 && rolesCompletos) ||
              (item.id === 3 && audiosCompletos);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setError('');
                  setPasso(item.id);
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                    : done
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                {done && !active ? <Check className="h-4 w-4 text-emerald-400" /> : <Icon className="h-4 w-4" />}
                <span className="hidden sm:inline">Passo {item.id}:</span> {item.titulo}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/40">
            <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
          </div>
        ) : (
          <>
            {/* Step 1: Photos */}
            {passo === 1 && (
              <section>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-white">Passo 1 — Fotos do Ano</h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Escolha suas 3 fotos favoritas para concorrer na premiação.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {fotoSlots.map((slot) => (
                    <MediaUploader
                      key={slot.categoria}
                      tipo="FOTO"
                      titulo={slot.titulo}
                      descricao={slot.descricao}
                      value={midias[slot.categoria]}
                      onChange={(val) => updateMidia('FOTO', slot.categoria, val)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Step 2: Top 3 Roles */}
            {passo === 2 && (
              <section>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-white">Passo 2 — Top 3 Melhores Rolês</h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Liste os 3 melhores rolês que marcaram o ano. Todos os rolês enviados pelos amigos concorrem ao prêmio principal!
                  </p>
                </div>

                <div className="space-y-4">
                  {roles.map((role, idx) => (
                    <div
                      key={role.posicao}
                      className="rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                          {medalhas[idx]}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                            Título do rolê *
                          </label>
                          <input
                            type="text"
                            maxLength={90}
                            value={role.titulo}
                            onChange={(e) => updateRole(role.posicao, 'titulo', e.target.value)}
                            placeholder="Ex: Viagem para a praia / Show no sábado"
                            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-amber-500/60"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                            Breve descrição (opcional)
                          </label>
                          <input
                            type="text"
                            maxLength={180}
                            value={role.descricao}
                            onChange={(e) => updateRole(role.posicao, 'descricao', e.target.value)}
                            placeholder="Ex: Melhor fim de semana do ano, rimos demais"
                            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-amber-500/60"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Step 3: Audios */}
            {passo === 3 && (
              <section>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-white">Passo 3 — Melhores Áudios</h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Envie áudios do WhatsApp (.ogg, .opus, .mp3, .m4a) e teste no player antes de salvar.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {audioSlots.map((slot) => (
                    <MediaUploader
                      key={slot.categoria}
                      tipo="AUDIO"
                      titulo={slot.titulo}
                      descricao={slot.descricao}
                      value={midias[slot.categoria]}
                      onChange={(val) => updateMidia('AUDIO', slot.categoria, val)}
                    />
                  ))}
                </div>
              </section>
            )}

            {error && (
              <div className="mt-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-300">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
                {successMsg}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-zinc-800/80 pt-6">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setPasso((p) => Math.max(1, p - 1));
                }}
                disabled={passo === 1}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Anterior
              </button>

              {passo < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
                >
                  Próximo Passo
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-7 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Salvar Minhas Escolhas
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
