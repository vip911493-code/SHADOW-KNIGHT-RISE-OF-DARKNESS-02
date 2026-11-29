import { getLocalDateKey } from './missions';

export interface DailyRewardTier {
  day: number;
  rewardType: 'gold' | 'gems';
  amount: number;
  bonusGems?: number;
  label: string;
}

export interface DailyRewardState {
  lastClaimDate: string | null;
  claimedCount: number;
}

export const DAILY_REWARD_SCHEDULE: DailyRewardTier[] = [
  { day: 1, rewardType: 'gold', amount: 150, label: '150 Gold' },
  { day: 2, rewardType: 'gems', amount: 15, label: '15 Gems' },
  { day: 3, rewardType: 'gold', amount: 300, label: '300 Gold' },
  { day: 4, rewardType: 'gems', amount: 25, label: '25 Gems' },
  { day: 5, rewardType: 'gold', amount: 500, label: '500 Gold' },
  { day: 6, rewardType: 'gems', amount: 40, label: '40 Gems' },
  { day: 7, rewardType: 'gold', amount: 800, bonusGems: 60, label: '800 Gold + 60 Gems' },
];

export function createFreshDailyRewardState(): DailyRewardState {
  return {
    lastClaimDate: null,
    claimedCount: 0,
  };
}

export function sanitizeDailyRewardState(raw: unknown): DailyRewardState {
  if (!raw || typeof raw !== 'object') {
    return createFreshDailyRewardState();
  }
  const r = raw as Partial<DailyRewardState>;
  const lastClaimDate =
    typeof r.lastClaimDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.lastClaimDate)
      ? r.lastClaimDate
      : null;
  const claimedCount =
    typeof r.claimedCount === 'number' && Number.isFinite(r.claimedCount) && r.claimedCount >= 0
      ? Math.floor(r.claimedCount)
      : 0;
  return { lastClaimDate, claimedCount };
}

export function canClaimDailyReward(
  state: DailyRewardState,
  now: Date = new Date()
): boolean {
  const today = getLocalDateKey(now);
  return state.lastClaimDate !== today;
}

export function getActiveDailyDayIndex(
  state: DailyRewardState,
  now: Date = new Date()
): number {
  const canClaim = canClaimDailyReward(state, now);
  if (canClaim) {
    return state.claimedCount % DAILY_REWARD_SCHEDULE.length;
  }
  return Math.max(0, (state.claimedCount - 1) % DAILY_REWARD_SCHEDULE.length);
}
