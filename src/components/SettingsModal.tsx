import React, { useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Music, Volume2 } from 'lucide-react';
import { ButtonSizeTier, GameSettings } from '../game/types';

interface SettingsModalProps {
  heroColor: string;
  settings: GameSettings;
  musicMuted: boolean;
  onToggleMusic: () => void;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const BUTTON_SIZE_LABELS: Record<ButtonSizeTier, string> = {
  0: 'Small',
  1: 'Medium',
  2: 'Large',
};

export const SettingsModal: React.FC<SettingsModalProps> = ({
  heroColor,
  settings,
  musicMuted,
  onToggleMusic,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setConfirmReset(false);
  }, []);

  const nextSize = ((settings.buttonSize + 1) % 3) as ButtonSizeTier;

  return (
    <div className="screen-enter absolute inset-0 z-40 flex items-center justify-center bg-black/82 p-4 overflow-y-auto">
      <div
        className="modal-enter w-full max-w-lg rounded-xl border bg-[#0c0c14] p-5 sm:p-7"
        style={{
          borderColor: `${heroColor}66`,
          boxShadow: `0 0 36px ${heroColor}22`,
        }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-100">
            System Settings
          </h2>
          <div className="w-16" aria-hidden="true" />
        </div>

        <div className="mt-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Volume2 className="h-4 w-4 text-zinc-400" />
              <span>Sound Effects</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onUpdateSettings({ sound: !settings.sound });
              }}
              className="w-36 rounded-lg border border-indigo-400/50 bg-[#202248] px-4 py-2 text-sm font-bold text-white hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {settings.sound ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Music className="h-4 w-4 text-zinc-400" />
              <span>Background Music</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onToggleMusic();
              }}
              className="w-36 rounded-lg border border-indigo-400/50 bg-[#202248] px-4 py-2 text-sm font-bold text-white hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {musicMuted || !settings.sound ? 'OFF' : 'ON'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-black/35 px-3 py-2.5">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-200">Music Volume</span>
              <span className="text-[11px] text-zinc-400">
                Menu theme &amp; battle soundtrack
              </span>
            </div>
            <div className="flex items-center gap-2.5 w-44">
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                aria-label="Music Volume"
                value={Math.round((settings.musicVolume ?? 0.72) * 100)}
                onChange={(e) => {
                  setConfirmReset(false);
                  const nextVol = Number(e.target.value) / 100;
                  onUpdateSettings({ musicVolume: nextVol });
                }}
                style={{ accentColor: heroColor }}
                className="h-1.5 w-full cursor-pointer rounded-lg bg-zinc-700"
              />
              <span className="w-10 text-right font-mono-tabular text-xs font-bold text-zinc-200">
                {Math.round((settings.musicVolume ?? 0.72) * 100)}%
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-zinc-200">Haptic Vibration</span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onUpdateSettings({ vibration: !settings.vibration });
              }}
              className="w-36 rounded-lg border border-indigo-400/50 bg-[#202248] px-4 py-2 text-sm font-bold text-white hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {settings.vibration ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-zinc-200">Touch Button Size</span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onUpdateSettings({ buttonSize: nextSize });
              }}
              className="w-36 rounded-lg border border-indigo-400/50 bg-[#202248] px-4 py-2 text-sm font-bold text-white hover:border-indigo-300 transition-colors cursor-pointer"
            >
              {BUTTON_SIZE_LABELS[settings.buttonSize]}
            </button>
          </div>

          {/* Controls Quick Reference */}
          <div className="mt-1 rounded-xl border border-white/10 bg-black/45 p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-zinc-200 mb-1.5">
              <Gamepad2 className="h-3.5 w-3.5 text-amber-300" />
              <span>Combat Controls</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono-tabular text-[11px] text-zinc-400">
              <span>Move: A / D or Joystick</span>
              <span>Jump: W / Space</span>
              <span>Slash: J / Click</span>
              <span>Dash: Shift / K</span>
              <span>Skills: U / I / O</span>
              <span>Ultimate: M / L · Pause: Esc</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-zinc-800/80">
            <span className="text-sm font-semibold text-zinc-200">Reset Save Data</span>
            <button
              type="button"
              onClick={() => {
                if (confirmReset) {
                  setConfirmReset(false);
                  onResetProgress();
                } else {
                  setConfirmReset(true);
                }
              }}
              className={`w-36 rounded-lg border px-4 py-2 text-sm font-bold text-white transition-colors cursor-pointer ${
                confirmReset
                  ? 'border-red-400 bg-red-800/90 hover:bg-red-700'
                  : 'border-red-500/60 bg-[#2c1520] hover:border-red-400'
              }`}
            >
              {confirmReset ? 'Confirm Reset' : 'Reset'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-lg px-5 py-2.5 text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: heroColor }}
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
