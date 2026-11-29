import React from 'react';
import { Compass, Home, Play, RotateCcw, Settings } from 'lucide-react';
import { HudSnapshot } from '../game/types';
import { formatTimeMs } from './GameHud';

interface PauseModalProps {
  heroColor: string;
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onOpenRealms: () => void;
  onExitLobby: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  heroColor,
  hud,
  onResume,
  onRestart,
  onOpenSettings,
  onOpenRealms,
  onExitLobby,
}) => {
  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/72 p-4 overflow-y-auto">
      <div
        className="modal-enter w-full max-w-md rounded-xl border bg-[#0c0c14] p-5 sm:p-6 text-center"
        style={{
          borderColor: `${heroColor}66`,
          boxShadow: `0 0 36px ${heroColor}22`,
        }}
      >
        <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-400">
          {hud.mapName} · Stage {hud.stage}
          {hud.mode === 'story' ? `/${hud.maxStage}` : ' · Endless ∞'}
        </div>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-zinc-50">
          Battle Paused
        </h2>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-black/50 p-3 font-mono-tabular text-xs">
          <div>
            <div className="text-[10px] text-zinc-500">HP</div>
            <div className="font-bold text-emerald-300">
              {hud.hp}/{hud.maxHp}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500">KILLS</div>
            <div className="font-bold text-rose-300">{hud.totalKills}</div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500">TIME</div>
            <div className="font-bold text-amber-300">{formatTimeMs(hud.elapsedMs)}</div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-extrabold text-zinc-950 transition-opacity hover:opacity-90 whitespace-nowrap cursor-pointer"
            style={{ backgroundColor: heroColor }}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume Battle</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/90 px-3 text-xs sm:text-sm font-semibold text-zinc-100 hover:border-zinc-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/90 px-3 text-xs sm:text-sm font-semibold text-zinc-100 hover:border-zinc-500 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Settings</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenRealms}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-black/50 px-4 text-xs sm:text-sm font-semibold text-zinc-200 hover:border-white/35 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Compass className="h-4 w-4 text-emerald-300" />
            <span>Switch Realm / Stage</span>
          </button>

          <button
            type="button"
            onClick={onExitLobby}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-transparent px-4 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Return to Main Lobby</span>
          </button>
        </div>
      </div>
    </div>
  );
};
