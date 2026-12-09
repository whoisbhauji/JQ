import React from 'react';

interface RashiSymbolSvgProps {
  symbolKey?: string;
  className?: string;
}

/**
 * Crisp antique-gold engraved linework astronomical symbols for all 12 Vedic Rashis.
 */
export const RashiSymbolSvg: React.FC<RashiSymbolSvgProps> = ({
  symbolKey = 'mesha',
  className = 'w-8 h-8',
}) => {
  const key = symbolKey.toLowerCase();

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {key === 'mesha' && (
        <path
          d="M20 33V16C20 11 16 7 11.5 7C8 7 6 9.5 6 12.5C6 15 8 16.5 10 16.5M20 16C20 11 24 7 28.5 7C32 7 34 9.5 34 12.5C34 15 32 16.5 30 16.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'vrishabha' && (
        <>
          <circle cx="20" cy="24" r="8.5" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M10 8.5C11.5 13 15.2 15.5 20 15.5C24.8 15.5 28.5 13 30 8.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      )}
      {key === 'mithuna' && (
        <path
          d="M9 9.5C13 11.5 27 11.5 31 9.5M9 30.5C13 28.5 27 28.5 31 30.5M15.5 11V29M24.5 11V29"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
      {key === 'karka' && (
        <>
          <circle cx="13" cy="14" r="4" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M15 10.5C21 8.5 28.5 11.5 31 17.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="27" cy="26" r="4" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M25 29.5C19 31.5 11.5 28.5 9 22.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      )}
      {key === 'simha' && (
        <>
          <circle cx="12.5" cy="24.5" r="4.5" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M16 21.5C16.5 13 21.5 8 26.5 9.5C30.5 10.7 31 15.5 27.5 20.5C25 24 24 27.5 26 30C27.5 31.8 30.5 31.5 32 29.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      )}
      {key === 'kanya' && (
        <path
          d="M8.5 11V26M8.5 14C10.5 10.5 14.5 10.5 15.5 14V26M15.5 14C17.5 10.5 21.5 10.5 22.5 14V26M22.5 15.5C25.5 12 29.5 13 30 16.5C30.5 20 26.5 25.5 21 30.5M23 23.5C26 26.5 29.5 29.5 32 31"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'tula' && (
        <path
          d="M7 29H33M7 23.5H13.5C13.5 19.5 16.4 16.5 20 16.5C23.6 16.5 26.5 19.5 26.5 23.5H33"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'vrishchika' && (
        <path
          d="M8 11V25.5M8 14C10 10.5 14 10.5 15 14V25.5M15 14C17 10.5 21 10.5 22 14V25C22 28.5 25 30 28 28L32 24M28.5 23.5L32.5 23.5L31.5 27.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'dhanu' && (
        <path
          d="M10 30L30 10M21 10H30V19M14 18L22 26"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'makara' && (
        <path
          d="M8.5 11.5L13.5 26.5L19 14.5C21 11 25 11.5 25.5 16V26.5C25.5 30 29 31.5 31.5 29.5C33.5 27.8 33.5 24.5 31 23C28.5 21.5 25 23 23 27.5L19.5 32.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'kumbha' && (
        <path
          d="M7 16.5L11.5 12.5L16 16.5L20 12.5L24.5 16.5L29 12.5L33 16.5M7 25.5L11.5 21.5L16 25.5L20 21.5L24.5 25.5L29 21.5L33 25.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {key === 'meena' && (
        <path
          d="M11 9.5C15.5 14 15.5 26 11 30.5M29 9.5C24.5 14 24.5 26 29 30.5M9 20H31"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
