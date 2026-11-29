import React from 'react';
import { AlertTriangle, Coins, Crown, ShieldCheck, X } from 'lucide-react';

export interface PurchaseConfirmPayload {
  title: string;
  subtitle: string;
  rarityLabel: string;
  rarityColor: string;
  price: number;
  statsSummary: string[];
  description?: string;
  icon?: React.ReactNode;
  onConfirm: () => void;
}

interface PurchaseConfirmModalProps {
  payload: PurchaseConfirmPayload | null;
  currentGold: number;
  onClose: () => void;
}

export const PurchaseConfirmModal: React.FC<PurchaseConfirmModalProps> = ({
  payload,
  currentGold,
  onClose,
}) => {
  if (!payload) return null;

  const canAfford = currentGold >= payload.price;
  const remainingGold = Math.max(0, currentGold - payload.price);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sk-purchase-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="modal-enter w-full max-w-md rounded-2xl border bg-[#0d0d16] p-5 shadow-2xl"
        style={{
          borderColor: `${payload.rarityColor}88`,
          boxShadow: `0 0 40px ${payload.rarityColor}28`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            {payload.icon && (
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border bg-black/60 overflow-hidden"
                style={{ borderColor: `${payload.rarityColor}66` }}
              >
                {payload.icon}
              </div>
            )}
            <div className="min-w-0">
              <div
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider"
                style={{
                  backgroundColor: `${payload.rarityColor}22`,
                  color: payload.rarityColor,
                  border: `1px solid ${payload.rarityColor}55`,
                }}
              >
                <Crown className="h-3 w-3" />
                <span>{payload.rarityLabel}</span>
              </div>
              <h3
                id="sk-purchase-title"
                className="mt-1 font-display text-xl font-extrabold text-zinc-100 truncate"
              >
                {payload.title}
              </h3>
              <p className="text-xs text-zinc-400 truncate">{payload.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel purchase"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stat Summary */}
        {payload.statsSummary.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {payload.statsSummary.map((stat, idx) => (
              <span
                key={idx}
                className="rounded-md border border-white/10 bg-black/55 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-zinc-200"
              >
                {stat}
              </span>
            ))}
          </div>
        )}

        {payload.description && (
          <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed">
            {payload.description}
          </p>
        )}

        {/* Gold Ledger */}
        <div className="mt-4 rounded-xl border border-amber-400/25 bg-black/60 p-3 space-y-1.5 font-mono-tabular text-xs">
          <div className="flex items-center justify-between text-zinc-300">
            <span>Current Gold</span>
            <span className="font-bold text-amber-300">
              {currentGold.toLocaleString('en-US')} Gold
            </span>
          </div>
          <div className="flex items-center justify-between text-zinc-300">
            <span>Purchase Price</span>
            <span className="font-bold text-rose-300">
              -{payload.price.toLocaleString('en-US')} Gold
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-1.5 text-zinc-100 font-bold">
            <span>Remaining Gold</span>
            <span className={canAfford ? 'text-emerald-300' : 'text-red-400'}>
              {canAfford
                ? `${remainingGold.toLocaleString('en-US')} Gold`
                : `Short ${(payload.price - currentGold).toLocaleString('en-US')} Gold`}
            </span>
          </div>
        </div>

        {!canAfford && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
            <span>
              Not enough Gold. Earn more Gold in Story, Endless, or Missions to unlock.
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-white/35 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => {
              if (!canAfford) return;
              payload.onConfirm();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-extrabold tracking-wide transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              background: canAfford
                ? `linear-gradient(135deg, ${payload.rarityColor}, #b45309)`
                : '#27272a',
              color: canAfford ? '#09090b' : '#71717a',
            }}
          >
            {canAfford ? <ShieldCheck className="h-4 w-4" /> : <Coins className="h-4 w-4" />}
            <span>
              {canAfford
                ? `Confirm · ${payload.price.toLocaleString('en-US')}g`
                : 'Insufficient Gold'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
