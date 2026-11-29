import React, { useId } from 'react';
import {
  RosterArmorStyle,
  RosterCloakStyle,
  RosterHelmetStyle,
  RosterHeroDef,
  RosterWeaponStyle,
} from '../game/characterRoster';

interface HeroArtwork2DProps {
  hero: RosterHeroDef;
  variant?: 'full' | 'portrait';
  locked?: boolean;
  className?: string;
}

interface MetalPalette {
  light: string;
  mid: string;
  dark: string;
  trim: string;
  clothDark: string;
  clothMid: string;
}

function getMetalPalette(hero: RosterHeroDef): MetalPalette {
  switch (hero.metalTone) {
    case 'gold':
      return {
        light: '#fde68a',
        mid: '#b4822c',
        dark: '#2a1d0c',
        trim: '#f59e0b',
        clothDark: '#1c0b10',
        clothMid: '#5c141c',
      };
    case 'silver':
      return {
        light: '#f1f5f9',
        mid: '#94a3b8',
        dark: '#1e2433',
        trim: '#e2e8f0',
        clothDark: '#12131c',
        clothMid: '#31374d',
      };
    case 'crimson':
      return {
        light: '#cbd5e1',
        mid: '#52525b',
        dark: '#141016',
        trim: '#ef4444',
        clothDark: '#20060a',
        clothMid: '#7f1d1d',
      };
    case 'obsidian':
    default:
      return {
        light: '#a1a1aa',
        mid: '#3f3f46',
        dark: '#101016',
        trim: hero.accentColor,
        clothDark: '#14080e',
        clothMid: '#4c0d18',
      };
  }
}

function renderCloak(
  style: RosterCloakStyle,
  hero: RosterHeroDef,
  pal: MetalPalette,
  cloakGradId: string
) {
  switch (style) {
    case 'phoenix-wings': {
      return (
        <g>
          <path
            d="M106 112 C66 86, 26 42, 16 62 C36 86, 48 104, 24 106 C48 118, 64 134, 42 152 C68 156, 86 154, 108 164 Z"
            fill="#991b1b"
            stroke="#fb923c"
            strokeWidth="1.8"
          />
          <path
            d="M154 112 C194 86, 234 42, 244 62 C224 86, 212 104, 236 106 C212 118, 196 134, 218 152 C192 156, 174 154, 152 164 Z"
            fill="#991b1b"
            stroke="#fb923c"
            strokeWidth="1.8"
          />
          <path
            d="M104 114 L38 72 M104 128 L42 116 M156 114 L222 72 M156 128 L218 116"
            stroke="#fde047"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
        </g>
      );
    }
    case 'dragon-wings':
    case 'demon-wings':
    case 'hellfire-wings': {
      const wingEdge = style === 'hellfire-wings' ? '#ff6a1a' : hero.color;
      return (
        <g>
          <path
            d="M104 114 L32 62 L46 112 L24 128 L56 146 L42 178 L108 164 Z"
            fill={`url(#${cloakGradId})`}
            stroke={wingEdge}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <path
            d="M156 114 L228 62 L214 112 L236 128 L204 146 L218 178 L152 164 Z"
            fill={`url(#${cloakGradId})`}
            stroke={wingEdge}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <path
            d="M104 116 L54 90 M105 130 L48 134 M156 116 L206 90 M155 130 L212 134"
            stroke={wingEdge}
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />
        </g>
      );
    }
    case 'paladin-banner':
    case 'imperial-cape':
    case 'stone-mantle':
      return (
        <g>
          <path
            d="M94 102 L62 288 L98 276 L130 296 L162 276 L198 288 L166 102 Z"
            fill={`url(#${cloakGradId})`}
            stroke={pal.trim}
            strokeWidth="1.6"
            strokeOpacity="0.7"
          />
          <path
            d="M106 108 L86 276 M154 108 L174 276"
            stroke={pal.light}
            strokeWidth="1"
            strokeOpacity="0.22"
          />
        </g>
      );
    case 'spectral-ribbons':
    case 'void-ribbons':
    case 'gale-streamers':
    case 'lunar-veil':
      return (
        <g>
          <path
            d="M102 106 C64 134, 42 186, 54 258 C72 230, 88 216, 106 238 Z"
            fill={`url(#${cloakGradId})`}
            stroke={hero.color}
            strokeWidth="1.3"
            strokeOpacity="0.6"
          />
          <path
            d="M158 106 C196 134, 218 186, 206 258 C188 230, 172 216, 154 238 Z"
            fill={`url(#${cloakGradId})`}
            stroke={hero.color}
            strokeWidth="1.3"
            strokeOpacity="0.6"
          />
          <path
            d="M96 112 C56 154, 48 214, 34 268"
            fill="none"
            stroke={hero.accentColor}
            strokeWidth="2.5"
            strokeOpacity="0.45"
          />
          <path
            d="M164 112 C204 154, 212 214, 226 268"
            fill="none"
            stroke={hero.accentColor}
            strokeWidth="2.5"
            strokeOpacity="0.45"
          />
        </g>
      );
    case 'tattered-crimson':
    case 'blood-veil':
    case 'royal-tatters':
    case 'bone-cloak':
    case 'frost-shroud':
    case 'ember-mantle':
    default:
      return (
        <g>
          <path
            d="M95 104 L52 284 L78 264 L94 292 L116 270 L130 295 L146 270 L166 292 L182 264 L208 284 L165 104 Z"
            fill={`url(#${cloakGradId})`}
            stroke={hero.color}
            strokeWidth="1.4"
            strokeOpacity="0.55"
          />
          <path
            d="M98 112 L78 262 M162 112 L182 262"
            stroke={hero.color}
            strokeWidth="0.9"
            strokeOpacity="0.3"
          />
        </g>
      );
  }
}

function renderWeapon(
  style: RosterWeaponStyle,
  hero: RosterHeroDef,
  pal: MetalPalette,
  bladeGradId: string,
  glowFilterId: string
) {
  switch (style) {
    case 'crimson-greatsword':
    case 'magma-blade':
    case 'death-runeblade':
      return (
        <g transform="translate(178, 154) rotate(14)">
          <rect x="-4" y="20" width="8" height="36" rx="2" fill="#181214" stroke={pal.mid} strokeWidth="1.2" />
          <circle cx="0" cy="60" r="6" fill={pal.mid} stroke={hero.color} strokeWidth="1.5" />
          <path d="M-20 18 L20 18 L14 25 L-14 25 Z" fill={pal.mid} stroke={pal.light} strokeWidth="1.2" />
          <path
            d="M-11 18 L-13 -114 L0 -142 L13 -114 L11 18 Z"
            fill={`url(#${bladeGradId})`}
            stroke={hero.color}
            strokeWidth="1.8"
          />
          <path
            d="M0 14 L0 -126"
            stroke={hero.color}
            strokeWidth="2.6"
            filter={`url(#${glowFilterId})`}
          />
          {style === 'death-runeblade' && (
            <g stroke={hero.color} strokeWidth="1.6" fill="none">
              <path d="M-5 -20 L5 -28 M-5 -48 L5 -56 M-5 -76 L5 -84" />
            </g>
          )}
        </g>
      );

    case 'frost-scythe':
    case 'blood-scythe':
    case 'moon-glaive':
      return (
        <g transform="translate(182, 148) rotate(10)">
          <rect x="-3.5" y="-120" width="7" height="260" rx="2" fill="#1e1b22" stroke={pal.mid} strokeWidth="1.2" />
          <path
            d="M2 -118 C-46 -136, -94 -116, -112 -74 C-78 -98, -38 -98, 2 -86 Z"
            fill={`url(#${bladeGradId})`}
            stroke={hero.color}
            strokeWidth="2"
            filter={`url(#${glowFilterId})`}
          />
          {style === 'moon-glaive' && (
            <path
              d="M2 124 C36 134, 62 116, 68 88 C46 106, 26 106, 2 100 Z"
              fill={`url(#${bladeGradId})`}
              stroke={hero.accentColor}
              strokeWidth="1.5"
            />
          )}
          <circle cx="0" cy="-114" r="7" fill={hero.color} filter={`url(#${glowFilterId})`} />
        </g>
      );

    case 'thunder-hammer':
    case 'titan-maul':
      return (
        <g transform="translate(184, 152) rotate(12)">
          <rect x="-4" y="-84" width="8" height="205" rx="2" fill="#231c18" stroke={pal.mid} strokeWidth="1.4" />
          <path
            d="M-36 -118 L36 -118 L44 -94 L36 -70 L-36 -70 L-44 -94 Z"
            fill={`url(#${bladeGradId})`}
            stroke={pal.trim}
            strokeWidth="2"
          />
          <path
            d="M-24 -106 L24 -106 M-24 -82 L24 -82 M0 -114 L0 -74"
            stroke={hero.color}
            strokeWidth="2.4"
            filter={`url(#${glowFilterId})`}
          />
        </g>
      );

    case 'holy-sword-shield':
      return (
        <>
          {/* Left hand: Tower Aegis Shield */}
          <g transform="translate(68, 174) rotate(-8)">
            <path
              d="M-24 -42 L24 -42 L28 12 L0 54 L-28 12 Z"
              fill={pal.dark}
              stroke={pal.light}
              strokeWidth="2.4"
            />
            <path
              d="M0 -30 L0 38 M-16 -6 L16 -6"
              stroke={hero.color}
              strokeWidth="3.2"
              filter={`url(#${glowFilterId})`}
            />
          </g>
          {/* Right hand: Radiant Longsword */}
          <g transform="translate(182, 152) rotate(14)">
            <rect x="-3" y="16" width="6" height="32" fill="#2c1d0d" />
            <path d="M-18 14 L18 14 L12 21 L-12 21 Z" fill={pal.light} />
            <path
              d="M-8 14 L-9 -106 L0 -128 L9 -106 L8 14 Z"
              fill={`url(#${bladeGradId})`}
              stroke={hero.accentColor}
              strokeWidth="1.6"
            />
            <line x1="0" y1="10" x2="0" y2="-112" stroke={hero.color} strokeWidth="2.2" filter={`url(#${glowFilterId})`} />
          </g>
        </>
      );

    case 'demon-twinblades':
    case 'shadow-daggers':
    case 'venom-sabers':
      return (
        <>
          <g transform="translate(70, 174) rotate(-28)">
            <rect x="-3" y="10" width="6" height="24" fill="#18181b" />
            <path
              d="M-5 10 C-10 -24, -10 -54, 4 -84 C12 -50, 8 -20, 5 10 Z"
              fill={`url(#${bladeGradId})`}
              stroke={hero.color}
              strokeWidth="1.7"
              filter={`url(#${glowFilterId})`}
            />
          </g>
          <g transform="translate(188, 172) rotate(26)">
            <rect x="-3" y="10" width="6" height="24" fill="#18181b" />
            <path
              d="M-5 10 C-8 -20, -12 -50, -4 -84 C10 -54, 10 -24, 5 10 Z"
              fill={`url(#${bladeGradId})`}
              stroke={hero.color}
              strokeWidth="1.7"
              filter={`url(#${glowFilterId})`}
            />
          </g>
        </>
      );

    case 'dragon-lance':
    case 'storm-spear':
    case 'hell-trident':
    case 'emperor-halberd':
    case 'soul-glaive':
      return (
        <g transform="translate(182, 152) rotate(10)">
          <rect x="-3.2" y="-100" width="6.4" height="252" rx="2" fill="#1d181e" stroke={pal.mid} strokeWidth="1.2" />
          {style === 'hell-trident' ? (
            <g fill={`url(#${bladeGradId})`} stroke={hero.color} strokeWidth="1.6" filter={`url(#${glowFilterId})`}>
              <path d="M-4 -98 L0 -150 L4 -98 Z" />
              <path d="M-4 -96 C-18 -102, -22 -122, -16 -138 C-10 -122, -8 -108, -2 -100 Z" />
              <path d="M4 -96 C18 -102, 22 -122, 16 -138 C10 -122, 8 -108, 2 -100 Z" />
            </g>
          ) : style === 'emperor-halberd' ? (
            <g>
              <path
                d="M-5 -96 L0 -152 L5 -96 Z"
                fill={`url(#${bladeGradId})`}
                stroke={hero.accentColor}
                strokeWidth="1.6"
              />
              <path
                d="M4 -126 C26 -124, 34 -102, 26 -78 C16 -88, 12 -96, 4 -98 Z"
                fill={`url(#${bladeGradId})`}
                stroke={hero.color}
                strokeWidth="1.8"
                filter={`url(#${glowFilterId})`}
              />
              <circle cx="0" cy="-95" r="6" fill={hero.color} filter={`url(#${glowFilterId})`} />
            </g>
          ) : style === 'soul-glaive' ? (
            <g>
              <path
                d="M-6 -96 C-10 -126, 2 -142, 12 -152 C14 -126, 12 -108, 4 -96 Z"
                fill={`url(#${bladeGradId})`}
                stroke={hero.color}
                strokeWidth="1.8"
                filter={`url(#${glowFilterId})`}
              />
              <circle cx="-12" cy="-86" r="8" fill={hero.color} fillOpacity="0.4" stroke={hero.accentColor} strokeWidth="1.4" />
            </g>
          ) : (
            <path
              d="M-10 -94 L0 -150 L10 -94 L4 -86 L-4 -86 Z"
              fill={`url(#${bladeGradId})`}
              stroke={hero.color}
              strokeWidth="1.8"
              filter={`url(#${glowFilterId})`}
            />
          )}
        </g>
      );

    case 'phantom-scepter':
      return (
        <g transform="translate(182, 152) rotate(10)">
          <rect x="-3.2" y="-92" width="6.4" height="238" rx="2" fill="#181226" stroke={pal.mid} strokeWidth="1.2" />
          <path d="M-14 -100 L0 -132 L14 -100 L0 -84 Z" fill="none" stroke={pal.light} strokeWidth="2.4" />
          <circle cx="0" cy="-106" r="8" fill={hero.color} filter={`url(#${glowFilterId})`} />
        </g>
      );

    case 'crimson-katana':
    case 'void-riftblade':
    default:
      return (
        <g transform="translate(182, 154) rotate(15)">
          <rect x="-3" y="18" width="6" height="34" fill="#180a0d" stroke={hero.accentColor} strokeWidth="1" />
          <ellipse cx="0" cy="18" rx="11" ry="4" fill={pal.mid} stroke={hero.accentColor} strokeWidth="1.4" />
          <path
            d="M-4 16 C-8 -36, -6 -92, 6 -136 C10 -92, 8 -36, 4 16 Z"
            fill={`url(#${bladeGradId})`}
            stroke={hero.color}
            strokeWidth="1.6"
            filter={`url(#${glowFilterId})`}
          />
        </g>
      );
  }
}

function renderArmor(
  style: RosterArmorStyle,
  hero: RosterHeroDef,
  pal: MetalPalette,
  armorGradId: string,
  glowFilterId: string
) {
  return (
    <g>
      {/* Left & Right Armored Legs & Boots (Head-to-Toe grounded) */}
      <g>
        {/* Left Leg */}
        <path
          d="M104 202 L124 202 L118 264 L96 264 Z"
          fill={`url(#${armorGradId})`}
          stroke={pal.mid}
          strokeWidth="1.5"
        />
        <path
          d="M95 264 L118 264 L116 306 L82 312 L84 294 L94 282 Z"
          fill={pal.dark}
          stroke={pal.mid}
          strokeWidth="1.5"
        />
        <path d="M98 242 L119 242 L116 254 L96 254 Z" fill={pal.mid} stroke={pal.light} strokeWidth="1" />
        {/* Right Leg */}
        <path
          d="M136 202 L156 202 L164 264 L142 264 Z"
          fill={`url(#${armorGradId})`}
          stroke={pal.mid}
          strokeWidth="1.5"
        />
        <path
          d="M142 264 L165 264 L166 282 L176 294 L178 312 L144 306 Z"
          fill={pal.dark}
          stroke={pal.mid}
          strokeWidth="1.5"
        />
        <path d="M141 242 L162 242 L164 254 L144 254 Z" fill={pal.mid} stroke={pal.light} strokeWidth="1" />
      </g>

      {/* Tassets & Waist Belt */}
      <path
        d="M96 178 L164 178 L172 214 L146 208 L130 222 L114 208 L88 214 Z"
        fill={pal.clothDark}
        stroke={pal.trim}
        strokeWidth="1.4"
      />
      <rect x="102" y="170" width="56" height="12" rx="2" fill={pal.dark} stroke={pal.light} strokeWidth="1.3" />
      <polygon
        points="130,168 138,176 130,184 122,176"
        fill={hero.color}
        stroke={pal.light}
        strokeWidth="1.2"
      />

      {/* Torso Cuirass */}
      <path
        d="M96 108 L164 108 L156 172 L104 172 Z"
        fill={`url(#${armorGradId})`}
        stroke={pal.light}
        strokeWidth="1.6"
        strokeOpacity="0.65"
      />

      {/* Armor-specific Chest Plates & Runes */}
      {(style === 'magma-forged' || style === 'abyssal-plate' || style === 'dread-ribplate') && (
        <g stroke={hero.color} strokeWidth="2" fill="none" filter={`url(#${glowFilterId})`}>
          <path d="M112 122 L130 136 L148 122" />
          <path d="M114 140 L130 152 L146 140" />
          <path d="M118 156 L130 164 L142 156" />
        </g>
      )}
      {(style === 'oni-o-yoroi' || style === 'drake-scale' || style === 'viper-brigandine') && (
        <g stroke={pal.trim} strokeWidth="1.4" fill="none" strokeOpacity="0.8">
          <path d="M104 126 L156 126" />
          <path d="M106 140 L154 140" />
          <path d="M108 154 L152 154" />
        </g>
      )}
      {style === 'aegis-plate' || style === 'emperor-regalia' || style === 'sovereign-plate' ? (
        <g>
          <path
            d="M114 114 L130 144 L146 114"
            fill="none"
            stroke={pal.light}
            strokeWidth="2.2"
          />
          <polygon
            points="130,122 137,134 130,146 123,134"
            fill={hero.color}
            filter={`url(#${glowFilterId})`}
          />
        </g>
      ) : (
        <polygon
          points="130,123 136,133 130,143 124,133"
          fill={hero.color}
          filter={`url(#${glowFilterId})`}
        />
      )}

      {/* Left & Right Arms + Gauntlets */}
      <path
        d="M94 114 L74 156 L84 182 L96 178 L92 156 L104 124 Z"
        fill={`url(#${armorGradId})`}
        stroke={pal.mid}
        strokeWidth="1.4"
      />
      <path
        d="M166 114 L186 156 L176 182 L164 178 L168 156 L156 124 Z"
        fill={`url(#${armorGradId})`}
        stroke={pal.mid}
        strokeWidth="1.4"
      />

      {/* Shoulder Pauldrons */}
      <path
        d="M74 120 C76 96, 98 92, 112 108 L104 128 L76 128 Z"
        fill={`url(#${armorGradId})`}
        stroke={pal.trim}
        strokeWidth="1.8"
      />
      <path
        d="M186 120 C184 96, 162 92, 148 108 L156 128 L184 128 Z"
        fill={`url(#${armorGradId})`}
        stroke={pal.trim}
        strokeWidth="1.8"
      />
      {/* Pauldron Spikes for Heavy Knights */}
      {(style === 'obsidian-plate' ||
        style === 'monolith-plate' ||
        style === 'abyssal-plate' ||
        style === 'emperor-regalia' ||
        style === 'storm-cuirass') && (
        <g fill={pal.mid} stroke={pal.light} strokeWidth="1.2">
          <polygon points="82,102 62,84 92,96" />
          <polygon points="178,102 198,84 168,96" />
        </g>
      )}

      {/* Armored Gorget / Neck Guard */}
      <path d="M112 96 L148 96 L144 110 L116 110 Z" fill={pal.dark} stroke={pal.trim} strokeWidth="1.4" />
    </g>
  );
}

function renderHelmet(
  style: RosterHelmetStyle,
  hero: RosterHeroDef,
  pal: MetalPalette,
  armorGradId: string,
  glowFilterId: string
) {
  const eyeGlow = (
    <g fill={hero.eyeColor} filter={`url(#${glowFilterId})`}>
      <polygon points="116,74 126,77 125,80 116,78" />
      <polygon points="144,74 134,77 135,80 144,78" />
    </g>
  );

  switch (style) {
    case 'horned-knight':
    case 'hell-horns':
    case 'demon-horns':
      return (
        <g>
          {/* Twin Curved Horns */}
          <path
            d="M114 64 C94 52, 86 30, 96 14 C98 32, 104 44, 118 54 Z"
            fill={pal.mid}
            stroke={pal.light}
            strokeWidth="1.4"
          />
          <path
            d="M146 64 C166 52, 174 30, 164 14 C162 32, 156 44, 142 54 Z"
            fill={pal.mid}
            stroke={pal.light}
            strokeWidth="1.4"
          />
          <path
            d="M112 60 L130 46 L148 60 L146 92 L130 100 L114 92 Z"
            fill={`url(#${armorGradId})`}
            stroke={pal.light}
            strokeWidth="1.6"
          />
          <path d="M130 46 L130 96" stroke={hero.color} strokeWidth="1.6" />
          {eyeGlow}
        </g>
      );

    case 'flame-crest':
      return (
        <g>
          <path
            d="M130 18 C122 34, 118 44, 124 54 L136 54 C142 44, 138 34, 130 18 Z"
            fill={hero.color}
            filter={`url(#${glowFilterId})`}
          />
          <path
            d="M112 58 L130 44 L148 58 L146 92 L130 100 L114 92 Z"
            fill={`url(#${armorGradId})`}
            stroke={hero.color}
            strokeWidth="1.6"
          />
          {eyeGlow}
        </g>
      );

    case 'frost-hood':
    case 'blood-cowl':
    case 'assassin-mask':
    case 'venom-mask':
      return (
        <g>
          <path
            d="M106 94 C104 62, 114 42, 130 38 C146 42, 156 62, 154 94 L130 100 Z"
            fill={pal.clothDark}
            stroke={hero.color}
            strokeWidth="1.6"
          />
          <path
            d="M116 74 L130 62 L144 74 L140 94 L130 98 L120 94 Z"
            fill={pal.dark}
            stroke={pal.mid}
            strokeWidth="1.2"
          />
          {eyeGlow}
        </g>
      );

    case 'phantom-crown':
    case 'void-crown':
    case 'emperor-crown':
      return (
        <g>
          <path
            d="M112 62 L148 62 L146 94 L130 100 L114 94 Z"
            fill={`url(#${armorGradId})`}
            stroke={pal.light}
            strokeWidth="1.4"
          />
          <path
            d="M110 62 L106 34 L118 48 L130 24 L142 48 L154 34 L150 62 Z"
            fill={pal.mid}
            stroke={pal.trim}
            strokeWidth="1.7"
          />
          <polygon points="130,36 134,46 130,54 126,46" fill={hero.color} filter={`url(#${glowFilterId})`} />
          {eyeGlow}
        </g>
      );

    case 'soul-halo':
      return (
        <g>
          <circle
            cx="130"
            cy="68"
            r="30"
            fill="none"
            stroke={hero.color}
            strokeWidth="2.4"
            strokeDasharray="6 4"
            filter={`url(#${glowFilterId})`}
          />
          <path
            d="M112 58 L130 46 L148 58 L145 92 L130 100 L115 92 Z"
            fill={`url(#${armorGradId})`}
            stroke={pal.light}
            strokeWidth="1.5"
          />
          {eyeGlow}
        </g>
      );

    case 'samurai-kabuto':
      return (
        <g>
          {/* Crescent Maedate Crest */}
          <path
            d="M104 42 C118 58, 142 58, 156 42 C142 66, 118 66, 104 42 Z"
            fill={pal.trim}
            stroke={pal.light}
            strokeWidth="1.2"
          />
          <path
            d="M106 64 C112 46, 148 46, 154 64 L160 88 L146 92 L130 98 L114 92 L100 88 Z"
            fill={`url(#${armorGradId})`}
            stroke={hero.color}
            strokeWidth="1.6"
          />
          {eyeGlow}
        </g>
      );

    case 'moon-crescent':
      return (
        <g>
          <path
            d="M114 36 C126 48, 134 48, 146 36 C138 56, 122 56, 114 36 Z"
            fill={hero.accentColor}
            filter={`url(#${glowFilterId})`}
          />
          <path
            d="M112 60 L130 48 L148 60 L145 92 L130 99 L115 92 Z"
            fill={`url(#${armorGradId})`}
            stroke={pal.light}
            strokeWidth="1.5"
          />
          {eyeGlow}
        </g>
      );

    case 'dragon-helm':
      return (
        <g>
          <path d="M114 58 L92 30 L118 48 Z" fill={pal.trim} stroke={pal.light} strokeWidth="1.2" />
          <path d="M146 58 L168 30 L142 48 Z" fill={pal.trim} stroke={pal.light} strokeWidth="1.2" />
          <path
            d="M112 58 L130 42 L148 58 L146 92 L130 102 L114 92 Z"
            fill={`url(#${armorGradId})`}
            stroke={hero.color}
            strokeWidth="1.6"
          />
          {eyeGlow}
        </g>
      );

    case 'death-skull':
      return (
        <g>
          <path
            d="M112 60 C112 44, 148 44, 148 60 L145 92 L138 98 L122 98 L115 92 Z"
            fill="#d6d3d1"
            stroke="#57534e"
            strokeWidth="1.6"
          />
          <path d="M123 86 L123 96 M130 86 L130 97 M137 86 L137 96" stroke="#27272a" strokeWidth="1.5" />
          {eyeGlow}
        </g>
      );

    case 'thunder-helm':
    case 'storm-visor':
    case 'holy-greathelm':
    case 'titan-colossus':
    default:
      return (
        <g>
          <path
            d="M112 58 L130 44 L148 58 L146 94 L130 100 L114 94 Z"
            fill={`url(#${armorGradId})`}
            stroke={pal.light}
            strokeWidth="1.6"
          />
          <path d="M112 58 L98 42 L116 52 M148 58 L162 42 L144 52" fill={pal.trim} />
          <line x1="130" y1="45" x2="130" y2="96" stroke={pal.trim} strokeWidth="1.8" />
          {eyeGlow}
        </g>
      );
  }
}

export const HeroArtwork2D: React.FC<HeroArtwork2DProps> = ({
  hero,
  variant = 'full',
  locked = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const pal = getMetalPalette(hero);

  const bgGradId = `bg-${uid}`;
  const auraGradId = `aura-${uid}`;
  const armorGradId = `armor-${uid}`;
  const cloakGradId = `cloak-${uid}`;
  const bladeGradId = `blade-${uid}`;
  const glowFilterId = `glow-${uid}`;

  const viewBox = variant === 'portrait' ? '44 16 172 172' : '8 6 244 328';

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-label={`${hero.name} illustration`}
      className={`${variant === 'full' && !locked ? 'hero-float' : ''} ${
        locked ? 'grayscale-[55%] brightness-[0.62]' : ''
      } ${className}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={bgGradId} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor={hero.color} stopOpacity="0.32" />
          <stop offset="55%" stopColor={hero.bgTop} stopOpacity="0.72" />
          <stop offset="100%" stopColor={hero.bgBottom} stopOpacity="0" />
        </radialGradient>

        <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={hero.color} stopOpacity="0.55" />
          <stop offset="65%" stopColor={hero.color} stopOpacity="0.14" />
          <stop offset="100%" stopColor={hero.color} stopOpacity="0" />
        </radialGradient>

        <linearGradient id={armorGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.light} stopOpacity="0.88" />
          <stop offset="45%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>

        <linearGradient id={cloakGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.clothMid} />
          <stop offset="70%" stopColor={pal.clothDark} />
          <stop offset="100%" stopColor="#050306" />
        </linearGradient>

        <linearGradient id={bladeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor={pal.light} />
          <stop offset="75%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={hero.color} />
        </linearGradient>

        <filter id={glowFilterId} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Atmospheric Aura Backdrop */}
      <circle cx="130" cy="148" r="110" fill={`url(#${bgGradId})`} />

      {variant === 'full' && (
        <g>
          {/* Summoning Ground Shadow & Sigil Ring */}
          <ellipse cx="130" cy="316" rx="76" ry="12" fill="rgba(0,0,0,0.8)" />
          <ellipse
            cx="130"
            cy="314"
            rx="68"
            ry="10"
            fill="none"
            stroke={hero.color}
            strokeWidth="1.6"
            strokeOpacity="0.55"
          />
          <ellipse
            cx="130"
            cy="314"
            rx="46"
            ry="6"
            fill={`url(#${auraGradId})`}
          />
        </g>
      )}

      {/* Ambient Floating Embers / Arcane Shards */}
      {!locked && (
        <g fill={hero.accentColor} fillOpacity="0.65">
          <polygon points="48,118 51,123 48,128 45,123" />
          <polygon points="212,92 215,97 212,102 209,97" />
          <circle cx="62" cy="196" r="2.2" fill={hero.color} />
          <circle cx="204" cy="218" r="2" fill={hero.color} />
          <circle cx="76" cy="64" r="1.8" fill={hero.accentColor} />
        </g>
      )}

      {/* Character Layers */}
      {renderCloak(hero.cloakStyle, hero, pal, cloakGradId)}
      {renderArmor(hero.armorStyle, hero, pal, armorGradId, glowFilterId)}
      {renderWeapon(hero.weaponStyle, hero, pal, bladeGradId, glowFilterId)}
      {renderHelmet(hero.helmetStyle, hero, pal, armorGradId, glowFilterId)}
    </svg>
  );
};
