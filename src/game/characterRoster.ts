import { getGearBonus } from './gear';
import { HEROES, getHeroUpgradeBonuses, sanitizeHeroUpgradeRank } from './heroes';
import { getSkillTreeBonus } from './skillTree';
import { HeroDef, HeroSkillDef, SaveData, WeaponKind } from './types';

export const TEMP_UNLOCK_ALL_FOR_TESTING = true;

export type RosterHelmetStyle =
  | 'horned-knight'
  | 'flame-crest'
  | 'frost-hood'
  | 'thunder-helm'
  | 'demon-horns'
  | 'holy-greathelm'
  | 'blood-cowl'
  | 'assassin-mask'
  | 'dragon-helm'
  | 'soul-halo'
  | 'phantom-crown'
  | 'venom-mask'
  | 'death-skull'
  | 'storm-visor'
  | 'samurai-kabuto'
  | 'void-crown'
  | 'hell-horns'
  | 'moon-crescent'
  | 'titan-colossus'
  | 'emperor-crown';

export type RosterWeaponStyle =
  | 'crimson-greatsword'
  | 'magma-blade'
  | 'frost-scythe'
  | 'thunder-hammer'
  | 'demon-twinblades'
  | 'holy-sword-shield'
  | 'blood-scythe'
  | 'shadow-daggers'
  | 'dragon-lance'
  | 'soul-glaive'
  | 'phantom-scepter'
  | 'venom-sabers'
  | 'death-runeblade'
  | 'storm-spear'
  | 'crimson-katana'
  | 'void-riftblade'
  | 'hell-trident'
  | 'moon-glaive'
  | 'titan-maul'
  | 'emperor-halberd';

export type RosterCloakStyle =
  | 'tattered-crimson'
  | 'ember-mantle'
  | 'frost-shroud'
  | 'storm-cape'
  | 'demon-wings'
  | 'paladin-banner'
  | 'blood-veil'
  | 'shadow-scarf'
  | 'dragon-wings'
  | 'spectral-ribbons'
  | 'royal-tatters'
  | 'venom-mantle'
  | 'bone-cloak'
  | 'gale-streamers'
  | 'warlord-sash'
  | 'void-ribbons'
  | 'hellfire-wings'
  | 'lunar-veil'
  | 'stone-mantle'
  | 'imperial-cape';

export type RosterArmorStyle =
  | 'obsidian-plate'
  | 'magma-forged'
  | 'glacial-mail'
  | 'storm-cuirass'
  | 'hunter-coat'
  | 'aegis-plate'
  | 'crimson-reaper'
  | 'night-leather'
  | 'drake-scale'
  | 'spirit-vestments'
  | 'sovereign-plate'
  | 'viper-brigandine'
  | 'dread-ribplate'
  | 'tempest-mail'
  | 'oni-o-yoroi'
  | 'astral-robes'
  | 'abyssal-plate'
  | 'crescent-garb'
  | 'monolith-plate'
  | 'emperor-regalia';

export type RosterElementTheme =
  | 'crimson'
  | 'inferno'
  | 'frost'
  | 'storm'
  | 'shadow'
  | 'holy'
  | 'blood'
  | 'venom'
  | 'dragon'
  | 'soul'
  | 'void'
  | 'lunar'
  | 'earth';

export interface RosterHeroDef {
  id: string;
  order: number;
  name: string;
  title: string;
  role: string;
  weaponLabel: string;
  description: string;
  power: number;
  health: number;
  attack: number;
  defense: number;
  moveSpeed: number;
  unlockCost: number;
  color: string;
  accentColor: string;
  metalTone: 'silver' | 'gold' | 'obsidian' | 'crimson';
  eyeColor: string;
  bgTop: string;
  bgBottom: string;
  elementTheme: RosterElementTheme;
  helmetStyle: RosterHelmetStyle;
  weaponStyle: RosterWeaponStyle;
  cloakStyle: RosterCloakStyle;
  armorStyle: RosterArmorStyle;
  combatArchetypeId: string;
  weaponKind: WeaponKind;
  skills: [HeroSkillDef, HeroSkillDef, HeroSkillDef];
}

export const ROSTER_HEROES: RosterHeroDef[] = [
  {
    id: 'shadow-knight',
    order: 1,
    name: 'Shadow Knight',
    title: 'Harbinger of the Crimson Eclipse',
    role: 'Vanguard',
    weaponLabel: 'Abyssal Greatsword',
    description:
      'Clad in forged obsidian plate and crowned with twin blood-moon horns, he cleaves through legions of darkness. Each swing channels ancient shadow steel into devastating arcs.',
    power: 1420,
    health: 2800,
    attack: 245,
    defense: 24,
    moveSpeed: 275,
    unlockCost: 0,
    color: '#ef233c',
    accentColor: '#f3d58a',
    metalTone: 'obsidian',
    eyeColor: '#ff384c',
    bgTop: '#26080f',
    bgBottom: '#070408',
    elementTheme: 'crimson',
    helmetStyle: 'horned-knight',
    weaponStyle: 'crimson-greatsword',
    cloakStyle: 'tattered-crimson',
    armorStyle: 'obsidian-plate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Eclipse Wave', kind: 'wave', icon: '☽', dmg: 220 },
      { name: 'Crimson Burst', kind: 'ring', icon: '◎', dmg: 380 },
      { name: 'Shadow Spears', kind: 'rain', icon: '⇊', dmg: 140 },
    ],
  },
  {
    id: 'flame-warrior',
    order: 2,
    name: 'Flame Warrior',
    title: 'Warden of the Cinder Forge',
    role: 'Berserker',
    weaponLabel: 'Molten Greatsword',
    description:
      'Tempered inside volcanic fissures, his blackened armor glows with veins of living magma. He overwhelms foes with searing cleaves and relentless frontline fury.',
    power: 1480,
    health: 2750,
    attack: 268,
    defense: 22,
    moveSpeed: 275,
    unlockCost: 0,
    color: '#ff6a1a',
    accentColor: '#ffb84d',
    metalTone: 'crimson',
    eyeColor: '#ffaa2b',
    bgTop: '#2d1007',
    bgBottom: '#090404',
    elementTheme: 'inferno',
    helmetStyle: 'flame-crest',
    weaponStyle: 'magma-blade',
    cloakStyle: 'ember-mantle',
    armorStyle: 'magma-forged',
    combatArchetypeId: 'fire-knight',
    weaponKind: 'sword',
    skills: [
      { name: 'Flame Slash', kind: 'flameslash', icon: '🔥', dmg: 240 },
      { name: 'Meteor Drop', kind: 'meteor', icon: '☄', dmg: 340 },
      { name: 'Inferno Aura', kind: 'inferno', icon: '☼', dmg: 145 },
    ],
  },
  {
    id: 'ice-reaper',
    order: 3,
    name: 'Ice Reaper',
    title: 'Harvester of Frozen Souls',
    role: 'Reaper',
    weaponLabel: 'Glacial Crescent Scythe',
    description:
      'Born in the silent glaciers beyond the northern citadels, she glides across battlefields cloaked in rime. Her frostbound scythe shatters armor and freezes the air itself.',
    power: 1560,
    health: 2350,
    attack: 285,
    defense: 16,
    moveSpeed: 295,
    unlockCost: 150,
    color: '#38bdf8',
    accentColor: '#bae6fd',
    metalTone: 'silver',
    eyeColor: '#7dd3fc',
    bgTop: '#0a1e30',
    bgBottom: '#050810',
    elementTheme: 'frost',
    helmetStyle: 'frost-hood',
    weaponStyle: 'frost-scythe',
    cloakStyle: 'frost-shroud',
    armorStyle: 'glacial-mail',
    combatArchetypeId: 'frost-gunner',
    weaponKind: 'scythe',
    skills: [
      { name: 'Glacial Beam', kind: 'icebeam', icon: '❄', dmg: 115, thickness: 40 },
      { name: 'Frost Nova', kind: 'freeze', icon: '◎', dmg: 310 },
      { name: 'Blizzard', kind: 'blizzard', icon: '❆', dmg: 130 },
    ],
  },
  {
    id: 'thunder-lord',
    order: 4,
    name: 'Thunder Lord',
    title: 'Sovereign of the Iron Tempest',
    role: 'Juggernaut',
    weaponLabel: 'Stormbreaker Lightning Sword',
    description:
      'Commanding sky-forged lightning from gilded stormplate, he crushes ranks with thunderous impacts. Every strike unleashes crackling arcs across nearby enemies.',
    power: 1640,
    health: 3100,
    attack: 272,
    defense: 28,
    moveSpeed: 255,
    unlockCost: 250,
    color: '#facc15',
    accentColor: '#fef08a',
    metalTone: 'gold',
    eyeColor: '#fde047',
    bgTop: '#261f08',
    bgBottom: '#07060a',
    elementTheme: 'storm',
    helmetStyle: 'thunder-helm',
    weaponStyle: 'thunder-hammer',
    cloakStyle: 'storm-cape',
    armorStyle: 'storm-cuirass',
    combatArchetypeId: 'thunder-king',
    weaponKind: 'sword',
    skills: [
      { name: 'Storm Bolt', kind: 'lightning', icon: '⚡', dmg: 260 },
      { name: 'Tempest Slam', kind: 'hammerslam', icon: '❖', dmg: 390 },
      { name: 'Chain Arc', kind: 'chain', icon: '✧', dmg: 195 },
    ],
  },
  {
    id: 'demon-hunter',
    order: 5,
    name: 'Demon Hunter',
    title: 'Bane of the Abyssal Pact',
    role: 'Slayer',
    weaponLabel: 'Runed Twin Crossblades',
    description:
      'Armed with silvered demon-forged twin blades and scarred trench mail, he hunts cursed fiends without mercy. His relentless agility turns ambushes into executions.',
    power: 1710,
    health: 2450,
    attack: 305,
    defense: 16,
    moveSpeed: 315,
    unlockCost: 350,
    color: '#e11d48',
    accentColor: '#d4d4d8',
    metalTone: 'silver',
    eyeColor: '#fb7185',
    bgTop: '#240914',
    bgBottom: '#07040a',
    elementTheme: 'crimson',
    helmetStyle: 'demon-horns',
    weaponStyle: 'demon-twinblades',
    cloakStyle: 'demon-wings',
    armorStyle: 'hunter-coat',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'daggers',
    skills: [
      { name: 'Hellfire Blink', kind: 'blink', icon: '⚡', dmg: 250 },
      { name: 'Crossblade Fan', kind: 'shuriken', icon: '✶', dmg: 145 },
      { name: 'Hex Darts', kind: 'homing', icon: '✧', dmg: 135 },
    ],
  },
  {
    id: 'holy-knight',
    order: 6,
    name: 'Holy Knight',
    title: 'Bastion of the Fallen Cathedral',
    role: 'Paladin',
    weaponLabel: 'Sunfire Blade & Aegis',
    description:
      'Sworn to the last sacred order in a cursed realm, his burnished gold-and-silver plate deflects ruinous blows. His radiant longsword purges shadow corruption on contact.',
    power: 1780,
    health: 3250,
    attack: 262,
    defense: 32,
    moveSpeed: 262,
    unlockCost: 450,
    color: '#f59e0b',
    accentColor: '#fef3c7',
    metalTone: 'gold',
    eyeColor: '#fde68a',
    bgTop: '#291d09',
    bgBottom: '#08070b',
    elementTheme: 'holy',
    helmetStyle: 'holy-greathelm',
    weaponStyle: 'holy-sword-shield',
    cloakStyle: 'paladin-banner',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'sun-monk',
    weaponKind: 'sword',
    skills: [
      { name: 'Solar Beam', kind: 'beam', icon: '☀', dmg: 110, thickness: 64 },
      { name: 'Aegis Guard', kind: 'guard', icon: '◈', dmg: 260 },
      { name: 'Holy Nova', kind: 'nova', icon: '✚', dmg: 340 },
    ],
  },
  {
    id: 'blood-reaper',
    order: 7,
    name: 'Blood Reaper',
    title: 'Executioner of the Crimson Altar',
    role: 'Reaper',
    weaponLabel: 'Sanguine Moon Scythe',
    description:
      'Draped in tattered crimson vestments over dark-forged steel, he harvests life force from every fallen adversary. His sweeping crescent arcs grow deadlier as battle intensifies.',
    power: 1850,
    health: 2580,
    attack: 324,
    defense: 18,
    moveSpeed: 295,
    unlockCost: 550,
    color: '#dc2626',
    accentColor: '#fca5a5',
    metalTone: 'crimson',
    eyeColor: '#ff1f3d',
    bgTop: '#2b070c',
    bgBottom: '#060305',
    elementTheme: 'blood',
    helmetStyle: 'blood-cowl',
    weaponStyle: 'blood-scythe',
    cloakStyle: 'blood-veil',
    armorStyle: 'crimson-reaper',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'scythe',
    skills: [
      { name: 'Blood Crescent', kind: 'wave', icon: '☽', dmg: 235 },
      { name: 'Crimson Vortex', kind: 'pull', icon: '❖', dmg: 310 },
      { name: 'Altar Spikes', kind: 'spikes', icon: '✸', dmg: 230 },
    ],
  },
  {
    id: 'dark-assassin',
    order: 8,
    name: 'Dark Assassin',
    title: 'Phantom of the Velvet Guillotine',
    role: 'Assassin',
    weaponLabel: 'Twin Nightfang Daggers',
    description:
      'Wrapped in silenced shadow-weave leather and a scarred steel mask, she strikes before blades can be raised. Precision critical strikes dismantle even towering guardians.',
    power: 1920,
    health: 2150,
    attack: 350,
    defense: 12,
    moveSpeed: 345,
    unlockCost: 650,
    color: '#a855f7',
    accentColor: '#e4e4e7',
    metalTone: 'obsidian',
    eyeColor: '#f43f5e',
    bgTop: '#190b29',
    bgBottom: '#050408',
    elementTheme: 'shadow',
    helmetStyle: 'assassin-mask',
    weaponStyle: 'shadow-daggers',
    cloakStyle: 'shadow-scarf',
    armorStyle: 'night-leather',
    combatArchetypeId: 'ice-ninja',
    weaponKind: 'daggers',
    skills: [
      { name: 'Shadow Blink', kind: 'blink', icon: '⚡', dmg: 265 },
      { name: 'Nightfang Stars', kind: 'shuriken', icon: '✶', dmg: 150 },
      { name: 'Guillotine Rain', kind: 'rain', icon: '⇊', dmg: 155 },
    ],
  },
  {
    id: 'dragon-slayer',
    order: 9,
    name: 'Dragon Slayer',
    title: 'Bane of the Wyrm Peaks',
    role: 'Lancer',
    weaponLabel: 'Wyrmbone Halberd Lance',
    description:
      'Armored in interlocking drake scales forged over blackened steel, he pierces colossal monsters with unyielding reach. No wyrm hide or citadel gate can withstand his thrust.',
    power: 2010,
    health: 3050,
    attack: 332,
    defense: 26,
    moveSpeed: 288,
    unlockCost: 800,
    color: '#22c55e',
    accentColor: '#facc15',
    metalTone: 'gold',
    eyeColor: '#86efac',
    bgTop: '#0b2615',
    bgBottom: '#050807',
    elementTheme: 'dragon',
    helmetStyle: 'dragon-helm',
    weaponStyle: 'dragon-lance',
    cloakStyle: 'dragon-wings',
    armorStyle: 'drake-scale',
    combatArchetypeId: 'dragon-warrior',
    weaponKind: 'spear',
    skills: [
      { name: 'Dragon Thrust', kind: 'thrust', icon: '➤', dmg: 270 },
      { name: 'Wyrm Roar', kind: 'roar', icon: '◎', dmg: 350 },
      { name: 'Dragon Dive', kind: 'dive', icon: '✸', dmg: 410 },
    ],
  },
  {
    id: 'soul-guardian',
    order: 10,
    name: 'Soul Guardian',
    title: 'Keeper of the Astral Gate',
    role: 'Sentinel',
    weaponLabel: 'Spiritbound Soul Glaive',
    description:
      'Bearing a luminescent astral halo over silvered sanctuary armor, she shields lost souls from abyssal ruin. Her spectral glaive binds arcane wards with sweeping strikes.',
    power: 2090,
    health: 3150,
    attack: 318,
    defense: 28,
    moveSpeed: 278,
    unlockCost: 950,
    color: '#2dd4bf',
    accentColor: '#ccfbf1',
    metalTone: 'silver',
    eyeColor: '#5eead4',
    bgTop: '#082424',
    bgBottom: '#05080a',
    elementTheme: 'soul',
    helmetStyle: 'soul-halo',
    weaponStyle: 'soul-glaive',
    cloakStyle: 'spectral-ribbons',
    armorStyle: 'spirit-vestments',
    combatArchetypeId: 'sun-monk',
    weaponKind: 'staff',
    skills: [
      { name: 'Spirit Orbs', kind: 'orbs', icon: '✹', dmg: 130 },
      { name: 'Astral Guard', kind: 'guard', icon: '◈', dmg: 270 },
      { name: 'Sanctuary Nova', kind: 'nova', icon: '✚', dmg: 360 },
    ],
  },
  {
    id: 'phantom-king',
    order: 11,
    name: 'Phantom King',
    title: 'Monarch of the Silent Throne',
    role: 'Sovereign',
    weaponLabel: 'Wraithcrown Scepter',
    description:
      'Risen from a forgotten dynasty in tarnished silver and tattered royal cloth, he commands spectral legions. His cursed scepter bends shadows into piercing lances.',
    power: 2180,
    health: 2850,
    attack: 356,
    defense: 20,
    moveSpeed: 290,
    unlockCost: 1100,
    color: '#c084fc',
    accentColor: '#e2e8f0',
    metalTone: 'silver',
    eyeColor: '#d8b4fe',
    bgTop: '#1b112e',
    bgBottom: '#050409',
    elementTheme: 'void',
    helmetStyle: 'phantom-crown',
    weaponStyle: 'phantom-scepter',
    cloakStyle: 'royal-tatters',
    armorStyle: 'sovereign-plate',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'staff',
    skills: [
      { name: 'Wraith Beam', kind: 'beam', icon: '✦', dmg: 125, thickness: 42 },
      { name: 'Royal Vortex', kind: 'pull', icon: '❖', dmg: 320 },
      { name: 'Phantom Darts', kind: 'homing', icon: '✧', dmg: 145 },
    ],
  },
  {
    id: 'venom-blade',
    order: 12,
    name: 'Venom Blade',
    title: 'Stalker of the Blighted Mire',
    role: 'Duelist',
    weaponLabel: 'Twin Viperfang Sabers',
    description:
      'Steeped in lethal alchemy, her dark brigandine conceals vials of caustic blight. Every rapid slash coats her curved sabers in corrosive emerald venom.',
    power: 2260,
    health: 2420,
    attack: 378,
    defense: 15,
    moveSpeed: 332,
    unlockCost: 1250,
    color: '#4ade80',
    accentColor: '#bbf7d0',
    metalTone: 'obsidian',
    eyeColor: '#4ade80',
    bgTop: '#0a2614',
    bgBottom: '#040806',
    elementTheme: 'venom',
    helmetStyle: 'venom-mask',
    weaponStyle: 'venom-sabers',
    cloakStyle: 'venom-mantle',
    armorStyle: 'viper-brigandine',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'daggers',
    skills: [
      { name: 'Viper Rush', kind: 'rush', icon: '➤', dmg: 265 },
      { name: 'Venom Stars', kind: 'shuriken', icon: '✶', dmg: 155 },
      { name: 'Blight Volley', kind: 'volley', icon: '≡', dmg: 150 },
    ],
  },
  {
    id: 'death-bringer',
    order: 13,
    name: 'Death Bringer',
    title: 'Herald of the Final Toll',
    role: 'Executioner',
    weaponLabel: 'Oblivion Runeblade',
    description:
      'Encased in bone-ribbed dreadplate with a skull-forged helm, he marches without haste or mercy. One cleave of his cursed runeblade fractures armor and resolve alike.',
    power: 2360,
    health: 3300,
    attack: 368,
    defense: 30,
    moveSpeed: 264,
    unlockCost: 1400,
    color: '#f43f5e',
    accentColor: '#d6d3d1',
    metalTone: 'obsidian',
    eyeColor: '#ff2a4d',
    bgTop: '#24070e',
    bgBottom: '#060406',
    elementTheme: 'blood',
    helmetStyle: 'death-skull',
    weaponStyle: 'death-runeblade',
    cloakStyle: 'bone-cloak',
    armorStyle: 'dread-ribplate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Oblivion Cleave', kind: 'flameslash', icon: '☽', dmg: 255 },
      { name: 'Death Ring', kind: 'ring', icon: '◎', dmg: 400 },
      { name: 'Dread Spikes', kind: 'spikes', icon: '✸', dmg: 240 },
    ],
  },
  {
    id: 'storm-hunter',
    order: 14,
    name: 'Storm Hunter',
    title: 'Tracker of the Roaring Gale',
    role: 'Tempest',
    weaponLabel: 'Gale-Charged Storm Spear',
    description:
      'Clad in feather-light tempest mail etched with gold lightning sigils, he dashes faster than thunderclap. His storm spear skewers enemies across the entire arena.',
    power: 2450,
    health: 2680,
    attack: 382,
    defense: 18,
    moveSpeed: 325,
    unlockCost: 1550,
    color: '#38bdf8',
    accentColor: '#fde047',
    metalTone: 'silver',
    eyeColor: '#7dd3fc',
    bgTop: '#0b1e2e',
    bgBottom: '#05070c',
    elementTheme: 'storm',
    helmetStyle: 'storm-visor',
    weaponStyle: 'storm-spear',
    cloakStyle: 'gale-streamers',
    armorStyle: 'tempest-mail',
    combatArchetypeId: 'dragon-warrior',
    weaponKind: 'spear',
    skills: [
      { name: 'Gale Thrust', kind: 'thrust', icon: '➤', dmg: 270 },
      { name: 'Storm Bolt', kind: 'lightning', icon: '⚡', dmg: 265 },
      { name: 'Tempest Arc', kind: 'chain', icon: '✧', dmg: 210 },
    ],
  },
  {
    id: 'crimson-samurai',
    order: 15,
    name: 'Crimson Samurai',
    title: 'Ronin of the Blood Blossom',
    role: 'Blademaster',
    weaponLabel: 'Demonforged Odachi Katana',
    description:
      'Wearing lacquered crimson o-yoroi armor and an intimidating oni-horned kabuto, he draws steel in a single lethal breath. His iaido strikes paint the air in scarlet.',
    power: 2560,
    health: 2650,
    attack: 412,
    defense: 18,
    moveSpeed: 328,
    unlockCost: 1700,
    color: '#ef4444',
    accentColor: '#fbbf24',
    metalTone: 'crimson',
    eyeColor: '#ff3b47',
    bgTop: '#2e080d',
    bgBottom: '#070406',
    elementTheme: 'crimson',
    helmetStyle: 'samurai-kabuto',
    weaponStyle: 'crimson-katana',
    cloakStyle: 'warlord-sash',
    armorStyle: 'oni-o-yoroi',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'blade',
    skills: [
      { name: 'Scarlet Iaido', kind: 'wave', icon: '☽', dmg: 245 },
      { name: 'Oni Parry', kind: 'guard', icon: '◈', dmg: 280 },
      { name: 'Blossom Rain', kind: 'rain', icon: '⇊', dmg: 165 },
    ],
  },
  {
    id: 'void-walker',
    order: 16,
    name: 'Void Walker',
    title: 'Drifter Between Shattered Realms',
    role: 'Riftblade',
    weaponLabel: 'Dimensional Riftblade',
    description:
      'Bound in starless astral plating torn from dead worlds, he phases seamlessly through mortal strikes. His riftblade carves unstable portals that implode on impact.',
    power: 2660,
    health: 2740,
    attack: 425,
    defense: 17,
    moveSpeed: 318,
    unlockCost: 1850,
    color: '#9333ea',
    accentColor: '#e9d5ff',
    metalTone: 'obsidian',
    eyeColor: '#e879f9',
    bgTop: '#1a092e',
    bgBottom: '#040308',
    elementTheme: 'void',
    helmetStyle: 'void-crown',
    weaponStyle: 'void-riftblade',
    cloakStyle: 'void-ribbons',
    armorStyle: 'astral-robes',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'blade',
    skills: [
      { name: 'Rift Blink', kind: 'blink', icon: '⚡', dmg: 275 },
      { name: 'Void Beam', kind: 'beam', icon: '✦', dmg: 130, thickness: 40 },
      { name: 'Abyssal Pull', kind: 'pull', icon: '❖', dmg: 335 },
    ],
  },
  {
    id: 'hell-guardian',
    order: 17,
    name: 'Hell Guardian',
    title: 'Sentinel of the Brimstone Gate',
    role: 'Infernal',
    weaponLabel: 'Brimstone War Trident',
    description:
      'Forged in abyssal furnace fire, his horned demonplate endures onslaughts that shatter lesser knights. His three-pronged trident erupts with hellfire shockwaves.',
    power: 2780,
    health: 3480,
    attack: 410,
    defense: 34,
    moveSpeed: 265,
    unlockCost: 2000,
    color: '#f97316',
    accentColor: '#ef4444',
    metalTone: 'crimson',
    eyeColor: '#ff5c1c',
    bgTop: '#2e0e06',
    bgBottom: '#080304',
    elementTheme: 'inferno',
    helmetStyle: 'hell-horns',
    weaponStyle: 'hell-trident',
    cloakStyle: 'hellfire-wings',
    armorStyle: 'abyssal-plate',
    combatArchetypeId: 'fire-knight',
    weaponKind: 'spear',
    skills: [
      { name: 'Brimstone Thrust', kind: 'thrust', icon: '➤', dmg: 280 },
      { name: 'Hellfire Meteor', kind: 'meteor', icon: '☄', dmg: 365 },
      { name: 'Furnace Aura', kind: 'inferno', icon: '☼', dmg: 155 },
    ],
  },
  {
    id: 'moon-warrior',
    order: 18,
    name: 'Moon Warrior',
    title: 'Blade of the Silver Crescent',
    role: 'Mystic',
    weaponLabel: 'Lunar Crescent Glaive',
    description:
      'Guided by silver eclipses, she dances through shadow in mirror-polished lunar armor. Her twin-tipped crescent glaive slices in sweeping gravitational arcs.',
    power: 2890,
    health: 2820,
    attack: 438,
    defense: 20,
    moveSpeed: 322,
    unlockCost: 2200,
    color: '#818cf8',
    accentColor: '#f1f5f9',
    metalTone: 'silver',
    eyeColor: '#c7d2fe',
    bgTop: '#111636',
    bgBottom: '#05060d',
    elementTheme: 'lunar',
    helmetStyle: 'moon-crescent',
    weaponStyle: 'moon-glaive',
    cloakStyle: 'lunar-veil',
    armorStyle: 'crescent-garb',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'scythe',
    skills: [
      { name: 'Lunar Crescent', kind: 'wave', icon: '☽', dmg: 250 },
      { name: 'Moonlight Orbs', kind: 'orbs', icon: '✹', dmg: 140 },
      { name: 'Eclipse Freeze', kind: 'freeze', icon: '❄', dmg: 340 },
    ],
  },
  {
    id: 'ancient-titan',
    order: 19,
    name: 'Ancient Titan',
    title: 'Colossus of the Primordial Bastion',
    role: 'Colossus',
    weaponLabel: 'Monolith Earthshaker Maul',
    description:
      'Towering above mortals in rune-carved golden stoneplate, he bears the weight of fallen ages. One swing of his titanic maul cracks the very bedrock.',
    power: 3020,
    health: 3850,
    attack: 430,
    defense: 36,
    moveSpeed: 245,
    unlockCost: 2400,
    color: '#d97706',
    accentColor: '#fde68a',
    metalTone: 'gold',
    eyeColor: '#fbbf24',
    bgTop: '#261b0b',
    bgBottom: '#070605',
    elementTheme: 'earth',
    helmetStyle: 'titan-colossus',
    weaponStyle: 'titan-maul',
    cloakStyle: 'stone-mantle',
    armorStyle: 'monolith-plate',
    combatArchetypeId: 'thunder-king',
    weaponKind: 'hammer',
    skills: [
      { name: 'Earthshaker Slam', kind: 'hammerslam', icon: '❖', dmg: 420 },
      { name: 'Monolith Spikes', kind: 'spikes', icon: '✸', dmg: 250 },
      { name: 'Titan Roar', kind: 'roar', icon: '◎', dmg: 360 },
    ],
  },
  {
    id: 'dark-emperor',
    order: 20,
    name: 'Dark Emperor',
    title: 'Supreme Sovereign of Eternal Night',
    role: 'Emperor',
    weaponLabel: 'Imperial Eclipse Halberd',
    description:
      'Crowned in blackened gold and crimson velvet, the undisputed ruler of the Shadow Citadel commands absolute darkness. His imperial halberd annihilates everything in his path.',
    power: 3250,
    health: 3650,
    attack: 475,
    defense: 32,
    moveSpeed: 295,
    unlockCost: 2600,
    color: '#e11d48',
    accentColor: '#facc15',
    metalTone: 'gold',
    eyeColor: '#ff1e42',
    bgTop: '#2b0610',
    bgBottom: '#050205',
    elementTheme: 'crimson',
    helmetStyle: 'emperor-crown',
    weaponStyle: 'emperor-halberd',
    cloakStyle: 'imperial-cape',
    armorStyle: 'emperor-regalia',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Imperial Beam', kind: 'beam', icon: '✦', dmg: 140, thickness: 56 },
      { name: 'Eclipse Nova', kind: 'nova', icon: '✚', dmg: 380 },
      { name: 'Dominion Dive', kind: 'dive', icon: '✸', dmg: 440 },
    ],
  },
];

export const ALL_ROSTER_IDS: string[] = ROSTER_HEROES.map((h) => h.id);

export function findRosterHeroById(heroId: string): RosterHeroDef | undefined {
  return ROSTER_HEROES.find((h) => h.id === heroId);
}

export function getArchetypeHeroForRoster(rosterHero: RosterHeroDef): HeroDef {
  return HEROES.find((h) => h.id === rosterHero.combatArchetypeId) ?? HEROES[0];
}

export function toPlayableHeroDef(rosterHero: RosterHeroDef): HeroDef {
  return {
    id: rosterHero.id,
    name: rosterHero.name,
    title: rosterHero.title,
    unlockCost: rosterHero.unlockCost,
    color: rosterHero.color,
    bgTop: rosterHero.bgTop,
    bgBottom: rosterHero.bgBottom,
    weapon: rosterHero.weaponKind,
    weaponLabel: rosterHero.weaponLabel,
    baseHp: rosterHero.health,
    baseAttack: rosterHero.attack,
    baseDefense: rosterHero.defense,
    moveSpeed: rosterHero.moveSpeed,
    skills: rosterHero.skills,
    roleHint: `${rosterHero.role} · ${rosterHero.weaponLabel}`,
  };
}

export const PLAYABLE_ROSTER_HEROES: HeroDef[] = ROSTER_HEROES.map(toPlayableHeroDef);

export function findAnyHeroById(heroId: string): HeroDef | undefined {
  return (
    PLAYABLE_ROSTER_HEROES.find((h) => h.id === heroId) ??
    HEROES.find((h) => h.id === heroId)
  );
}

export function getAllKnownHeroIds(): string[] {
  return Array.from(new Set([...ALL_ROSTER_IDS, ...HEROES.map((h) => h.id)]));
}

export interface RosterEffectiveStats {
  power: number;
  health: number;
  attack: number;
  defense: number;
  speed: number;
}

export function getRosterHeroStats(
  rosterHero: RosterHeroDef,
  saveData: SaveData
): RosterEffectiveStats {
  const rank = sanitizeHeroUpgradeRank(saveData.heroUpgrades?.[rosterHero.id]);
  const upg = getHeroUpgradeBonuses(rank);
  const gear = getGearBonus(saveData.equipped);
  const tree = getSkillTreeBonus(saveData.skillTrees[rosterHero.id]);
  const eqPwr =
    (saveData.equipped.w ? 140 : 0) +
    (saveData.equipped.a ? 110 : 0) +
    (saveData.equipped.r ? 95 : 0) +
    (saveData.equippedWeapon ? 210 : 0);

  const health = Math.round(
    rosterHero.health * (1 + (upg.hpPct + gear.hpPct + tree.maxHpPct) / 100)
  );
  const attack = Math.round(
    rosterHero.attack * (1 + (upg.atkPct + gear.atkPct + tree.dmgPct) / 100)
  );
  const defense = Math.min(
    72,
    Math.round(rosterHero.defense + upg.defPct + tree.dmgReductionPct)
  );
  const speed = Math.round(
    rosterHero.moveSpeed * (1 + (upg.moveSpeedPct + tree.moveSpeedPct) / 100)
  );
  const upgradeBonus =
    (rank.atkLv + rank.hpLv + rank.defLv + rank.spdLv) * 42 +
    (saveData.skillTrees[rosterHero.id]?.unlocked.length ?? 0) * 35;

  const power = rosterHero.power + eqPwr + upgradeBonus;

  return {
    power,
    health,
    attack,
    defense,
    speed,
  };
}

export type HeroRarityTier = 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';

export function getRosterHeroRarity(rosterHero: RosterHeroDef): {
  label: HeroRarityTier;
  color: string;
} {
  if (rosterHero.order >= 17 || rosterHero.unlockCost >= 3600) {
    return { label: 'MYTHIC', color: '#fb7185' };
  }
  if (rosterHero.order >= 12 || rosterHero.unlockCost >= 2200) {
    return { label: 'LEGENDARY', color: '#fbbf24' };
  }
  if (rosterHero.order >= 6 || rosterHero.unlockCost >= 1200) {
    return { label: 'EPIC', color: '#c084fc' };
  }
  return { label: 'RARE', color: '#38bdf8' };
}

