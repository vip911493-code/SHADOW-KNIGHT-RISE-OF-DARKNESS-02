import React from 'react';
import { Check, Gift, X } from 'lucide-react';
import {
  DAILY_REWARD_SCHEDULE,
  canClaimDailyReward,
  getActiveDailyDayIndex,
} from '../game/dailyRewards';
import { SaveData } from '../game/types';

interface DailyRewardsModalProps {
  saveData: SaveData;
  heroColor: string;
  feedback: string | null;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  saveData,
  heroColor,
  feedback,
  onClaim,
  onClose,
}) => {
  const claimable = canClaimDailyReward(saveData.dailyRewards);
  const activeIdx = getActiveDailyDayIndex(saveData.dailyRewards);
  const completedInCycle = saveData.dailyRewards.claimedCount % DAILY_REWARD_SCHEDULE.length;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-5 overflow-y-auto">
      <div
        className="modal-enter w-full max-w-3xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6 shadow-2xl"
        style={{ borderColor: `${heroColor}66` }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg border"
              style={{
                borderColor: `${heroColor}77`,
                backgroundColor: `${heroColor}1c`,
                color: heroColor,
              }}
            >
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-zinc-100">
                Daily Rewards
              </h2>
              <p className="text-xs text-zinc-400">
                Claim daily tribute from the Castle Treasury · Total claimed: {saveData.dailyRewards.claimedCount}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Rewards"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/50 text-zinc-300 hover:border-white/40 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 7-Day Reward Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {DAILY_REWARD_SCHEDULE.map((tier, idx) => {
            const isClaimed =
              claimable
                ? idx < completedInCycle
                : idx <= activeIdx && (completedInCycle > 0 || saveData.dailyRewards.claimedCount > 0);
            const isToday = idx === activeIdx;

            return (
              <div
                key={tier.day}
                className={`relative flex flex-col items-center justify-between rounded-lg border p-3 text-center transition-colors ${
                  isToday && claimable
                    ? 'bg-gradient-to-b from-amber-500/20 to-[#14111c]'
                    : isClaimed
                    ? 'bg-emerald-950/25 border-emerald-500/35'
                    : 'bg-[#11121c] border-white/10'
                }`}
                style={{
                  borderColor:
                    isToday && claimable
                      ? heroColor
                      : isClaimed
                      ? 'rgba(16,185,129,0.4)'
                      : 'rgba(255,255,255,0.1)',
                }}
              >
                <span className="font-display text-xs font-bold text-zinc-300">
                  Day {tier.day}
                </span>

                <div className="my-2.5 flex flex-col items-center gap-1">
                  {tier.rewardType === 'gold' ? (
                    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <circle cx="8" cy="8" r="6" fill="#f59e0b" fillOpacity="0.28" stroke="#fbbf24" strokeWidth="1.5" />
                      <circle cx="8" cy="8" r="2.6" fill="#fde68a" />
                    </svg>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <polygon
                        points="8,1.5 14,6 11.2,14 4.8,14 2,6"
                        fill="#22d3ee"
                        fillOpacity="0.3"
                        stroke="#22d3ee"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}

                  <span className="font-mono-tabular text-xs font-bold text-zinc-100">
                    {tier.rewardType === 'gold' ? `${tier.amount}g` : `${tier.amount} Gems`}
                  </span>
                  {tier.bonusGems ? (
                    <span className="font-mono-tabular text-[11px] font-semibold text-cyan-300">
                      +{tier.bonusGems} Gems
                    </span>
                  ) : null}
                </div>

                <div className="h-5 flex items-center justify-center text-[11px] font-semibold">
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                      Claimed
                    </span>
                  ) : isToday && claimable ? (
                    <span style={{ color: heroColor }}>Ready</span>
                  ) : (
                    <span className="text-zinc-500">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <span className="text-xs font-medium text-amber-300 min-h-[18px]">
            {feedback ??
              (claimable
                ? `Day ${DAILY_REWARD_SCHEDULE[activeIdx]?.day ?? 1} tribute is ready to claim.`
                : 'Today’s reward claimed. Come back tomorrow for the next tier.')}
          </span>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/15 bg-black/50 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-300 hover:border-white/40 hover:text-white transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onClaim}
              disabled={!claimable}
              className={`rounded-lg px-5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                claimable
                  ? 'text-zinc-950 hover:opacity-90'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
              style={claimable ? { backgroundColor: heroColor } : undefined}
            >
              {claimable ? 'Claim Reward' : 'Claimed Today'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
