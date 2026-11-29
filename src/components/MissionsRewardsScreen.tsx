import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Gift, ScrollText } from 'lucide-react';
import {
  DAILY_REWARD_SCHEDULE,
  canClaimDailyReward,
  getActiveDailyDayIndex,
} from '../game/dailyRewards';
import {
  countClaimableMissions,
  formatCountdownMs,
  getMsUntilMidnightLocal,
  getMsUntilNextWeeklyResetLocal,
} from '../game/missions';
import { SaveData } from '../game/types';

interface MissionsRewardsScreenProps {
  initialTab?: 'daily' | 'weekly' | 'rewards';
  heroColor: string;
  saveData: SaveData;
  missionFeedback: string | null;
  dailyFeedback: string | null;
  onClaimMission: (tab: 'daily' | 'weekly', missionId: string) => void;
  onClaimDailyReward: () => void;
  onCheckReset: () => void;
  onClose: () => void;
}

export const MissionsRewardsScreen: React.FC<MissionsRewardsScreenProps> = ({
  initialTab = 'daily',
  heroColor,
  saveData,
  missionFeedback,
  dailyFeedback,
  onClaimMission,
  onClaimDailyReward,
  onCheckReset,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'rewards'>(initialTab);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    onCheckReset();
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      onCheckReset();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [onCheckReset]);

  const nowDate = new Date(nowMs);
  const dailyCountdown = formatCountdownMs(getMsUntilMidnightLocal(nowDate));
  const weeklyCountdown = formatCountdownMs(getMsUntilNextWeeklyResetLocal(nowDate));

  const claimable = countClaimableMissions(saveData.missions);
  const dailyRewardReady = canClaimDailyReward(saveData.dailyRewards);
  const activeDayIdx = getActiveDailyDayIndex(saveData.dailyRewards);
  const completedInCycle =
    saveData.dailyRewards.claimedCount % DAILY_REWARD_SCHEDULE.length;

  const missions =
    activeTab === 'weekly' ? saveData.missions.weekly : saveData.missions.daily;

  return (
    <div className="screen-enter absolute inset-0 z-30 flex items-center justify-center bg-black/86 p-3 sm:p-5 overflow-y-auto overscroll-contain">
      <div
        className="modal-enter w-full max-w-3xl rounded-xl border bg-[#0c0c14] p-4 sm:p-6 my-auto"
        style={{
          borderColor: `${heroColor}66`,
          boxShadow: `0 0 32px ${heroColor}22`,
        }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-black/60 px-3 text-xs font-semibold text-zinc-200 hover:border-white/40 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-100">
                Missions & Daily Tribute
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span>
                  Daily reset{' '}
                  <span className="font-mono-tabular font-semibold text-zinc-200">
                    {dailyCountdown}
                  </span>
                </span>
                <span aria-hidden="true" className="text-zinc-600">·</span>
                <span>
                  Weekly reset{' '}
                  <span className="font-mono-tabular font-semibold text-zinc-200">
                    {weeklyCountdown}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono-tabular text-xs sm:text-sm font-bold">
            <span className="text-amber-300">{saveData.bank.toLocaleString()}g</span>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="text-cyan-300">{saveData.gems.toLocaleString()} Gems</span>
          </div>
        </div>

        {/* 3 Tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-lg border border-white/15 bg-black/65 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('daily')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'daily' ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={activeTab === 'daily' ? { backgroundColor: heroColor } : undefined}
            >
              <ScrollText className="h-3.5 w-3.5" />
              <span>
                Daily ({saveData.missions.daily.length})
                {claimable.daily > 0 ? ` · ${claimable.daily}` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('weekly')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'weekly' ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={activeTab === 'weekly' ? { backgroundColor: heroColor } : undefined}
            >
              <span>
                Weekly ({saveData.missions.weekly.length})
                {claimable.weekly > 0 ? ` · ${claimable.weekly}` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rewards')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'rewards' ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={activeTab === 'rewards' ? { backgroundColor: heroColor } : undefined}
            >
              <Gift className="h-3.5 w-3.5" />
              <span>Daily Rewards{dailyRewardReady ? ' · Ready' : ''}</span>
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'rewards' ? (
          <div className="mt-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {DAILY_REWARD_SCHEDULE.map((tier, idx) => {
                const isClaimed = dailyRewardReady
                  ? idx < completedInCycle
                  : idx <= activeDayIdx &&
                    (completedInCycle > 0 || saveData.dailyRewards.claimedCount > 0);
                const isToday = idx === activeDayIdx;

                return (
                  <div
                    key={tier.day}
                    className={`flex flex-col items-center justify-between rounded-lg border p-3 text-center transition-colors ${
                      isToday && dailyRewardReady
                        ? 'bg-gradient-to-b from-amber-500/20 to-[#14111c]'
                        : isClaimed
                        ? 'bg-emerald-950/25 border-emerald-500/35'
                        : 'bg-[#11121c] border-white/10'
                    }`}
                    style={{
                      borderColor:
                        isToday && dailyRewardReady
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
                      <span className="font-mono-tabular text-xs font-bold text-zinc-100">
                        {tier.rewardType === 'gold'
                          ? `${tier.amount}g`
                          : `${tier.amount} Gems`}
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
                      ) : isToday && dailyRewardReady ? (
                        <span style={{ color: heroColor }}>Ready</span>
                      ) : (
                        <span className="text-zinc-500">Locked</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
              <span className="text-xs font-medium text-amber-300">
                {dailyFeedback ??
                  (dailyRewardReady
                    ? `Day ${DAILY_REWARD_SCHEDULE[activeDayIdx]?.day ?? 1} tribute ready to claim.`
                    : 'Today’s daily tribute collected.')}
              </span>
              <button
                type="button"
                onClick={onClaimDailyReward}
                disabled={!dailyRewardReady}
                className={`rounded-lg px-5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  dailyRewardReady
                    ? 'text-zinc-950 hover:opacity-90'
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
                style={dailyRewardReady ? { backgroundColor: heroColor } : undefined}
              >
                {dailyRewardReady ? 'Claim Daily Tribute' : 'Claimed Today'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 flex flex-col gap-3">
              {missions.map((mission) => {
                const pct = Math.max(
                  0,
                  Math.min(100, (mission.progress / mission.target) * 100)
                );
                const complete = mission.progress >= mission.target;
                const ready = complete && !mission.claimed;
                const rewardColor =
                  mission.rewardType === 'gold' ? '#fcd34d' : '#67e8f9';
                const rewardLabel =
                  mission.rewardType === 'gold'
                    ? `+${mission.rewardAmount} Gold`
                    : `+${mission.rewardAmount} Gems`;

                return (
                  <div
                    key={mission.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border bg-[#12121c] p-4 transition-colors"
                    style={{
                      borderColor: ready
                        ? heroColor
                        : mission.claimed
                        ? 'rgba(255,255,255,0.08)'
                        : 'rgba(255,255,255,0.14)',
                      opacity: mission.claimed ? 0.72 : 1,
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-base font-bold text-zinc-100 truncate">
                          {mission.title}
                        </span>
                        <span
                          className="font-mono-tabular text-xs font-bold shrink-0"
                          style={{ color: rewardColor }}
                        >
                          {rewardLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400">{mission.description}</p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-sm bg-black/70 border border-white/10 overflow-hidden">
                          <div
                            className="h-full transition-[width] duration-150"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: complete ? '#34d399' : heroColor,
                            }}
                          />
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-zinc-200 shrink-0">
                          {mission.progress}/{mission.target}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onClaimMission(
                          activeTab === 'weekly' ? 'weekly' : 'daily',
                          mission.id
                        )
                      }
                      disabled={!ready}
                      className={`shrink-0 rounded-lg px-5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                        ready
                          ? 'text-zinc-950 hover:opacity-90 cursor-pointer'
                          : mission.claimed
                          ? 'border border-emerald-500/30 bg-emerald-950/40 text-emerald-300 cursor-default'
                          : 'border border-white/10 bg-zinc-900 text-zinc-500 cursor-not-allowed'
                      }`}
                      style={ready ? { backgroundColor: heroColor } : undefined}
                    >
                      {mission.claimed ? 'Claimed' : ready ? 'Claim' : 'In Progress'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <span className="text-xs font-medium text-amber-300">
                {missionFeedback ?? ''}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-6 py-2 text-xs sm:text-sm font-bold text-zinc-950 transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: heroColor }}
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
