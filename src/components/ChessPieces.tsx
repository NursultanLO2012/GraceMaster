import type { Color, PieceSymbol } from 'chess.js';
import type { PieceStyleId } from '../types/chess';

interface ChessPieceProps {
  color: Color;
  type: PieceSymbol;
  style?: PieceStyleId;
  className?: string;
}

interface Palette {
  fill: string;
  shade: string;
  highlight: string;
  stroke: string;
  strokeWidth: number;
  detail: string;
}

function getPalette(color: Color, style: PieceStyleId): Palette {
  const isWhite = color === 'w';

  switch (style) {
    case 'neo':
      // Authentic Chess.com Neo look: clean soft white/graphite silhouettes, subtle bottom/right shade, minimal inner noise
      return isWhite
        ? {
            fill: '#F9F9F6',
            shade: '#DCD9CF',
            highlight: '#FFFFFF',
            stroke: '#403E39',
            strokeWidth: 1.5,
            detail: '#403E39',
          }
        : {
            fill: '#4C4A45',
            shade: '#2C2A26',
            highlight: '#68665F',
            stroke: '#1C1B18',
            strokeWidth: 1.5,
            detail: '#1F1E1A',
          };

    case 'alpha':
      return isWhite
        ? {
            fill: '#FFFFFF',
            shade: '#E4E6E8',
            highlight: '#FFFFFF',
            stroke: '#1C242B',
            strokeWidth: 2,
            detail: '#1C242B',
          }
        : {
            fill: '#23282E',
            shade: '#14171B',
            highlight: '#3E4650',
            stroke: '#0E1012',
            strokeWidth: 2,
            detail: '#ECEEF0',
          };

    case 'wood':
      return isWhite
        ? {
            fill: '#F5E4C3',
            shade: '#D6B889',
            highlight: '#FFF4DE',
            stroke: '#4B3621',
            strokeWidth: 1.6,
            detail: '#5C4026',
          }
        : {
            fill: '#5E3D26',
            shade: '#3B2415',
            highlight: '#7D5436',
            stroke: '#26160B',
            strokeWidth: 1.6,
            detail: '#D9BC94',
          };

    case 'classic':
    default:
      return isWhite
        ? {
            fill: '#FFFFFF',
            shade: '#E6E4DC',
            highlight: '#FFFFFF',
            stroke: '#1F1E1B',
            strokeWidth: 1.75,
            detail: '#1F1E1B',
          }
        : {
            fill: '#262421',
            shade: '#1A1916',
            highlight: '#3D3A35',
            stroke: '#11100E',
            strokeWidth: 1.75,
            detail: '#ECECE8',
          };
  }
}

/**
 * Neo (Chess.com) chunky rounded silhouettes with soft studio shading.
 */
function renderNeo(type: PieceSymbol, p: Palette) {
  const strokeProps = {
    stroke: p.stroke,
    strokeWidth: p.strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (type) {
    case 'p':
      return (
        <g {...strokeProps}>
          <path
            d="M22.5 8.5c-3 0-5.2 2.2-5.2 5 0 1.8.9 3.3 2.3 4.2-2.7 1.1-4.3 3.4-4.3 6.1 0 1.6.6 3.1 1.7 4.2-4.2 1.6-6.9 5.5-7.4 11h25.8c-.5-5.5-3.2-9.4-7.4-11 1.1-1.1 1.7-2.6 1.7-4.2 0-2.7-1.6-5-4.3-6.1 1.4-.9 2.3-2.4 2.3-4.2 0-2.8-2.2-5-5.2-5z"
            fill={p.fill}
          />
          <path
            d="M24.2 9.4c2.1.7 3.5 2.5 3.5 4.6 0 1.8-.9 3.3-2.3 4.2 2.7 1.1 4.3 3.4 4.3 6.1 0 1.6-.6 3.1-1.7 4.2 4.2 1.6 6.9 5.5 7.4 11h-6c-.4-5.1-2.5-8.9-5.9-10.7 1-.9 1.6-2.3 1.6-3.9 0-2.5-1.2-4.8-3.2-6 1.5-1.1 2.5-2.7 2.5-4.6 0-1.9-.6-3.6-1.7-4.9h1.5z"
            fill={p.shade}
            stroke="none"
            opacity="0.72"
          />
          <rect x="8.5" y="36.2" width="28" height="4" rx="2" fill={p.fill} />
          <path d="M18.8 11.4c-.7.7-1.1 1.6-1.1 2.6" stroke={p.highlight} strokeWidth="2" fill="none" opacity="0.65" />
        </g>
      );

    case 'r':
      return (
        <g {...strokeProps}>
          <path
            d="M11 8.5h4.5v3.5h4.5V8.5h5v3.5h4.5V8.5H34v7.2l-3.4 3.2v11.5l3.6 3.6v2.8H10.8V34l3.6-3.6V18.9L11 15.7V8.5z"
            fill={p.fill}
          />
          <path
            d="M27.8 12h1.7V8.5H34v7.2l-3.4 3.2v11.5l3.6 3.6v2.8h-7.8V34l-1.5-3.6V18.9l1.2-3.2V12h1.7z"
            fill={p.shade}
            stroke="none"
            opacity="0.68"
          />
          <rect x="8" y="36" width="29" height="4.2" rx="2" fill={p.fill} />
          <path d="M14.4 18.9h16.2M14.4 30.4h16.2" fill="none" stroke={p.stroke} strokeWidth="1.25" opacity="0.55" />
          <path d="M16 21v7.5" stroke={p.highlight} strokeWidth="2" fill="none" opacity="0.55" />
        </g>
      );

    case 'n':
      return (
        <g {...strokeProps}>
          <path
            d="M14 36.2c.2-5.4 2.1-9.6 5.6-12.6-.7-.5-1.5-.8-2.6-.7-1.6.2-3.1 1.6-4.4 2.4-1.2.7-2.6.8-3.8-.1-1.3-.9-1.8-2.7-1.2-4.3.7-2 2.5-3.7 4-5.4 1.6-1.8 2.9-3.9 4.7-5.6 1.2-1.1 2.7-1.9 4.3-2.2l1.2-2.6 2.7 2.2c5.4.8 10.6 4.7 12.1 11.2 1 4.4.8 10.6-.1 17.7H14z"
            fill={p.fill}
          />
          <path
            d="M24.2 7.4c5.4.8 10.6 4.7 12.1 11.2 1 4.4.8 10.6-.1 17.7h-6.6c1-6.5.9-12.4-.4-16.6-1.3-4.3-3.7-7.5-7.4-9.8l2.4-2.5z"
            fill={p.shade}
            stroke="none"
            opacity="0.72"
          />
          <rect x="8.5" y="36" width="28" height="4.2" rx="2" fill={p.fill} />
          {/* Sculpted Neo eye */}
          <ellipse cx="16.5" cy="14.7" rx="1.6" ry="1.15" transform="rotate(-18 16.5 14.7)" fill={p.detail} stroke="none" />
          {/* Nostril */}
          <circle cx="10.4" cy="21.4" r="1.05" fill={p.detail} stroke="none" />
          {/* Gentle brow line */}
          <path d="M19.8 11.5c1.5-.8 3.2-1 4.9-.5" fill="none" stroke={p.highlight} strokeWidth="1.8" opacity="0.55" />
        </g>
      );

    case 'b':
      return (
        <g {...strokeProps}>
          <circle cx="22.5" cy="7.8" r="2.7" fill={p.fill} />
          <path
            d="M22.5 10.5c-4.4 2.8-8.6 7.4-8.6 13.5 0 3.7 1.8 6.4 4.2 8.2l-1.5 3.8h11.8l-1.5-3.8c2.4-1.8 4.2-4.5 4.2-8.2 0-6.1-4.2-10.7-8.6-13.5z"
            fill={p.fill}
          />
          <path
            d="M22.5 10.5c4.4 2.8 8.6 7.4 8.6 13.5 0 3.7-1.8 6.4-4.2 8.2l1.5 3.8h-5.6l-1-3.8c2-1.9 3.2-4.4 3.2-7.8 0-4.9-1.7-9.6-4.1-13.1l1.6-.8z"
            fill={p.shade}
            stroke="none"
            opacity="0.7"
          />
          <path d="M22.5 16.5v5.5M19.7 19.2h5.6" stroke={p.detail} strokeWidth="2.1" fill="none" opacity="0.82" />
          <path
            d="M10.5 36.2c3.5-1.5 7.5-.3 12-.3s8.5-1.2 12 .3v3.3c-3.5-1.1-7.5-.1-12-.1s-8.5-1-12 .1v-3.3z"
            fill={p.fill}
          />
          <path d="M16.2 21c.3-2.6 1.5-5 3.4-7" stroke={p.highlight} strokeWidth="1.9" fill="none" opacity="0.55" />
        </g>
      );

    case 'q':
      return (
        <g {...strokeProps}>
          <path
            d="M8.5 15.2l4.8 17.5h18.4l4.8-17.5-7.6 8.3-1.6-11.2-4.8 10.2-4.8-10.2-1.6 11.2-7.6-8.3z"
            fill={p.fill}
          />
          <path
            d="M27.3 12.3l1.6 11.2 7.6-8.3-4.8 17.5h-6.6l2.2-20.4z"
            fill={p.shade}
            stroke="none"
            opacity="0.68"
          />
          <circle cx="7.8" cy="13.5" r="2.5" fill={p.fill} />
          <circle cx="15.9" cy="10.4" r="2.5" fill={p.fill} />
          <circle cx="22.5" cy="8.5" r="2.7" fill={p.fill} />
          <circle cx="29.1" cy="10.4" r="2.5" fill={p.fill} />
          <circle cx="37.2" cy="13.5" r="2.5" fill={p.fill} />
          <path
            d="M11.6 32.2c3.2-1.2 18.6-1.2 21.8 0l1.2 4.2c-3.5 1.4-20.7 1.4-24.2 0l1.2-4.2z"
            fill={p.fill}
          />
          <rect x="9.5" y="36.2" width="26" height="4" rx="2" fill={p.fill} />
          <path d="M13 33.8c6-.8 13-.8 19 0" fill="none" stroke={p.stroke} strokeWidth="1.2" opacity="0.55" />
        </g>
      );

    case 'k':
      return (
        <g {...strokeProps}>
          {/* Rounded cross */}
          <path d="M22.5 5.2v6.6M19.2 8.2h6.6" stroke={p.stroke} strokeWidth="3.2" fill="none" />
          <path d="M22.5 5.2v6.6M19.2 8.2h6.6" stroke={p.fill} strokeWidth="1.5" fill="none" />
          {/* Crown sides */}
          <path
            d="M22.5 15.2c-2.6-2.8-6.8-3.8-10.3-2.1-3.8 1.9-5.3 6.3-3.7 10.6 1.2 3.3 3.7 6.3 5.5 8.8h17c1.8-2.5 4.3-5.5 5.5-8.8 1.6-4.3.1-8.7-3.7-10.6-3.5-1.7-7.7-.7-10.3 2.1z"
            fill={p.fill}
          />
          <path
            d="M22.5 15.2c2.6-2.8 6.8-3.8 10.3-2.1 3.8 1.9 5.3 6.3 3.7 10.6-1.2 3.3-3.7 6.3-5.5 8.8h-5.8c1.5-2.5 3.2-5.4 3.8-8.8.8-4.1-1.3-7.6-6.5-8.5z"
            fill={p.shade}
            stroke="none"
            opacity="0.7"
          />
          {/* Center orb arch */}
          <path d="M22.5 14.5v17.8" fill="none" stroke={p.stroke} strokeWidth="1.35" opacity="0.55" />
          <path
            d="M12.2 32.5c6.2-1.4 14.4-1.4 20.6 0l1.2 3.8c-6.8 1.5-16.2 1.5-23 0l1.2-3.8z"
            fill={p.fill}
          />
          <rect x="9.5" y="36.2" width="26" height="4" rx="2" fill={p.fill} />
          <path d="M12.2 16.5c-2.2 1.4-2.8 4.4-1.6 7.3" stroke={p.highlight} strokeWidth="1.9" fill="none" opacity="0.55" />
        </g>
      );
  }
}

/**
 * Alpha geometric tournament style.
 */
function renderAlpha(type: PieceSymbol, p: Palette) {
  const sp = {
    stroke: p.stroke,
    strokeWidth: p.strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (type) {
    case 'p':
      return (
        <g {...sp} fill={p.fill}>
          <circle cx="22.5" cy="13.5" r="4.8" />
          <path d="M16 20h13l-2.2 6.5 5.2 9.5H13l5.2-9.5z" />
          <rect x="10" y="36" width="25" height="4" rx="1" />
        </g>
      );
    case 'r':
      return (
        <g {...sp} fill={p.fill}>
          <path d="M10 9h5v4h5V9h5v4h5V9h5v7l-4 3v13l4 4H10l4-4V19l-4-3z" />
          <rect x="8.5" y="36" width="28" height="4" rx="1" />
        </g>
      );
    case 'n':
      return (
        <g {...sp} fill={p.fill}>
          <path d="M13 36l2-11-4-1-2-4 5-8 3-4 4 2c6 1 11 6 12 14v12H13z" />
          <circle cx="16.5" cy="15.5" r="1.5" fill={p.detail} stroke="none" />
          <rect x="9" y="36" width="27" height="4" rx="1" />
        </g>
      );
    case 'b':
      return (
        <g {...sp} fill={p.fill}>
          <circle cx="22.5" cy="8" r="2.6" />
          <path d="M22.5 11L14 23l4.5 10h8L31 23z" />
          <path d="M22.5 17v8M18.5 21h8" stroke={p.detail} strokeWidth="2.1" fill="none" />
          <path d="M10 36h25v4H10z" />
        </g>
      );
    case 'q':
      return (
        <g {...sp} fill={p.fill}>
          <path d="M8 14l6 12 3-13 5.5 11L28 13l3 13 6-12-4 19H12z" />
          <rect x="9.5" y="34" width="26" height="6" rx="1.5" />
          <circle cx="8" cy="12" r="2.3" />
          <circle cx="17" cy="10.5" r="2.3" />
          <circle cx="22.5" cy="8.5" r="2.5" />
          <circle cx="28" cy="10.5" r="2.3" />
          <circle cx="37" cy="12" r="2.3" />
        </g>
      );
    case 'k':
      return (
        <g {...sp} fill={p.fill}>
          <path d="M22.5 6v8M18.5 10h8" stroke={p.stroke} strokeWidth="3.2" />
          <path d="M12 16l10.5-2L33 16l3 8-5 10H14L9 24z" />
          <path d="M22.5 15v18" stroke={p.detail} strokeWidth="1.6" fill="none" />
          <rect x="9.5" y="34" width="26" height="6" rx="1.5" />
        </g>
      );
  }
}

/**
 * Classic Staunton / cburnett vector style (also used for Wood with warm walnut palette).
 */
function renderClassic(type: PieceSymbol, p: Palette) {
  const sp = {
    fill: p.fill,
    stroke: p.stroke,
    strokeWidth: p.strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  switch (type) {
    case 'p':
      return (
        <g {...sp}>
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
          <path d="M14.5 36.5h16" stroke={p.shade} strokeWidth="1.2" fill="none" />
        </g>
      );
    case 'r':
      return (
        <g {...sp}>
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M11 14h23M14 29.5h17M12 35.5h21" fill="none" stroke={p.detail} strokeWidth="1.2" />
        </g>
      );
    case 'n':
      return (
        <g {...sp}>
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="9.5" cy="25.5" r=".6" fill={p.detail} stroke={p.detail} />
          <ellipse cx="14.9" cy="15.7" rx=".6" ry="1.4" transform="rotate(30 14.9 15.7)" fill={p.detail} stroke={p.detail} />
        </g>
      );
    case 'b':
      return (
        <g {...sp}>
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.5" />
          <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={p.detail} strokeWidth="1.5" />
        </g>
      );
    case 'q':
      return (
        <g {...sp}>
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <circle cx="6" cy="12" r="2" />
          <circle cx="14" cy="9" r="2" />
          <circle cx="22.5" cy="8" r="2" />
          <circle cx="31" cy="9" r="2" />
          <circle cx="39" cy="12" r="2" />
          <path d="M11 38.5a35 35 1 0 0 23 0M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={p.detail} strokeWidth="1.25" />
        </g>
      );
    case 'k':
      return (
        <g {...sp}>
          <path d="M22.5 11.63V6M20 8h5" fill="none" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M12.5 37c5.5 3.5 14.5 3.5 20 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7" />
          <path d="M12.5 30c5.5-3 14.5-3 20 0M12.5 33.5c5.5-3 14.5-3 20 0M12.5 37c5.5-3 14.5-3 20 0" fill="none" stroke={p.detail} strokeWidth="1.3" />
        </g>
      );
  }
}

export function ChessPiece({
  color,
  type,
  style = 'neo',
  className = 'w-full h-full',
}: ChessPieceProps) {
  const palette = getPalette(color, style);
  return (
    <svg
      viewBox="0 0 45 45"
      className={`select-none pointer-events-none drop-shadow-[0_2px_2.5px_rgba(0,0,0,0.34)] ${className}`}
      aria-hidden="true"
    >
      {style === 'neo'
        ? renderNeo(type, palette)
        : style === 'alpha'
          ? renderAlpha(type, palette)
          : renderClassic(type, palette)}
    </svg>
  );
}
