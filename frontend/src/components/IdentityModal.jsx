import { Loader2, ShieldCheck, X } from 'lucide-react';
import { PARTICIPANTES } from '../constants/participantes';

export default function IdentityModal({
  usuario,
  fase,
  loading,
  error,
  onConfirm,
  onClose,
}) {
  if (!usuario) return null;

  const perfil = PARTICIPANTES[usuario.id];
  let acaoTexto = '';
  let botaoTexto = `Sim, sou ${usuario.nome}`;

  if (fase === 'AGUARDANDO_PRESENCA') {
    acaoTexto =
      'Confirmar que você está presente no seu dispositivo? Quando Adrian, Giovanna e Raí estiverem online ao mesmo tempo, a votação começa!';
    botaoTexto = 'Confirmar presença';
  } else if (fase === 'VOTACAO') {
    acaoTexto =
      'Você vai acessar a cédula secreta de votação. Seus próprios envios ficam ocultos.';
  } else if (usuario.preencheuTudo) {
    acaoTexto =
      'Você já enviou suas escolhas, mas ainda pode revisá-las antes de todos terminarem.';
  } else {
    acaoTexto =
      'Você vai enviar suas 3 fotos, seu Top 3 rolês e seus 3 melhores áudios do ano.';
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          aria-label="Fechar modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${
              perfil?.cor || 'from-amber-500 to-orange-600'
            } text-2xl font-bold text-white shadow-lg`}
          >
            {perfil?.inicial || usuario.nome[0]}
          </div>

          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
            Confirmação de Identidade
          </div>

          <h3 className="text-xl font-bold text-white">
            Você é mesmo o(a) {usuario.nome}?
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{acaoTexto}</p>

          {error && (
            <div className="mt-4 w-full rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <div className="mt-6 flex w-full gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800/70 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={() => onConfirm(usuario)}
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {botaoTexto}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
