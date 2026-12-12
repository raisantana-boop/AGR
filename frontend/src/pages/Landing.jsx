import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, Loader2, PlusCircle, Sparkles, Trophy } from 'lucide-react';
import { getAnos, iniciarAno } from '../services/api';

function descreverEdicao(info) {
  if (!info || !info.existe) {
    return {
      badge: 'Nova edição',
      badgeClass: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
      Icon: PlusCircle,
      resumo: 'Ainda não iniciada — clique para criar e preencher depois.',
      cta: 'Criar edição 2025',
    };
  }

  if (info.fase === 'RESULTADO') {
    return {
      badge: 'Finalizada (3/3)',
      badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
      Icon: Trophy,
      resumo: 'Todos votaram. Resultados disponíveis para visualização.',
      cta: `Abrir ${info.ano}`,
    };
  }

  if (info.fase === 'VOTACAO' || info.fase === 'AGUARDANDO_PRESENCA') {
    return {
      badge: `Votação (${info.totalVotados}/3)`,
      badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
      Icon: CheckCircle2,
      resumo: 'Submissões completas! Pronto para presença e votação.',
      cta: `Abrir ${info.ano}`,
    };
  }

  return {
    badge: `Preenchimento (${info.totalPreenchidos}/3)`,
    badgeClass: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
    Icon: Clock,
    resumo:
      info.totalPreenchidos === 0
        ? 'Edição aberta — aguardando o envio dos 3 amigos.'
        : `${info.totalPreenchidos} de 3 participantes já enviaram suas escolhas.`,
    cta: `Entrar em ${info.ano}`,
  };
}

export default function Landing() {
  const navigate = useNavigate();
  const [anos, setAnos] = useState([
    { ano: 2025, existe: false, fase: 'NAO_INICIADA', totalPreenchidos: 0, totalVotados: 0 },
    { ano: 2026, existe: true, fase: 'PREENCHIMENTO', totalPreenchidos: 0, totalVotados: 0 },
  ]);
  const [loading, setLoading] = useState(true);
  const [abrindoAno, setAbrindoAno] = useState(null);
  const [error, setError] = useState('');

  const carregarAnos = async () => {
    try {
      const data = await getAnos();
      if (Array.isArray(data?.anos)) {
        setAnos(data.anos.filter((a) => a.ano === 2025 || a.ano === 2026));
      }
      setError('');
    } catch {
      setError('Não foi possível conectar ao servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarAnos();
    const interval = setInterval(carregarAnos, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSelecionarAno = async (ano) => {
    try {
      setAbrindoAno(ano);
      setError('');
      await iniciarAno(ano);
      navigate(`/${ano}`);
    } catch (err) {
      setError(err?.response?.data?.error || `Erro ao abrir a edição ${ano}.`);
    } finally {
      setAbrindoAno(null);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Adrian, Giovanna &amp; Raí
          </div>

          <h1 className="bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
            Retrospec AGR
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base">
            Escolha a edição de 2025 para criar um novo espaço de preenchimento ou entre em 2026 para continuar a retrospectiva atual.
          </p>
        </header>

        {error && (
          <div className="mx-auto mb-6 max-w-md rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-center text-xs font-medium text-rose-300">
            {error}
          </div>
        )}

        <main className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[2025, 2026].map((anoNum) => {
            const info = anos.find((a) => a.ano === anoNum) || {
              ano: anoNum,
              existe: anoNum === 2026,
              fase: anoNum === 2026 ? 'PREENCHIMENTO' : 'NAO_INICIADA',
              totalPreenchidos: 0,
              totalVotados: 0,
            };

            const meta = descreverEdicao(info);
            const Icon = meta.Icon;
            const is2026 = anoNum === 2026;
            const carregandoEste = abrindoAno === anoNum;

            return (
              <button
                key={anoNum}
                type="button"
                disabled={abrindoAno !== null}
                onClick={() => handleSelecionarAno(anoNum)}
                className={`group relative flex flex-col justify-between rounded-3xl border p-7 text-left backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl disabled:opacity-70 ${
                  is2026
                    ? 'border-amber-500/35 bg-gradient-to-b from-amber-500/10 via-zinc-900/90 to-zinc-900 hover:border-amber-400/70 hover:shadow-amber-500/10'
                    : 'border-zinc-800 bg-gradient-to-b from-zinc-900/90 to-zinc-950 hover:border-sky-400/60 hover:shadow-sky-500/10'
                }`}
              >
                <div>
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl border ${
                        is2026
                          ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                          : 'border-sky-400/30 bg-sky-500/15 text-sky-300'
                      }`}
                    >
                      <Calendar className="h-5 w-5" />
                    </span>

                    {loading ? (
                      <span className="h-6 w-24 animate-pulse rounded-full bg-zinc-800" />
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {meta.badge}
                      </span>
                    )}
                  </div>

                  <h2 className="text-4xl font-extrabold tracking-tight text-white">
                    {anoNum}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {meta.resumo}
                  </p>
                </div>

                <div
                  className={`mt-8 inline-flex items-center gap-2 text-sm font-bold transition ${
                    is2026 ? 'text-amber-300' : 'text-sky-300'
                  }`}
                >
                  {carregandoEste ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Abrindo edição...
                    </>
                  ) : (
                    <>
                      <span>{meta.cta}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </main>
      </div>
    </div>
  );
}
