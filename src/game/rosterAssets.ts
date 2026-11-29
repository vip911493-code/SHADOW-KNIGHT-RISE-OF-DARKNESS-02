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
};

export function getRosterImageAsset(heroId: string): string {
  return ROSTER_IMAGE_ASSETS[heroId] ?? shadowKnightImg;
}
