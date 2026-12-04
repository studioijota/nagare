import React from 'react';
import { SumiArtId } from '../utils/achievementsEngine';

interface SumiArtProps {
  artId: SumiArtId;
  size?: number;
}

/**
 * Ilustrações vetoriais monocromáticas inspiradas em pintura Sumi-ê (tinta nanquim sobre papel washi).
 * Usa `currentColor` com camadas de opacidade para responder automaticamente aos modos Claro e Escuro.
 */
export const SumiArt: React.FC<SumiArtProps> = ({ artId, size = 76 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Textura sutil de aguada ao fundo */}
      <circle cx="60" cy="60" r="52" fill="currentColor" opacity="0.045" />

      {artId === 'brush' && (
        <>
          <path
            d="M20 88 C36 86 50 72 64 56 C78 40 90 28 102 25 C96 33 84 48 69 65 C54 82 38 94 22 93 C18 92.5 18 88.2 20 88 Z"
            fill="currentColor"
            opacity="0.92"
          />
          <path
            d="M36 48 C48 44 58 36 68 27 C61 36 51 46 37 51 Z"
            fill="currentColor"
            opacity="0.35"
          />
          <circle cx="94" cy="78" r="3" fill="currentColor" opacity="0.45" />
          <circle cx="86" cy="84" r="1.6" fill="currentColor" opacity="0.3" />
        </>
      )}

      {artId === 'stones' && (
        <>
          <ellipse cx="60" cy="92" rx="34" ry="11" fill="currentColor" opacity="0.88" />
          <ellipse cx="60" cy="72" rx="23" ry="9" fill="currentColor" opacity="0.62" />
          <ellipse cx="60" cy="54" rx="14" ry="7.5" fill="currentColor" opacity="0.4" />
          <circle cx="60" cy="39" r="5.5" fill="currentColor" opacity="0.88" />
          <path d="M22 103 Q60 99 98 103" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
        </>
      )}

      {artId === 'wave' && (
        <>
          <path
            d="M16 74 C30 74 38 56 54 56 C70 56 76 74 92 74 C98 74 103 71 106 68 C102 76 96 81 88 81 C72 81 66 64 54 64 C42 64 34 81 18 80 Z"
            fill="currentColor"
            opacity="0.9"
          />
          <path
            d="M24 52 C38 50 46 38 60 38 C74 38 82 50 96 52 C82 54 72 44 60 44 C48 44 38 55 24 52 Z"
            fill="currentColor"
            opacity="0.45"
          />
          <path
            d="M26 91 C44 89 76 89 94 91"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.3"
          />
        </>
      )}

      {artId === 'enso' && (
        <>
          <path
            d="M78 24 C95 33 102 56 95 75 C87 95 62 104 42 96 C22 87 14 63 23 42 C31 24 51 16 68 21"
            stroke="currentColor"
            strokeWidth="9.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M74 28 C89 36 96 56 89 73"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.28"
          />
        </>
      )}

      {artId === 'moonMountain' && (
        <>
          <circle cx="82" cy="34" r="13" fill="currentColor" opacity="0.18" />
          <path
            d="M84 22 C76 24 72 32 75 40 C78 46 86 48 92 44 C84 44 79 38 80 30 C80.5 26.5 82 24 84 22 Z"
            fill="currentColor"
            opacity="0.88"
          />
          <path
            d="M14 96 L48 46 L68 74 L82 58 L108 96 Z"
            fill="currentColor"
            opacity="0.82"
          />
          <path
            d="M22 96 L52 62 L76 86 L96 70 L108 96 Z"
            fill="currentColor"
            opacity="0.26"
          />
        </>
      )}

      {artId === 'peak' && (
        <>
          <path
            d="M16 98 L58 24 L104 98 Z"
            fill="currentColor"
            opacity="0.88"
          />
          <path
            d="M58 24 L68 54 L56 46 L48 56 Z"
            fill="var(--bg-surface, #ffffff)"
            opacity="0.82"
          />
          <path
            d="M10 98 L40 62 L62 98 Z"
            fill="currentColor"
            opacity="0.32"
          />
        </>
      )}

      {artId === 'bamboo' && (
        <>
          <path d="M56 104 L58 20" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" opacity="0.9" />
          <path d="M52 78 L63 78 M52.5 54 L63.5 54 M53 34 L63 34" stroke="var(--bg-surface, #ffffff)" strokeWidth="2.2" />
          <path d="M58 52 C70 46 82 44 92 47 C82 52 70 55 58 54 Z" fill="currentColor" opacity="0.72" />
          <path d="M58 38 C70 30 80 26 90 27 C80 34 70 39 58 40 Z" fill="currentColor" opacity="0.52" />
          <path d="M56 64 C44 58 34 57 26 60 C35 65 45 67 56 66 Z" fill="currentColor" opacity="0.6" />
        </>
      )}

      {artId === 'horizon' && (
        <>
          <circle cx="60" cy="46" r="21" fill="currentColor" opacity="0.16" />
          <circle cx="60" cy="46" r="15" stroke="currentColor" strokeWidth="3.5" opacity="0.86" />
          <path
            d="M18 76 C34 76 44 68 60 68 C76 68 86 76 102 76 C88 82 74 75 60 75 C46 75 32 82 18 76 Z"
            fill="currentColor"
            opacity="0.9"
          />
          <path
            d="M26 89 C42 89 48 84 60 84 C72 84 78 89 94 89 C78 93 72 88 60 88 C48 88 42 93 26 89 Z"
            fill="currentColor"
            opacity="0.45"
          />
        </>
      )}
    </svg>
  );
};
