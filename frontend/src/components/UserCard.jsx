import { CheckCircle2, Clock, ChevronRight, Smartphone, Trophy, Wifi, WifiOff } from 'lucide-react';
import { PARTICIPANTES } from '../constants/participantes';

export default function UserCard({ usuario, fase, isMe, onSelect }) {
  const perfil = PARTICIPANTES[usuario.id] || {
    cor: 'from-zinc-600 to-zinc-700',
    corBorda: 'border-zinc-700',
    inicial: usuario.nome?.[0] || '?',
  };

  let badgeText = 'Pendente';
  let badgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  let BadgeIcon = Clock;
  let actionHint = 'Toque para enviar suas escolhas';

  if (fase === 'PREENCHIMENTO') {
    if (usuario.preencheuTudo) {
      badgeText = 'Preenchido';
      badgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      BadgeIcon = CheckCircle2;
      actionHint = 'Toque para revisar ou editar';
    }
  } else if (fase === 'AGUARDANDO_PRESENCA') {
    if (usuario.online) {
      badgeText = 'Presente no dispositivo';
      badgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      BadgeIcon = Smartphone;
      actionHint = isMe ? 'Você está conectado aqui!' : 'Conectado em outro dispositivo';
    } else {
      badgeText = 'Aguardando entrar';
      badgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      BadgeIcon = Clock;
      actionHint = 'Toque para confirmar presença';
    }
  } else if (fase === 'VOTACAO') {
    if (usuario.votouTudo) {
      badgeText = 'Voto Confirmado';
      badgeClass = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      BadgeIcon = CheckCircle2;
      actionHint = 'Voto secreto já registrado';
    } else {
      badgeText = 'Aguardando Voto';
      badgeClass = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      BadgeIcon = Clock;
      actionHint = 'Toque para votar agora';
    }
  } else {
    badgeText = 'Concluído';
    badgeClass = 'bg-amber-400/15 text-amber-300 border-amber-400/30';
    BadgeIcon = Trophy;
    actionHint = 'Participação confirmada';
  }

  const isDisabled =
    fase === 'RESULTADO' ||
    (fase === 'VOTACAO' && usuario.votouTudo) ||
    (fase === 'AGUARDANDO_PRESENCA' && usuario.online && isMe);

  return (
    <button
      type="button"
      onClick={() => !isDisabled && onSelect(usuario)}
      disabled={isDisabled}
      className={`group relative flex flex-col items-center justify-between rounded-2xl border bg-zinc-900/70 p-6 text-center backdrop-blur-sm transition-all duration-300 ${
        isMe ? 'ring-1 ring-amber-400/40' : ''
      } ${
        isDisabled
          ? 'cursor-default border-zinc-800/80 opacity-95'
          : `${perfil.corBorda} cursor-pointer hover:-translate-y-1 hover:bg-zinc-900 hover:shadow-xl hover:shadow-black/40`
      }`}
    >
      {/* Live online status top-right */}
      <div className="mb-2 flex w-full items-center justify-between">
        {isMe ? (
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Este dispositivo
          </span>
        ) : (
          <span />
        )}

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
            usuario.online
              ? 'bg-emerald-500/15 text-emerald-300'
              : 'bg-zinc-800/80 text-zinc-500'
          }`}
        >
          {usuario.online ? (
            <>
              <Wifi className="h-3 w-3" />
              Online
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3" />
              Offline
            </>
          )}
        </span>
      </div>

      <div className="flex flex-col items-center">
        <div
          className={`mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br ${perfil.cor} text-3xl font-extrabold text-white shadow-lg ring-4 ring-zinc-950 transition-transform duration-300 ${
            !isDisabled ? 'group-hover:scale-105' : ''
          }`}
        >
          {perfil.inicial}
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-white">{usuario.nome}</h2>

        <span
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeClass}`}
        >
          <BadgeIcon className="h-3.5 w-3.5" />
          {badgeText}
        </span>
      </div>

      <div className="mt-6 flex items-center gap-1 text-xs font-medium text-zinc-400 transition-colors group-hover:text-zinc-200">
        <span>{actionHint}</span>
        {!isDisabled && <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />}
      </div>
    </button>
  );
}
