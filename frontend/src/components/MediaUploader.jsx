import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Mic, Trash2, UploadCloud } from 'lucide-react';
import { uploadMidia } from '../services/api';
import AudioPlayer from './AudioPlayer';

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export default function MediaUploader({
  tipo,
  titulo,
  descricao,
  value,
  onChange,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const isFoto = tipo === 'FOTO';
  const accept = isFoto
    ? 'image/*,.heic,.heif,.jpg,.jpeg,.png,.webp'
    : 'audio/*,.ogg,.opus,.m4a,.mp3,.wav,.aac,.webm';

  const handleFile = async (file) => {
    if (!file) return;
    setError('');

    if (file.size > MAX_BYTES) {
      setError('O arquivo ultrapassa o limite máximo de 10MB.');
      return;
    }

    try {
      setUploading(true);
      setProgress(0);
      const data = await uploadMidia(file, setProgress);
      onChange({
        ...value,
        url: data.url,
      });
    } catch (err) {
      const msg = err?.response?.data?.error || 'Erro ao enviar o arquivo. Tente novamente.';
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    onChange({ ...value, url: '' });
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5 transition hover:border-zinc-700">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">{titulo}</h3>
            {descricao && <p className="mt-0.5 text-xs text-zinc-400">{descricao}</p>}
          </div>
          {value?.url && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-400"
              title="Remover arquivo"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {!value?.url ? (
          <div
            onClick={() => !uploading && inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex min-h-[168px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition ${
              dragging
                ? 'border-amber-400 bg-amber-500/10'
                : 'border-zinc-700 bg-zinc-950/60 hover:border-zinc-500 hover:bg-zinc-950'
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-7 w-7 animate-spin text-amber-400" />
                <p className="text-xs font-medium text-zinc-300">
                  Enviando... {progress > 0 ? `${progress}%` : ''}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-amber-400">
                  {isFoto ? <ImagePlus className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </div>
                <p className="text-sm font-medium text-zinc-200">
                  Clique ou arraste {isFoto ? 'uma foto' : 'um áudio'}
                </p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  {isFoto ? 'JPG, PNG, WEBP ou HEIC (até 10MB)' : 'OGG, OPUS, MP3 ou M4A (até 10MB)'}
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {isFoto ? (
              <div className="group relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                <img
                  src={value.url}
                  alt={titulo}
                  className="h-52 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-zinc-950/85 px-2.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur transition hover:bg-zinc-900"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Trocar
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <AudioPlayer src={value.url} label="Prévia do áudio" />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-200"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Trocar arquivo de áudio
                </button>
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="mt-2 text-xs font-medium text-rose-400">{error}</p>
        )}
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-xs font-medium text-zinc-400">
          {isFoto ? 'Legenda / contexto (opcional)' : 'Contexto do áudio (opcional)'}
        </label>
        <input
          type="text"
          maxLength={120}
          value={value?.legenda || ''}
          onChange={(e) => onChange({ ...value, legenda: e.target.value })}
          placeholder={
            isFoto
              ? 'Ex: Ano novo na praia...'
              : 'Ex: Rindo até passar mal no trânsito'
          }
          className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-amber-500/60"
        />
      </div>
    </div>
  );
}
