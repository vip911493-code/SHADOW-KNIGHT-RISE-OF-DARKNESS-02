import React, { useId } from 'react';
import { EquipmentItemDef } from '../game/equipmentCatalog';

interface EquipmentArtwork2DProps {
  item: EquipmentItemDef;
  size?: number;
  className?: string;
}

export const EquipmentArtwork2D: React.FC<EquipmentArtwork2DProps> = ({
  item,
  size = 64,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `eq-grad-${uid}`;
  const glowId = `eq-glow-${uid}`;

  const primary = item.primaryColor;
  const accent = item.accentColor;
  const edge = item.glowColor ?? accent;

  const renderShape = () => {
    switch (item.shape) {
      case 'arming-sword':
        return (
          <g transform="translate(50 50) rotate(-38)">
            <rect x="-3" y="18" width="6" height="17" rx="2" fill="#27272a" stroke={accent} strokeWidth="1.2" />
            <circle cx="0" cy="37" r="4.5" fill={accent} stroke="#09090b" strokeWidth="1" />
            <path d="M-16 14 L16 14 L12 20 L-12 20 Z" fill={accent} stroke="#18181b" strokeWidth="1" />
            <path
              d="M-6 14 L-7 -28 L0 -42 L7 -28 L6 14 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.5"
            />
            <line x1="0" y1="12" x2="0" y2="-33" stroke={edge} strokeWidth="1.6" strokeOpacity="0.85" />
          </g>
        );
      case 'greatsword':
        return (
          <g transform="translate(50 50) rotate(-36)">
            <rect x="-3.5" y="20" width="7" height="18" rx="2" fill="#18181b" stroke={accent} strokeWidth="1.4" />
            <polygon points="0,42 -5,36 5,36" fill={accent} />
            <path d="M-21 15 L-13 9 L13 9 L21 15 L14 22 L-14 22 Z" fill={accent} stroke="#09090b" strokeWidth="1.2" />
            <path
              d="M-9 14 L-11 -30 L0 -45 L11 -30 L9 14 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <path d="M-5 -2 L5 -8 M-5 -16 L5 -22 M0 10 L0 -36" stroke={edge} strokeWidth="1.8" strokeOpacity="0.9" />
          </g>
        );
      case 'katana':
        return (
          <g transform="translate(50 52) rotate(-38)">
            <rect x="-2.5" y="18" width="5" height="19" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1.1" />
            <ellipse cx="0" cy="17" rx="9" ry="3.2" fill={accent} stroke="#09090b" strokeWidth="1" />
            <path
              d="M-3 15 Q-8 -14 -2 -43 L5 -36 Q2 -10 3 15 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.5"
            />
            <path d="M-2 12 Q-5 -12 -1 -38" fill="none" stroke={edge} strokeWidth="1.6" />
          </g>
        );
      case 'runeblade':
        return (
          <g transform="translate(50 50) rotate(-36)">
            <rect x="-3" y="19" width="6" height="17" rx="2" fill="#140c1c" stroke={accent} strokeWidth="1.3" />
            <path d="M-19 14 L-7 20 L0 10 L7 20 L19 14 L12 22 L-12 22 Z" fill={accent} />
            <path
              d="M-8 16 L-10 -12 L-5 -22 L-9 -32 L0 -45 L9 -32 L5 -22 L10 -12 L8 16 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <circle cx="0" cy="4" r="3" fill={edge} />
            <circle cx="0" cy="-12" r="2.6" fill={edge} />
            <circle cx="0" cy="-27" r="2.4" fill={edge} />
          </g>
        );
      case 'twin-sabers':
        return (
          <g>
            <g transform="translate(42 52) rotate(-42)">
              <rect x="-2.5" y="12" width="5" height="14" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1.1" />
              <path d="M-11 12 L11 12 L8 16 L-8 16 Z" fill={accent} />
              <path d="M-5 12 Q-9 -12 -3 -35 L6 -27 Q3 -8 4 12 Z" fill={`url(#${gradId})`} stroke={edge} strokeWidth="1.5" />
            </g>
            <g transform="translate(58 52) rotate(42)">
              <rect x="-2.5" y="12" width="5" height="14" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1.1" />
              <path d="M-11 12 L11 12 L8 16 L-8 16 Z" fill={accent} />
              <path d="M-4 12 Q-3 -8 -6 -27 L3 -35 Q9 -12 5 12 Z" fill={`url(#${gradId})`} stroke={edge} strokeWidth="1.5" />
            </g>
          </g>
        );
      case 'twin-claws':
        return (
          <g>
            <g transform="translate(39 54) rotate(-22)">
              <rect x="-9" y="6" width="18" height="16" rx="4" fill={primary} stroke={accent} strokeWidth="1.5" />
              <path d="M-7 6 L-10 -28 L-3 6 Z M0 6 L0 -34 L4 6 Z M7 6 L11 -26 L10 6 Z" fill={`url(#${gradId})`} stroke={edge} strokeWidth="1.2" />
            </g>
            <g transform="translate(61 54) rotate(22)">
              <rect x="-9" y="6" width="18" height="16" rx="4" fill={primary} stroke={accent} strokeWidth="1.5" />
              <path d="M-10 6 L-11 -26 L-7 6 Z M-4 6 L0 -34 L3 6 Z M3 6 L10 -28 L7 6 Z" fill={`url(#${gradId})`} stroke={edge} strokeWidth="1.2" />
            </g>
          </g>
        );
      case 'battle-axe':
        return (
          <g transform="translate(50 52) rotate(-32)">
            <rect x="-3" y="-34" width="6" height="70" rx="2" fill="#27201c" stroke={accent} strokeWidth="1.2" />
            <path
              d="M-3 -22 C-24 -34, -30 -8, -22 6 C-12 0, -6 -4, -3 -6 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.6"
            />
            <path
              d="M3 -22 C24 -34, 30 -8, 22 6 C12 0, 6 -4, 3 -6 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.6"
            />
            <polygon points="0,-42 -4,-28 4,-28" fill={accent} stroke={edge} strokeWidth="1" />
          </g>
        );
      case 'war-hammer':
        return (
          <g transform="translate(50 52) rotate(-32)">
            <rect x="-3.5" y="-30" width="7" height="66" rx="2" fill="#27201c" stroke={accent} strokeWidth="1.2" />
            <rect
              x="-22"
              y="-32"
              width="44"
              height="22"
              rx="4"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <line x1="-15" y1="-31" x2="-15" y2="-11" stroke={edge} strokeWidth="2" strokeOpacity="0.85" />
            <line x1="15" y1="-31" x2="15" y2="-11" stroke={edge} strokeWidth="2" strokeOpacity="0.85" />
            <circle cx="0" cy="-21" r="4.5" fill={edge} />
          </g>
        );
      case 'halberd-spear':
        return (
          <g transform="translate(50 52) rotate(-36)">
            <rect x="-2.5" y="-20" width="5" height="58" rx="2" fill="#27201c" stroke={accent} strokeWidth="1.1" />
            <path d="M-12 -14 L0 -22 L12 -14 L0 -8 Z" fill={accent} />
            <path
              d="M-6 -18 L0 -46 L6 -18 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.7"
            />
            <path d="M3 -26 C16 -24, 18 -10, 4 -6 Z" fill={primary} stroke={edge} strokeWidth="1.3" />
          </g>
        );
      case 'stiletto':
        return (
          <g transform="translate(50 50) rotate(-40)">
            <rect x="-2.2" y="16" width="4.4" height="15" rx="1.5" fill="#18181b" stroke={accent} strokeWidth="1.1" />
            <path d="M-12 14 L12 14 L9 18 L-9 18 Z" fill={accent} />
            <path
              d="M-3.5 14 L0 -38 L3.5 14 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.5"
            />
          </g>
        );
      case 'curved-dagger':
        return (
          <g transform="translate(50 50) rotate(-38)">
            <rect x="-2.5" y="15" width="5" height="15" rx="2" fill="#18181b" stroke={accent} strokeWidth="1.2" />
            <path d="M-11 13 L11 13 L8 17 L-8 17 Z" fill={accent} />
            <path
              d="M-4 13 C-10 -6, -4 -24, 9 -36 C3 -18, 2 -4, 4 13 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.6"
            />
          </g>
        );
      case 'plate-armor':
        return (
          <g transform="translate(50 50)">
            <path
              d="M-24 -22 L-10 -28 L0 -20 L10 -28 L24 -22 L30 -4 L18 2 L16 28 L0 34 L-16 28 L-18 2 L-30 -4 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <path d="M-14 -12 L0 -4 L14 -12 M-13 6 L0 14 L13 6" fill="none" stroke={accent} strokeWidth="2" />
            <circle cx="0" cy="-11" r="4.5" fill={edge} />
          </g>
        );
      case 'cloak-gear':
        return (
          <g transform="translate(50 50)">
            <path
              d="M-16 -28 L16 -28 L28 28 L12 20 L0 32 L-12 20 L-28 28 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <path d="M-18 -26 Q0 -14 18 -26" fill="none" stroke={accent} strokeWidth="3.5" />
            <circle cx="0" cy="-18" r="4" fill={edge} />
          </g>
        );
      case 'battle-helm':
      default:
        return (
          <g transform="translate(50 52)">
            <path
              d="M-18 -12 C-18 -30, 18 -30, 18 -12 L22 14 L8 26 L-8 26 L-22 14 Z"
              fill={`url(#${gradId})`}
              stroke={edge}
              strokeWidth="1.8"
            />
            <path d="M-14 -18 L-28 -32 L-10 -22 M14 -18 L28 -32 L10 -22" fill={accent} stroke={edge} strokeWidth="1.3" />
            <path d="M-13 -4 L-3 2 L-13 5 Z M13 -4 L3 2 L13 5 Z" fill={edge} />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="52%" stopColor={primary} />
          <stop offset="100%" stopColor="#0b0b12" />
        </linearGradient>
        {item.glowColor && (
          <filter id={glowId} x="-35%" y="-35%" width="170%" height="170%">
            <feDropShadow dx="0" dy="0" stdDeviation="3.2" floodColor={item.glowColor} floodOpacity="0.85" />
          </filter>
        )}
      </defs>
      <g filter={item.glowColor ? `url(#${glowId})` : undefined}>{renderShape()}</g>
    </svg>
  );
};
