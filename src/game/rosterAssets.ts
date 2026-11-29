import shadowKnightImg from '../assets/images/shadow_knight_hero_1795925987367.jpg';
import flameWarriorImg from '../assets/images/flame_warrior_hero_1795925987822.jpg';
import iceReaperImg from '../assets/images/ice_reaper_hero_1795925988624.jpg';
import thunderLordImg from '../assets/images/thunder_lord_hero_1795925989352.jpg';
import demonHunterImg from '../assets/images/demon_hunter_hero_1795928422148.jpg';
import bloodReaperImg from '../assets/images/blood_reaper_hero_1795928422791.jpg';
import soulGuardianImg from '../assets/images/soul_guardian_hero_1795928423823.jpg';
import phantomKingImg from '../assets/images/phantom_king_hero_1795928424156.jpg';
import venomBladeImg from '../assets/images/venom_blade_hero_1795928424359.jpg';
import crimsonSamuraiImg from '../assets/images/crimson_samurai_hero_1795925988659.jpg';
import voidWalkerImg from '../assets/images/void_walker_hero_1795928424567.jpg';
import darkEmperorImg from '../assets/images/dark_emperor_hero_1795925990048.jpg';

import abyssalSovereignImg from '../assets/images/ultra_abyssal_sovereign_1795944205095.jpg';
import celestialValkyrieImg from '../assets/images/ultra_celestial_valkyrie_1795944204975.jpg';
import eclipseArchonImg from '../assets/images/ultra_eclipse_archon_1795944206110.jpg';
import chronosReaperImg from '../assets/images/ultra_chronos_reaper_1795944205757.jpg';
import infernoOverlordImg from '../assets/images/ultra_inferno_overlord_1795944206510.jpg';
import oblivionEmperorImg from '../assets/images/ultra_oblivion_emperor_1795944206772.jpg';

export const ROSTER_IMAGE_ASSETS: Record<string, string> = {
  'shadow-knight': shadowKnightImg,
  'flame-warrior': flameWarriorImg,
  'ice-reaper': iceReaperImg,
  'thunder-lord': thunderLordImg,
  'demon-hunter': demonHunterImg,
  'holy-knight': '/assets/characters/sun-monk.png',
  'blood-reaper': bloodReaperImg,
  'dark-assassin': '/assets/characters/ice-ninja.png',
  'dragon-slayer': '/assets/characters/dragon-warrior.png',
  'soul-guardian': soulGuardianImg,
  'phantom-king': phantomKingImg,
  'venom-blade': venomBladeImg,
  'death-bringer': '/assets/characters/blood-fist.png',
  'storm-hunter': '/assets/characters/frost-gunner.png',
  'crimson-samurai': crimsonSamuraiImg,
  'void-walker': voidWalkerImg,
  'hell-guardian': '/assets/characters/fire-knight.png',
  'moon-warrior': '/assets/characters/void-reaper.png',
  'ancient-titan': '/assets/characters/thunder-king.png',
  'dark-emperor': darkEmperorImg,
  // 6 Ultra-Rare photorealistic dark-fantasy portraits
  'abyssal-sovereign': abyssalSovereignImg,
  'celestial-valkyrie': celestialValkyrieImg,
  'eclipse-archon': eclipseArchonImg,
  'chronos-reaper': chronosReaperImg,
  'inferno-overlord': infernoOverlordImg,
  'oblivion-emperor': oblivionEmperorImg,
};

const _svgAvatarCache = new Map<string, string>();

const FALLBACK_COLORS: Record<string, [string, string, string]> = {
  'iron-vanguard': ['#64748b', '#94a3b8', '#e2e8f0'],
  'ashen-berserker': ['#ea580c', '#f97316', '#fde047'],
  'frost-warden': ['#0284c7', '#38bdf8', '#e0f2fe'],
  'crimson-lancer': ['#b91c1c', '#ef4444', '#fecaca'],
  'jade-blademaster': ['#0f766e', '#2dd4bf', '#ccfbf1'],
  'plague-stalker': ['#15803d', '#4ade80', '#dcfce7'],
  'gale-ronin': ['#0d9488', '#5eead4', '#f0fdfa'],
  'obsidian-executioner': ['#52525b', '#a1a1aa', '#f4f4f5'],
  'solaris-paladin': ['#d97706', '#fbbf24', '#fef9c3'],
  'dusk-valkyrie': ['#7c3aed', '#c084fc', '#f5d0fe'],
  'astral-seraph': ['#2563eb', '#60a5fa', '#fef08a'],
  'apocalypse-titan': ['#dc2626', '#fb923c', '#fde047'],
  'astral-dragonlord': ['#059669', '#34d399', '#fef08a'],
  'void-archmage': ['#9333ea', '#e879f9', '#fae8ff'],
  'shadow-king': ['#991b1b', '#ef233c', '#fda4af'],
  'death-knight': ['#6b21a8', '#a855f7', '#e9d5ff'],
  'phoenix-knight': ['#e11d48', '#fb923c', '#fde047'],
  'void-warrior': ['#7e22ce', '#c084fc', '#f5d0fe'],
};

export function hasRasterPortrait(heroId: string): boolean {
  return Boolean(ROSTER_IMAGE_ASSETS[heroId]);
}

export function buildFallbackHeroAvatarSvgUri(heroId: string): string {
  const cached = _svgAvatarCache.get(heroId);
  if (cached) return cached;
  const [c0, c1, c2] = FALLBACK_COLORS[heroId] ?? ['#7c3aed', '#a855f7', '#f5d0fe'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="55%">
        <stop offset="0%" stop-color="${c1}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#09050e" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="180" height="220" rx="14" fill="url(#g)"/>
    <path d="M90 22 L124 58 L112 72 L134 102 L122 178 L90 202 L58 178 L46 102 L68 72 L56 58 Z" fill="#101019" stroke="${c1}" stroke-width="3"/>
    <path d="M62 66 L34 38 L52 78 M118 66 L146 38 L128 78" fill="#181826" stroke="${c2}" stroke-width="2.5"/>
    <path d="M68 62 L85 68 L74 73 Z M112 62 L95 68 L106 73 Z" fill="${c2}"/>
    <path d="M90 90 L108 118 L90 156 L72 118 Z" fill="${c0}" stroke="${c2}" stroke-width="2"/>
  </svg>`;
  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  _svgAvatarCache.set(heroId, uri);
  return uri;
}

export function getRosterImageAsset(heroId: string): string {
  return ROSTER_IMAGE_ASSETS[heroId] ?? buildFallbackHeroAvatarSvgUri(heroId);
}
