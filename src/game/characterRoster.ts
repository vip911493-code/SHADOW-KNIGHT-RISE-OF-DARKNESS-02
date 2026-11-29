import { getEquippedCatalogBonus } from './equipmentCatalog';
import { getGearBonus } from './gear';
import { HEROES, getHeroUpgradeBonuses, sanitizeHeroUpgradeRank } from './heroes';
import { getSkillTreeBonus } from './skillTree';
import { HeroDef, HeroSkillDef, SaveData, WeaponKind } from './types';

export const TEMP_UNLOCK_ALL_FOR_TESTING = false;

export const BASE_UNLOCKED_ROSTER_IDS: string[] = [
  'shadow-knight',
  'flame-warrior',
  'ice-reaper',
  'thunder-lord',
  'demon-hunter',
  'holy-knight',
  'blood-reaper',
  'dark-assassin',
  'dragon-slayer',
  'soul-guardian',
  'phantom-king',
  'venom-blade',
  'death-bringer',
  'storm-hunter',
  'crimson-samurai',
  'void-walker',
  'hell-guardian',
  'moon-warrior',
  'ancient-titan',
  'dark-emperor',
  'blood-fist',
  'void-reaper',
  'shadow-king',
  'death-knight',
  'phoenix-knight',
  'void-warrior',
];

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
  | 'imperial-cape'
  | 'phoenix-wings';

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
  isUltraRare?: boolean;
  isExclusiveLegendary?: boolean;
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
    isExclusiveLegendary: true,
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
      { name: 'Fire Slash', kind: 'flameslash', icon: '🔥', dmg: 240 },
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
    isExclusiveLegendary: true,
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
      { name: 'Frost Strike', kind: 'icebeam', icon: '❄', dmg: 115, thickness: 40 },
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
    isExclusiveLegendary: true,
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
      { name: 'Thunder Strike', kind: 'lightning', icon: '⚡', dmg: 260 },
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
    isExclusiveLegendary: true,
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
      { name: 'Demon Cut', kind: 'blink', icon: '⚡', dmg: 250 },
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
    isExclusiveLegendary: true,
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
      { name: 'Divine Strike', kind: 'beam', icon: '☀', dmg: 110, thickness: 64 },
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
    isExclusiveLegendary: true,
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
      { name: 'Dragon Slash', kind: 'thrust', icon: '➤', dmg: 270 },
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
  // ===================== 20 NEW PLAYABLE HEROES (21..40) =====================
  {
    id: 'iron-vanguard',
    order: 21,
    name: 'Iron Vanguard',
    title: 'Bulwark of the Fallen Bastion',
    role: 'Bastion',
    weaponLabel: 'Siege Broadsword',
    description:
      'Armored in riveted fortress iron, he anchors the frontline with unyielding shield-guards and sweeping broadsword arcs.',
    power: 1620,
    health: 3400,
    attack: 295,
    defense: 36,
    moveSpeed: 262,
    unlockCost: 3800,
    color: '#94a3b8',
    accentColor: '#e2e8f0',
    metalTone: 'silver',
    eyeColor: '#e2e8f0',
    bgTop: '#161b26',
    bgBottom: '#06070b',
    elementTheme: 'earth',
    helmetStyle: 'holy-greathelm',
    weaponStyle: 'holy-sword-shield',
    cloakStyle: 'stone-mantle',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Aegis Ward', kind: 'guard', icon: '🛡', dmg: 220, healPct: 0.14 },
      { name: 'Fortress Slam', kind: 'ring', icon: '◎', dmg: 360, radius: 220 },
      { name: 'Bastion Thrust', kind: 'thrust', icon: '➤', dmg: 390 },
    ],
  },
  {
    id: 'ashen-berserker',
    order: 22,
    name: 'Ashen Berserker',
    title: 'Reaver of the Scorched Wastes',
    role: 'Berserker',
    weaponLabel: 'Volcanic Greataxe',
    description:
      'Wielding a jagged cinder greataxe, he cleaves entire packs with molten shockwaves and blistering rage.',
    power: 1710,
    health: 3150,
    attack: 335,
    defense: 24,
    moveSpeed: 285,
    unlockCost: 4600,
    color: '#f97316',
    accentColor: '#fde047',
    metalTone: 'crimson',
    eyeColor: '#fb923c',
    bgTop: '#2c1108',
    bgBottom: '#090404',
    elementTheme: 'inferno',
    helmetStyle: 'flame-crest',
    weaponStyle: 'magma-blade',
    cloakStyle: 'ember-mantle',
    armorStyle: 'magma-forged',
    combatArchetypeId: 'fire-knight',
    weaponKind: 'axe',
    skills: [
      { name: 'Magma Cleave', kind: 'flameslash', icon: '🪓', dmg: 280 },
      { name: 'Cinder Quake', kind: 'hammerslam', icon: '⚒', dmg: 420, radius: 230 },
      { name: 'Scorch Dive', kind: 'dive', icon: '☄', dmg: 440 },
    ],
  },
  {
    id: 'frost-warden',
    order: 23,
    name: 'Frost Warden',
    title: 'Keeper of the Glacial Rift',
    role: 'Cryo Lancer',
    weaponLabel: 'Permafrost Halberd',
    description:
      'Clad in frost-tempered steel, he impales encroaching shadows with crystalline halberd thrusts and freezing storms.',
    power: 1780,
    health: 3550,
    attack: 310,
    defense: 34,
    moveSpeed: 270,
    unlockCost: 5400,
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    metalTone: 'silver',
    eyeColor: '#7dd3fc',
    bgTop: '#0b1e2d',
    bgBottom: '#040910',
    elementTheme: 'frost',
    helmetStyle: 'frost-hood',
    weaponStyle: 'storm-spear',
    cloakStyle: 'frost-shroud',
    armorStyle: 'glacial-mail',
    combatArchetypeId: 'frost-gunner',
    weaponKind: 'spear',
    skills: [
      { name: 'Glacial Lance', kind: 'thrust', icon: '❄', dmg: 340 },
      { name: 'Permafrost Ring', kind: 'freeze', icon: '✦', dmg: 310, freeze: true },
      { name: 'Rime Tempest', kind: 'blizzard', icon: '✵', dmg: 250, radius: 225 },
    ],
  },
  {
    id: 'crimson-lancer',
    order: 24,
    name: 'Crimson Lancer',
    title: 'Spearhead of the Blood Legion',
    role: 'Vanguard',
    weaponLabel: 'Sanguine Pike',
    description:
      'A high-velocity dragoon whose crimson pike tears straight through armored ranks with piercing blitzes.',
    power: 1860,
    health: 3300,
    attack: 350,
    defense: 26,
    moveSpeed: 292,
    unlockCost: 7200,
    color: '#ef4444',
    accentColor: '#fecaca',
    metalTone: 'crimson',
    eyeColor: '#ff3b4e',
    bgTop: '#2b0910',
    bgBottom: '#070204',
    elementTheme: 'blood',
    helmetStyle: 'horned-knight',
    weaponStyle: 'dragon-lance',
    cloakStyle: 'tattered-crimson',
    armorStyle: 'crimson-reaper',
    combatArchetypeId: 'dragon-warrior',
    weaponKind: 'spear',
    skills: [
      { name: 'Crimson Blitz', kind: 'rush', icon: '➤', dmg: 350 },
      { name: 'Blood Skewer', kind: 'thrust', icon: '⚔', dmg: 410 },
      { name: 'Sky Dive', kind: 'dive', icon: '✸', dmg: 460 },
    ],
  },
  {
    id: 'jade-blademaster',
    order: 25,
    name: 'Jade Blademaster',
    title: 'Grandmaster of Verdant Steel',
    role: 'Duelist',
    weaponLabel: 'Emerald Odachi',
    description:
      'Disciplined swordmaster channeling crisp emerald sword-beams and blinding draw slashes.',
    power: 1940,
    health: 3200,
    attack: 365,
    defense: 25,
    moveSpeed: 305,
    unlockCost: 9500,
    color: '#2dd4bf',
    accentColor: '#ccfbf1',
    metalTone: 'silver',
    eyeColor: '#5eead4',
    bgTop: '#0b221e',
    bgBottom: '#030a08',
    elementTheme: 'dragon',
    helmetStyle: 'samurai-kabuto',
    weaponStyle: 'crimson-katana',
    cloakStyle: 'warlord-sash',
    armorStyle: 'oni-o-yoroi',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'blade',
    skills: [
      { name: 'Emerald Wave', kind: 'wave', icon: '☽', dmg: 310 },
      { name: 'Spirit Blink', kind: 'blink', icon: '⚡', dmg: 390 },
      { name: 'Jade Dragon', kind: 'dragon', icon: '🐉', dmg: 420 },
    ],
  },
  {
    id: 'plague-stalker',
    order: 26,
    name: 'Plague Stalker',
    title: 'Phantom of the Mire',
    role: 'Assassin',
    weaponLabel: 'Toxin Twin Kris',
    description:
      'Lurking beneath dark shrouds, he ambushes prey with venomous daggers and corrosive shuriken volleys.',
    power: 2020,
    health: 3100,
    attack: 375,
    defense: 23,
    moveSpeed: 312,
    unlockCost: 11800,
    color: '#22c55e',
    accentColor: '#bbf7d0',
    metalTone: 'obsidian',
    eyeColor: '#4ade80',
    bgTop: '#0a2112',
    bgBottom: '#030804',
    elementTheme: 'venom',
    helmetStyle: 'venom-mask',
    weaponStyle: 'venom-sabers',
    cloakStyle: 'venom-mantle',
    armorStyle: 'viper-brigandine',
    combatArchetypeId: 'ice-ninja',
    weaponKind: 'daggers',
    skills: [
      { name: 'Toxin Fan', kind: 'shuriken', icon: '✦', dmg: 340 },
      { name: 'Blight Ambush', kind: 'blink', icon: '⚡', dmg: 410 },
      { name: 'Mire Nova', kind: 'nova', icon: '☣', dmg: 430 },
    ],
  },
  {
    id: 'gale-ronin',
    order: 27,
    name: 'Gale Ronin',
    title: 'Wanderer of the Squall',
    role: 'Skirmisher',
    weaponLabel: 'Tempest Katana',
    description:
      'Swift storm-bound swordsman riding thunderous gusts to cleave enemies before they can react.',
    power: 2100,
    health: 3250,
    attack: 385,
    defense: 25,
    moveSpeed: 318,
    unlockCost: 14500,
    color: '#06b6d4',
    accentColor: '#fef08a',
    metalTone: 'silver',
    eyeColor: '#67e8f9',
    bgTop: '#0a1f28',
    bgBottom: '#03080d',
    elementTheme: 'storm',
    helmetStyle: 'storm-visor',
    weaponStyle: 'crimson-katana',
    cloakStyle: 'gale-streamers',
    armorStyle: 'tempest-mail',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'blade',
    skills: [
      { name: 'Gale Arc', kind: 'chain', icon: '⚡', dmg: 360 },
      { name: 'Squall Blink', kind: 'blink', icon: '➤', dmg: 415 },
      { name: 'Sky Tempest', kind: 'lightning', icon: '⛈', dmg: 445 },
    ],
  },
  {
    id: 'obsidian-executioner',
    order: 28,
    name: 'Obsidian Executioner',
    title: 'Headsman of the Abyss',
    role: 'Juggernaut',
    weaponLabel: 'Dread Labrys Axe',
    description:
      'Towering iron headsman wielding an obsidian double-axe that crushes shields and ruptures the earth.',
    power: 2210,
    health: 3950,
    attack: 410,
    defense: 32,
    moveSpeed: 275,
    unlockCost: 18000,
    color: '#a1a1aa',
    accentColor: '#ef4444',
    metalTone: 'obsidian',
    eyeColor: '#ff3b4e',
    bgTop: '#1c1820',
    bgBottom: '#060508',
    elementTheme: 'shadow',
    helmetStyle: 'death-skull',
    weaponStyle: 'death-runeblade',
    cloakStyle: 'bone-cloak',
    armorStyle: 'dread-ribplate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'axe',
    skills: [
      { name: 'Guillotine Slam', kind: 'hammerslam', icon: '🪓', dmg: 440, radius: 235 },
      { name: 'Dread Spikes', kind: 'spikes', icon: '✸', dmg: 390 },
      { name: 'Death Roar', kind: 'roar', icon: '💢', dmg: 420, radius: 250 },
    ],
  },
  {
    id: 'solaris-paladin',
    order: 29,
    name: 'Solaris Paladin',
    title: 'Champion of the Dawn Citadel',
    role: 'Crusader',
    weaponLabel: 'Sunfire Warhammer',
    description:
      'Gilded templar carrying a blessed warhammer that heals allies, raises holy shields, and calls down sunfire.',
    power: 2320,
    health: 4300,
    attack: 420,
    defense: 38,
    moveSpeed: 278,
    unlockCost: 22500,
    color: '#fbbf24',
    accentColor: '#fef9c3',
    metalTone: 'gold',
    eyeColor: '#fde047',
    bgTop: '#2c1f08',
    bgBottom: '#090703',
    elementTheme: 'holy',
    helmetStyle: 'holy-greathelm',
    weaponStyle: 'titan-maul',
    cloakStyle: 'paladin-banner',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'sun-monk',
    weaponKind: 'hammer',
    skills: [
      { name: 'Sunfire Guard', kind: 'guard', icon: '🛡', dmg: 300, healPct: 0.16 },
      { name: 'Solar Maul', kind: 'hammerslam', icon: '⚒', dmg: 470, radius: 245 },
      { name: 'Judgement Beam', kind: 'beam', icon: '☀', dmg: 185, thickness: 48 },
    ],
  },
  {
    id: 'dusk-valkyrie',
    order: 30,
    name: 'Dusk Valkyrie',
    title: 'Harbinger of Twilight Skies',
    role: 'Skirmisher',
    weaponLabel: 'Eclipse Twin Sabers',
    description:
      'Winged twilight hunter descending from dusk clouds with rapid dual-blade flurries and astral darts.',
    power: 2440,
    health: 3900,
    attack: 445,
    defense: 30,
    moveSpeed: 310,
    unlockCost: 26000,
    color: '#c084fc',
    accentColor: '#f5d0fe',
    metalTone: 'silver',
    eyeColor: '#e879f9',
    bgTop: '#221036',
    bgBottom: '#07030e',
    elementTheme: 'void',
    helmetStyle: 'moon-crescent',
    weaponStyle: 'demon-twinblades',
    cloakStyle: 'spectral-ribbons',
    armorStyle: 'crescent-garb',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'daggers',
    skills: [
      { name: 'Twilight Blink', kind: 'blink', icon: '⚡', dmg: 430 },
      { name: 'Dusk Darts', kind: 'homing', icon: '✧', dmg: 370 },
      { name: 'Eclipse Nova', kind: 'nova', icon: '☽', dmg: 480 },
    ],
  },
  // ===================== 10 ULTRA-RARE PREMIUM HEROES (31..40, >=100,000 GOLD) =====================
  {
    id: 'abyssal-sovereign',
    order: 31,
    name: 'Abyssal Sovereign',
    title: 'Lord of the Blood Abyss',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Abyssal Void Greatsword',
    description:
      'Crowned in horned obsidian and crimson abyss-fire, his colossal void greatsword cleaves armies with sovereign devastation.',
    power: 3250,
    health: 5200,
    attack: 510,
    defense: 40,
    moveSpeed: 302,
    unlockCost: 100000,
    isUltraRare: true,
    color: '#ff2442',
    accentColor: '#fde047',
    metalTone: 'obsidian',
    eyeColor: '#ff2442',
    bgTop: '#2d0610',
    bgBottom: '#070205',
    elementTheme: 'crimson',
    helmetStyle: 'horned-knight',
    weaponStyle: 'crimson-greatsword',
    cloakStyle: 'tattered-crimson',
    armorStyle: 'abyssal-plate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Abyssal Cleave', kind: 'flameslash', icon: '⚔', dmg: 480 },
      { name: 'Sovereign Vortex', kind: 'pull', icon: '❖', dmg: 520 },
      { name: 'Crimson Spears', kind: 'rain', icon: '⇊', dmg: 240 },
    ],
  },
  {
    id: 'celestial-valkyrie',
    order: 32,
    name: 'Celestial Valkyrie',
    title: 'Seraph of the Sunlit Spear',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Gungnir Sun-Spear',
    description:
      'Radiant golden war-angel descending on wings of starfire, piercing darkness with divine shields and solar lances.',
    power: 3420,
    health: 5400,
    attack: 535,
    defense: 42,
    moveSpeed: 314,
    unlockCost: 115000,
    isUltraRare: true,
    color: '#fbbf24',
    accentColor: '#fef9c3',
    metalTone: 'gold',
    eyeColor: '#fef08a',
    bgTop: '#2e1d06',
    bgBottom: '#080502',
    elementTheme: 'holy',
    helmetStyle: 'holy-greathelm',
    weaponStyle: 'holy-sword-shield',
    cloakStyle: 'paladin-banner',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'sun-monk',
    weaponKind: 'spear',
    skills: [
      { name: 'Seraphic Thrust', kind: 'thrust', icon: '⚜', dmg: 520 },
      { name: 'Divine Bastion', kind: 'guard', icon: '🛡', dmg: 380, healPct: 0.2 },
      { name: 'Solar Beam', kind: 'beam', icon: '☀', dmg: 230, thickness: 56 },
    ],
  },
  {
    id: 'eclipse-archon',
    order: 33,
    name: 'Eclipse Archon',
    title: 'Warden of Twin Stars',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Astral Eclipse Twinblades',
    description:
      'Clad in cosmic sapphire-gold plate, he warps across the battlefield wielding twin crescent blades of eclipsed starlight.',
    power: 3580,
    health: 5050,
    attack: 575,
    defense: 38,
    moveSpeed: 328,
    unlockCost: 130000,
    isUltraRare: true,
    color: '#60a5fa',
    accentColor: '#fde047',
    metalTone: 'silver',
    eyeColor: '#93c5fd',
    bgTop: '#0d1936',
    bgBottom: '#03060f',
    elementTheme: 'void',
    helmetStyle: 'void-crown',
    weaponStyle: 'demon-twinblades',
    cloakStyle: 'void-ribbons',
    armorStyle: 'astral-robes',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'daggers',
    skills: [
      { name: 'Starlight Blink', kind: 'blink', icon: '⚡', dmg: 540 },
      { name: 'Astral Volley', kind: 'volley', icon: '✧', dmg: 460 },
      { name: 'Eclipse Arc', kind: 'chain', icon: '✦', dmg: 560 },
    ],
  },
  {
    id: 'chronos-reaper',
    order: 34,
    name: 'Chronos Reaper',
    title: 'Harvester of Shattered Time',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Temporal Star-Scythe',
    description:
      'Bearing gilded bronze clockwork armor and an astral scythe, he freezes enemies in temporal stasis before reaping their souls.',
    power: 3760,
    health: 5500,
    attack: 590,
    defense: 41,
    moveSpeed: 316,
    unlockCost: 145000,
    isUltraRare: true,
    color: '#f59e0b',
    accentColor: '#93c5fd',
    metalTone: 'gold',
    eyeColor: '#fde047',
    bgTop: '#23170c',
    bgBottom: '#060403',
    elementTheme: 'soul',
    helmetStyle: 'soul-halo',
    weaponStyle: 'blood-scythe',
    cloakStyle: 'spectral-ribbons',
    armorStyle: 'spirit-vestments',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'scythe',
    skills: [
      { name: 'Stasis Nova', kind: 'freeze', icon: '⏳', dmg: 490, freeze: true },
      { name: 'Chrono Beam', kind: 'icebeam', icon: '❄', dmg: 240, thickness: 50, freeze: true },
      { name: 'Hourglass Pull', kind: 'pull', icon: '❖', dmg: 560 },
    ],
  },
  {
    id: 'inferno-overlord',
    order: 35,
    name: 'Inferno Overlord',
    title: 'Tyrant of the Molten Core',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Cataclysm Magma Greataxe',
    description:
      'Horned volcanic colossus forged from black basalt and roaring magma, flattening battlefields with meteoric slams.',
    power: 3980,
    health: 6400,
    attack: 625,
    defense: 46,
    moveSpeed: 298,
    unlockCost: 165000,
    isUltraRare: true,
    color: '#ff551a',
    accentColor: '#fde047',
    metalTone: 'crimson',
    eyeColor: '#ffaa2b',
    bgTop: '#320d05',
    bgBottom: '#080302',
    elementTheme: 'inferno',
    helmetStyle: 'hell-horns',
    weaponStyle: 'magma-blade',
    cloakStyle: 'hellfire-wings',
    armorStyle: 'magma-forged',
    combatArchetypeId: 'fire-knight',
    weaponKind: 'axe',
    skills: [
      { name: 'Overlord Cleave', kind: 'flameslash', icon: '🪓', dmg: 580 },
      { name: 'Hellfire Meteor', kind: 'meteor', icon: '☄', dmg: 640 },
      { name: 'Magma Slam', kind: 'hammerslam', icon: '🔥', dmg: 660, radius: 265 },
    ],
  },
  {
    id: 'astral-seraph',
    order: 36,
    name: 'Astral Seraph',
    title: 'Exemplar of Starlight Steel',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Dawnbreaker Astral Blade',
    description:
      'Radiant swordmaster wrapped in azure astral wings, blending blinding katana precision with celestial healing.',
    power: 4160,
    health: 6100,
    attack: 645,
    defense: 45,
    moveSpeed: 322,
    unlockCost: 180000,
    isUltraRare: true,
    color: '#38bdf8',
    accentColor: '#fef08a',
    metalTone: 'silver',
    eyeColor: '#e0f2fe',
    bgTop: '#0b1e38',
    bgBottom: '#030710',
    elementTheme: 'frost',
    helmetStyle: 'soul-halo',
    weaponStyle: 'void-riftblade',
    cloakStyle: 'spectral-ribbons',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'jade-samurai',
    weaponKind: 'blade',
    skills: [
      { name: 'Astral Wave', kind: 'wave', icon: '✦', dmg: 560 },
      { name: 'Starlight Orbs', kind: 'orbs', icon: '◎', dmg: 380 },
      { name: 'Seraphic Guard', kind: 'guard', icon: '🛡', dmg: 440, healPct: 0.22 },
    ],
  },
  {
    id: 'apocalypse-titan',
    order: 37,
    name: 'Apocalypse Titan',
    title: 'Worldbreaker of the Deep',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Doombringer Siege Maul',
    description:
      'Colossal obsidian-plated titan wielding a seismic siege maul whose thunderous impacts shatter entire shadow hordes.',
    power: 4380,
    health: 7400,
    attack: 670,
    defense: 52,
    moveSpeed: 295,
    unlockCost: 195000,
    isUltraRare: true,
    color: '#fb923c',
    accentColor: '#fef08a',
    metalTone: 'obsidian',
    eyeColor: '#ff4500',
    bgTop: '#24140b',
    bgBottom: '#070402',
    elementTheme: 'earth',
    helmetStyle: 'titan-colossus',
    weaponStyle: 'titan-maul',
    cloakStyle: 'stone-mantle',
    armorStyle: 'monolith-plate',
    combatArchetypeId: 'thunder-king',
    weaponKind: 'hammer',
    skills: [
      { name: 'Worldbreaker', kind: 'hammerslam', icon: '⚒', dmg: 690, radius: 275 },
      { name: 'Tectonic Spikes', kind: 'spikes', icon: '✸', dmg: 600 },
      { name: 'Titan Warcry', kind: 'roar', icon: '💢', dmg: 620, radius: 280 },
    ],
  },
  {
    id: 'astral-dragonlord',
    order: 38,
    name: 'Astral Dragonlord',
    title: 'Sovereign of Elder Wyrms',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Wyrmgod Astral Halberd',
    description:
      'Scaled in shimmering emerald dragon-plate and crowned with elder wyrm horns, summoning spectral dragons across the sky.',
    power: 4600,
    health: 6800,
    attack: 700,
    defense: 48,
    moveSpeed: 318,
    unlockCost: 215000,
    isUltraRare: true,
    color: '#10b981',
    accentColor: '#fde047',
    metalTone: 'gold',
    eyeColor: '#34d399',
    bgTop: '#07241a',
    bgBottom: '#020906',
    elementTheme: 'dragon',
    helmetStyle: 'dragon-helm',
    weaponStyle: 'dragon-lance',
    cloakStyle: 'dragon-wings',
    armorStyle: 'drake-scale',
    combatArchetypeId: 'dragon-warrior',
    weaponKind: 'spear',
    skills: [
      { name: 'Wyrmgod Dragon', kind: 'dragon', icon: '🐉', dmg: 680 },
      { name: 'Skyborn Dive', kind: 'dive', icon: '☄', dmg: 710 },
      { name: 'Draconic Thrust', kind: 'thrust', icon: '➤', dmg: 640 },
    ],
  },
  {
    id: 'void-archmage',
    order: 39,
    name: 'Void Archmage',
    title: 'Magus of the Endless Rift',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Riftwarden Scepter',
    description:
      'Channeling forbidden void singularities, this armored battle-archmage bends gravity, lightning, and homing soul spheres.',
    power: 4820,
    health: 6200,
    attack: 730,
    defense: 44,
    moveSpeed: 324,
    unlockCost: 235000,
    isUltraRare: true,
    color: '#c084fc',
    accentColor: '#f5d0fe',
    metalTone: 'obsidian',
    eyeColor: '#e879f9',
    bgTop: '#240b38',
    bgBottom: '#06020a',
    elementTheme: 'void',
    helmetStyle: 'void-crown',
    weaponStyle: 'phantom-scepter',
    cloakStyle: 'void-ribbons',
    armorStyle: 'astral-robes',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'staff',
    skills: [
      { name: 'Singularity Beam', kind: 'beam', icon: '✦', dmg: 280, thickness: 60 },
      { name: 'Void Seekers', kind: 'homing', icon: '✧', dmg: 540 },
      { name: 'Abyssal Nova', kind: 'nova', icon: '❖', dmg: 680 },
    ],
  },
  {
    id: 'oblivion-emperor',
    order: 40,
    name: 'Oblivion Emperor',
    title: 'Supreme Sovereign of Eternal Night',
    role: 'Ultra-Rare Mythic',
    weaponLabel: 'Oblivion Soul Katana',
    description:
      'The ultimate shadow monarch clad in gilded black-obsidian regalia and wielding twin soul-fire blades of absolute dominion.',
    power: 5200,
    health: 8200,
    attack: 780,
    defense: 54,
    moveSpeed: 332,
    unlockCost: 260000,
    isUltraRare: true,
    color: '#f43f5e',
    accentColor: '#fde047',
    metalTone: 'gold',
    eyeColor: '#ff2442',
    bgTop: '#2f0512',
    bgBottom: '#050104',
    elementTheme: 'crimson',
    helmetStyle: 'emperor-crown',
    weaponStyle: 'crimson-katana',
    cloakStyle: 'imperial-cape',
    armorStyle: 'emperor-regalia',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'blade',
    skills: [
      { name: 'Oblivion Slash', kind: 'flameslash', icon: '⚔', dmg: 740 },
      { name: 'Eternal Dominion', kind: 'beam', icon: '✦', dmg: 310, thickness: 68 },
      { name: 'Monarch Cataclysm', kind: 'meteor', icon: '☄', dmg: 800 },
    ],
  },
  // ===================== 4 NEW EXCLUSIVE LEGENDARY HEROES (41..44) =====================
  {
    id: 'shadow-king',
    order: 41,
    name: 'Shadow King',
    title: 'Sovereign of the Crimson Shadow Army',
    role: 'Exclusive Legendary',
    weaponLabel: 'Monarch Blood-Eclipse Greatsword',
    description:
      'Crowned in blackened crimson steel beneath a blood moon, the Shadow King commands an undying legion of phantom knights.',
    power: 2980,
    health: 3200,
    attack: 335,
    defense: 28,
    moveSpeed: 305,
    unlockCost: 0,
    isExclusiveLegendary: true,
    color: '#ef233c',
    accentColor: '#fda4af',
    metalTone: 'crimson',
    eyeColor: '#ff2442',
    bgTop: '#2c0610',
    bgBottom: '#050205',
    elementTheme: 'crimson',
    helmetStyle: 'emperor-crown',
    weaponStyle: 'crimson-greatsword',
    cloakStyle: 'imperial-cape',
    armorStyle: 'sovereign-plate',
    combatArchetypeId: 'blood-fist',
    weaponKind: 'sword',
    skills: [
      { name: 'Shadow Strike', kind: 'wave', icon: '⚔', dmg: 350 },
      { name: 'Monarch Vortex', kind: 'pull', icon: '❖', dmg: 390 },
      { name: 'Legion Spears', kind: 'rain', icon: '⇊', dmg: 210 },
    ],
  },
  {
    id: 'death-knight',
    order: 42,
    name: 'Death Knight',
    title: 'Reaper of the Necrotic Throne',
    role: 'Exclusive Legendary',
    weaponLabel: 'Soul-Drinker Runeblade',
    description:
      'Forged from bone-etched abyssal iron, he harvests enemy vitality with sweeping death-runes and suffocating soul auras.',
    power: 2940,
    health: 3450,
    attack: 322,
    defense: 32,
    moveSpeed: 282,
    unlockCost: 0,
    isExclusiveLegendary: true,
    color: '#a855f7',
    accentColor: '#e9d5ff',
    metalTone: 'obsidian',
    eyeColor: '#c084fc',
    bgTop: '#1d0a2e',
    bgBottom: '#050308',
    elementTheme: 'blood',
    helmetStyle: 'death-skull',
    weaponStyle: 'death-runeblade',
    cloakStyle: 'bone-cloak',
    armorStyle: 'dread-ribplate',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'sword',
    skills: [
      { name: 'Death Slash', kind: 'flameslash', icon: '💀', dmg: 340 },
      { name: 'Necrotic Ring', kind: 'ring', icon: '◎', dmg: 420 },
      { name: 'Grave Spikes', kind: 'spikes', icon: '✸', dmg: 260 },
    ],
  },
  {
    id: 'phoenix-knight',
    order: 43,
    name: 'Phoenix Knight',
    title: 'Ascendant of Eternal Flame Wings',
    role: 'Exclusive Legendary',
    weaponLabel: 'Solaris Flamebrand',
    description:
      'Bearing wings of immortal phoenix fire over crimson-gold plate, he rises from the brink to incinerate shadows and restore his strength.',
    power: 2960,
    health: 3150,
    attack: 328,
    defense: 26,
    moveSpeed: 320,
    unlockCost: 0,
    isExclusiveLegendary: true,
    color: '#fb7185',
    accentColor: '#fde047',
    metalTone: 'gold',
    eyeColor: '#fef08a',
    bgTop: '#321008',
    bgBottom: '#080303',
    elementTheme: 'inferno',
    helmetStyle: 'flame-crest',
    weaponStyle: 'magma-blade',
    cloakStyle: 'phoenix-wings',
    armorStyle: 'aegis-plate',
    combatArchetypeId: 'fire-knight',
    weaponKind: 'sword',
    skills: [
      { name: 'Phoenix Slash', kind: 'flameslash', icon: '🪽', dmg: 340 },
      { name: 'Solar Dive', kind: 'dive', icon: '🔥', dmg: 440 },
      { name: 'Rebirth Nova', kind: 'nova', icon: '✚', dmg: 380, healPct: 0.14 },
    ],
  },
  {
    id: 'void-warrior',
    order: 44,
    name: 'Void Warrior',
    title: 'Harbinger of the Shattered Eclipse',
    role: 'Exclusive Legendary',
    weaponLabel: 'Singularity Riftblade',
    description:
      'Armored in starless cosmic spikes, he slices open dimensional rifts that ignore armor and collapse into catastrophic void explosions.',
    power: 3040,
    health: 3050,
    attack: 340,
    defense: 25,
    moveSpeed: 316,
    unlockCost: 0,
    isExclusiveLegendary: true,
    color: '#c084fc',
    accentColor: '#f5d0fe',
    metalTone: 'obsidian',
    eyeColor: '#e879f9',
    bgTop: '#1b0730',
    bgBottom: '#040208',
    elementTheme: 'void',
    helmetStyle: 'void-crown',
    weaponStyle: 'void-riftblade',
    cloakStyle: 'void-ribbons',
    armorStyle: 'astral-robes',
    combatArchetypeId: 'void-reaper',
    weaponKind: 'blade',
    skills: [
      { name: 'Void Strike', kind: 'blink', icon: '✦', dmg: 350 },
      { name: 'Rift Beam', kind: 'beam', icon: '◈', dmg: 160, thickness: 52 },
      { name: 'Gravity Pull', kind: 'pull', icon: '❖', dmg: 410 },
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
    isUltraRare: rosterHero.isUltraRare,
    isExclusiveLegendary: rosterHero.isExclusiveLegendary,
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
  const catalog = getEquippedCatalogBonus(saveData);
  const tree = getSkillTreeBonus(saveData.skillTrees[rosterHero.id]);
  const eqPwr =
    (saveData.equipped.w ? 140 : 0) +
    (saveData.equipped.a ? 110 : 0) +
    (saveData.equipped.r ? 95 : 0) +
    (saveData.equippedWeapon ? 210 : 0) +
    catalog.powerBonus;

  const health = Math.round(
    (rosterHero.health + catalog.totalBonusHp) *
      (1 + (upg.hpPct + gear.hpPct + tree.maxHpPct) / 100)
  );
  const attack = Math.round(
    (rosterHero.attack + catalog.totalFlatDamage * 0.65) *
      (1 + (upg.atkPct + gear.atkPct + tree.dmgPct) / 100)
  );
  const defense = Math.min(
    78,
    Math.round(
      rosterHero.defense +
        upg.defPct +
        tree.dmgReductionPct +
        catalog.totalDefensePct
    )
  );
  const speed = Math.round(
    rosterHero.moveSpeed *
      (1 +
        (upg.moveSpeedPct + tree.moveSpeedPct + catalog.moveSpeedPct) / 100)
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

export type HeroRarityTier =
  | 'RARE'
  | 'EPIC'
  | 'LEGENDARY'
  | 'MYTHIC'
  | 'ULTRA RARE';

export function getRosterHeroRarity(rosterHero: RosterHeroDef): {
  label: HeroRarityTier;
  color: string;
} {
  if (rosterHero.isUltraRare) {
    return { label: 'ULTRA RARE', color: '#f43f5e' };
  }
  if (rosterHero.isExclusiveLegendary) {
    return { label: 'LEGENDARY', color: '#fbbf24' };
  }
  if (rosterHero.order >= 17 && rosterHero.order <= 20) {
    return { label: 'MYTHIC', color: '#fb7185' };
  }
  if (
    rosterHero.order === 29 ||
    rosterHero.order === 30 ||
    (rosterHero.order >= 12 && rosterHero.order <= 16)
  ) {
    return { label: 'LEGENDARY', color: '#fbbf24' };
  }
  if (
    (rosterHero.order >= 24 && rosterHero.order <= 28) ||
    (rosterHero.order >= 6 && rosterHero.order <= 11)
  ) {
    return { label: 'EPIC', color: '#c084fc' };
  }
  return { label: 'RARE', color: '#38bdf8' };
}


