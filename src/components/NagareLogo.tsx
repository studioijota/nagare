import React from 'react';

interface NagareLogoProps {
  size?: number;
  className?: string;
}

export const NagareLogo: React.FC<NagareLogoProps> = ({
  size = 22,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Traço principal: correnteza contínua em pincelada Sumi-ê */}
      <path
        d="M8 43.5C15.5 43.5 21 39.2 26.8 32.8C32.6 26.4 38.4 20.5 47.2 20.5C51.6 20.5 55.2 21.8 57.5 23.6C54.6 22.9 50.8 23.1 47.4 24.4C40.2 27.1 35.1 33.4 29.3 39.3C23.5 45.2 17.2 48.2 9.5 47.2C7.4 46.9 6.5 43.5 8 43.5Z"
        fill="currentColor"
      />
      {/* Segundo traço diluído: fluxo complementar suave (remete às gotas de 流) */}
      <path
        d="M17 25.5C22.4 25.2 26.8 22.4 31.2 18.2C34.5 15.1 38.2 13.4 42.5 13.6C38.6 14.8 35.6 17.1 32.4 20.3C28.1 24.6 23.2 28.1 17.2 27.8C15.7 27.7 15.6 25.6 17 25.5Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      {/* Terceiro traço sutil na base: estabilidade e continuidade */}
      <path
        d="M27.5 49.8C33.8 49.6 39.2 46.6 44.6 42.4C48.1 39.7 51.8 38.2 55.8 38.4C52.1 39.5 48.9 41.7 45.6 44.5C40.4 48.9 34.6 52.1 27.6 51.9C26.1 51.8 26.1 49.8 27.5 49.8Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
    </svg>
  );
};
