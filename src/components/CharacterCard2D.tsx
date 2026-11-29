import React, { useState } from 'react';
import { Lock, Shield, Swords } from 'lucide-react';
import { RosterEffectiveStats, RosterHeroDef } from '../game/characterRoster';
import { getRosterImageAsset } from '../game/rosterAssets';

interface CharacterCard2DProps {
  hero: RosterHeroDef;
  stats: RosterEffectiveStats;
  focused: boolean;
  selected: boolean;
  unlocked: boolean;
  canAfford: boolean;
  onFocus: (hero: RosterHeroDef) => void;
  onAction: (hero: RosterHeroDef) => void;
}

export const CharacterCard2D: React.FC<CharacterCard2DProps> = ({
  hero,
  stats,
  focused,
  selected,
  unlocked,
  canAfford,
  onFocus,
  onAction,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const highlighted = selected || focused;

  return (
    <button
      type="button"
      aria-pressed={highlighted}
      aria-label={`${hero.name}, ${
        unlocked
          ? selected
            ? 'Equipped'
            : 'Unlocked'
          : `Locked, ${hero.unlockCost} gold`
      }, Power ${stats.power}`}
      onClick={() => onFocus(hero)}
      onDoubleClick={() => onAction(hero)}
      className={`sk-select-card ${focused ? 'is-focused' : ''} ${
        selected ? 'is-equipped' : ''
      } ${unlocked ? '' : 'is-locked'}`}
      style={{
        background: `radial-gradient(circle at 50% 40%, ${hero.color}55 0%, ${hero.bgTop}ee 64%, #08040b 100%)`,
      }}
    >
      {!imgFailed ? (
        <img
          src={getRosterImageAsset(hero.id)}
          alt={`${hero.name} full-body artwork`}
          referrerPolicy="no-referrer"
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="sk-select-card-img select-none"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-zinc-400">
          <Shield className="h-10 w-10" style={{ color: hero.color }} />
        </div>
      )}

      {selected && (
        <div className="sk-select-eq-badge" aria-label="Equipped">
          EQUIPPED
        </div>
      )}

      {!unlocked && (
        <div className="sk-select-lock" aria-label="Locked">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-xl border bg-black/85 ${
              canAfford
                ? 'border-amber-400/80 text-amber-300'
                : 'border-white/25 text-zinc-300'
            }`}
          >
            <Lock className="h-6 w-6" aria-hidden="true" />
          </span>
        </div>
      )}

      <div className="sk-select-card-info">
        <div className="sk-select-card-name">{hero.name}</div>
        <div className="sk-select-card-pwr">
          <Swords className="h-5 w-5 text-amber-400 shrink-0" aria-hidden="true" />
          <span>
            {unlocked
              ? stats.power.toLocaleString('en-US')
              : `${hero.unlockCost.toLocaleString('en-US')}g`}
          </span>
        </div>
      </div>
    </button>
  );
};
