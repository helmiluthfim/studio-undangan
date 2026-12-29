import type { OrnamentType } from '../types';

interface OrnamentSvgProps {
  ornament: OrnamentType;
  className?: string;
}

export function MiniCornerOrnament({ ornament, className }: OrnamentSvgProps) {
  switch (ornament) {
    case 'leaf':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 42C5 22 18 7 42 5" />
          <path d="M12 22c-3-4-2-9 2-11 4 2 5 7 2 11z" fill="currentColor" fillOpacity="0.2" />
          <path d="M22 13c-1-4 2-7 6-7 1 4-2 7-6 7z" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case 'classic':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M4 40V4h36" />
          <path d="M9 32V9h23" />
          <rect x="4" y="4" width="6" height="6" fill="currentColor" fillOpacity="0.25" />
        </svg>
      );
    case 'geometric':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <path d="M4 38V10L10 4h28" />
          <path d="M10 10h6v6h-6z" fill="currentColor" fillOpacity="0.22" />
          <path d="M16 10a6 6 0 0 1 6 6h-6z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className={className} aria-hidden="true">
          <circle cx="14" cy="14" r="3.5" fill="currentColor" fillOpacity="0.25" />
          <path d="M14 6c2 2 2 4 0 5-2-1-2-3 0-5zM14 22c2-2 2-4 0-5-2 1-2 3 0 5zM6 14c2-2 4-2 5 0-1 2-3 2-5 0zM22 14c-2-2-4-2-5 0 1 2 3 2 5 0z" />
          <circle cx="29" cy="9" r="2" fill="currentColor" fillOpacity="0.35" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 18c0-5 4-9 9-9 1.5 0 3 .4 4.2 1.1C19.6 7.1 22.8 5 26.5 5 31.2 5 35 8.6 35.4 13.2" />
          <path d="M14 22l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );
    case 'minimal':
      return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" className={className} aria-hidden="true">
          <path d="M5 24V5h19" />
          <circle cx="5" cy="5" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'none':
      return null;
  }
}

export function MiniDividerOrnament({ ornament, className }: OrnamentSvgProps) {
  switch (ornament) {
    case 'leaf':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M10 12h42M88 12h42" />
          <path d="M70 4c-5 4-6 10 0 16 6-6 5-12 0-16z" fill="currentColor" fillOpacity="0.22" />
        </svg>
      );
    case 'classic':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
          <path d="M10 12h42M88 12h42" />
          <path d="M70 3l9 9-9 9-9-9z" fill="currentColor" fillOpacity="0.2" />
          <circle cx="70" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    case 'geometric':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
          <path d="M8 12h40M92 12h40" />
          <ellipse cx="64" cy="12" rx="6" ry="3.5" fill="currentColor" fillOpacity="0.18" />
          <ellipse cx="76" cy="12" rx="6" ry="3.5" fill="currentColor" fillOpacity="0.18" />
          <ellipse cx="70" cy="7" rx="3.5" ry="5" fill="currentColor" fillOpacity="0.18" />
          <ellipse cx="70" cy="17" rx="3.5" ry="5" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
          <path d="M12 12q14-6 28 0t20 0M80 12q12 6 20 0t28 0" />
          <circle cx="70" cy="12" r="3.2" fill="currentColor" fillOpacity="0.3" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={className} aria-hidden="true">
          <path d="M12 13h40M88 13h40" strokeDasharray="2 5" />
          <path d="M56 15a5 5 0 0 1 5-5c1 0 2 .3 2.8.8a6.5 6.5 0 0 1 12.4 0c.8-.5 1.8-.8 2.8-.8a5 5 0 0 1 5 5z" fill="currentColor" fillOpacity="0.18" />
        </svg>
      );
    case 'minimal':
      return (
        <svg viewBox="0 0 140 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M22 12h40M78 12h40" />
          <rect x="67" y="9" width="6" height="6" fill="currentColor" />
        </svg>
      );
    case 'none':
      return null;
  }
}
