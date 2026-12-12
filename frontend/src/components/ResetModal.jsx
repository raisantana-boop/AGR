import { useEffect, useState } from 'react';
import { Archive, Loader2, RotateCcw, X } from 'lucide-react';
import { reiniciarRetrospectiva } from '../services/api';

export default function ResetModal({ open, anoInicial = 2026, onClose, onSuccess }) {
  const [ano, setAno] = useState(String(anoInicial));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setAno(String(anoInicial));
      setError('');
    }
  }, [open, anoInicial]);

  if (!open) return null;

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^\d{4}$/.test(ano.trim())) {
      setError('Informe um ano válido com 4 dígitos (ex: 2026).');
      return;
    }

    try {
      setLoading(true);
      const data = await reiniciarRetrospectiva(ano.trim());
      onSuccess(data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Erro ao arquivar e reiniciar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => !loading && onClose()}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => !loading && onClose()}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
          aria-label="Fechar modal"
        >
          <X className="h-5 w-5" />
        </button>

        <form onSubmit={handleConfirm} className="flex flex-col">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15 text-amber-300">
            <Archive className="h-6 w-6" />
          </div>

          <h3 className="text-xl font-bold text-white">
            Arquivar e Reiniciar Retrospectiva
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Tudo o que já foi enviado e votado (fotos, áudios, rolês e resultados) será salvo na pasta{' '}
            <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-amber-300">
              historico/{ano || '2026'}/
            </code>{' '}
            antes de reiniciar para a tela inicial.
          </p>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              Ano da pasta de arquivo
            </label>
            <input
              type="text"
              maxLength={4}
              value={ano}
              onChange={(e) => setAno(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition focus:border-amber-500"
            />
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300">
              {error}
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800/70 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              Arquivar e Reiniciar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
