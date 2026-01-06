/**
 * Vault · Icon Library
 * All SVG icons used across the app.
 * Import from this file — never inline SVGs in pages.
 *
 * Usage: import { Icon } from '@/shared/ui/vault/icons';
 *        <Icon.Arena />
 */

import type { CSSProperties } from 'react';

const s: CSSProperties = { display: 'block', flexShrink: 0 };

const mk = (path: string, vb = '0 0 24 24', w = 22, extra?: string) => () => (
  <svg
    width={w} height={w}
    viewBox={vb}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={s}
    dangerouslySetInnerHTML={{ __html: path + (extra ?? '') }}
  />
);

// ─── Navigation / Module ────────────────────────────────────────────────────

export const ArenaIcon = mk(
  '<path d="M3 17L8 12L12 16L21 7"/><path d="M15 7H21V13"/>',
);

export const StudioIcon = mk(
  '<circle cx="12" cy="12" r="3"/><path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5"/>',
);

export const CareerIcon = mk(
  '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M8 7V4H16V7"/><path d="M3 13H21"/>',
);

export const MainframeIcon = mk(
  '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9H21M7 13H11M7 16H9"/>',
);

export const FactionsIcon = mk(
  '<path d="M4 5L12 3L20 5V13Q20 18 12 21Q4 18 4 13Z"/><path d="M9 12L11 14L15 10"/>',
);

export const MentorIcon = mk(
  '<circle cx="12" cy="8" r="3"/><path d="M5 21C5 16 8 14 12 14C16 14 19 16 19 21"/><path d="M3 6L5 8M21 6L19 8"/>',
);

export const ArchiveIcon = mk(
  '<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="4" y="9" width="16" height="11" rx="1"/><path d="M10 13H14"/>',
);

export const PathsIcon = mk(
  '<path d="M4 20L4 12L9 8L9 4L20 4L20 20"/><path d="M4 12L9 12M9 8L20 8M9 16L20 16"/>',
);

export const MatrixIcon = mk(
  '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><path d="M8 6H10M14 6H16M12 8V10M6 8V10M6 14V16M12 14V16M18 8V10M14 12H16M8 12H10"/>',
);

export const TavernIcon = mk(
  '<path d="M5 8H19L17 20H7L5 8Z"/><path d="M5 8L4 4H20L19 8"/><path d="M10 12V16M14 12V16"/>',
  '0 0 24 24', 16,
);

export const ReviewIcon = mk(
  '<path d="M9 8V16M12 5V19M15 9V15"/>',
  '0 0 24 24', 16,
);

export const TrainingIcon = mk(
  '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9L15 12L9 15V9Z" fill="currentColor" stroke="none"/>',
  '0 0 24 24', 16,
);

// ─── Domain / Semantic ───────────────────────────────────────────────────────

export const FlameIcon = mk(
  '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 17h2a2.5 2.5 0 0 0 2.5-2.5c0-1.5-.5-4-2.5-6C12.5 10 12 11 11 11c-1 0-1.5-1-1.5-1S8.5 13 8.5 14.5z"/><path d="M12 2C8.5 8 8 10 8 14a4 4 0 0 0 8 0c0-4-.5-6-4-12z"/>',
);

export const GearIcon = mk(
  '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/>',
  '0 0 24 24', 15,
);

export const MicIcon = mk(
  '<path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" fill="currentColor" stroke="none"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" fill="currentColor" stroke="none"/>',
);

export const StopIcon = mk(
  '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
);

export const ChevronRight = mk(
  '<path d="M9 18L15 12L9 6"/>',
);

export const ChevronLeft = mk(
  '<path d="M15 18L9 12L15 6"/>',
);

export const SkipIcon = mk(
  '<path d="M5 4L15 12L5 20V4Z"/><line x1="19" y1="4" x2="19" y2="20"/>',
);

export const CheckIcon = mk(
  '<polyline points="20 6 9 17 4 12"/>',
);

export const AlertIcon = mk(
  '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
);

export const BoltIcon = mk(
  '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" stroke="none"/>',
);

export const CrystalIcon = mk(
  '<polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="8.5" x2="22" y2="8.5"/>',
);

export const CoinIcon = mk(
  '<circle cx="12" cy="12" r="10"/><text x="12" y="16" textAnchor="middle" fontSize="12" fill="currentColor" stroke="none" fontFamily="serif">◈</text>',
);

export const ShieldIcon = mk(
  '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
);

export const StarIcon = mk(
  '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
);

export const BookIcon = mk(
  '<path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>',
);

export const CodeIcon = mk(
  '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
);

export const TargetIcon = mk(
  '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
);

export const TrendUpIcon = mk(
  '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
);

export const UserIcon = mk(
  '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>',
);

export const TicketIcon = mk(
  '<path d="M2 9a3 3 0 010-6h20a3 3 0 010 6"/><path d="M2 15a3 3 0 000 6h20a3 3 0 000-6"/><path d="M6 9v6M18 9v6"/>',
);

export const ClockIcon = mk(
  '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
);

export const DatabaseIcon = mk(
  '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
);

export const BrainIcon = mk(
  '<path d="M9.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 01-4.96-.44 2.5 2.5 0 01-2.96-3.08 3 3 0 01-.34-5.58 2.5 2.5 0 014.4-2.5"/><path d="M14.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 004.96-.44 2.5 2.5 0 002.96-3.08 3 3 0 00.34-5.58 2.5 2.5 0 00-4.4-2.5"/>',
);

// ─── Re-export as namespace ──────────────────────────────────────────────────

export const Icon = {
  Arena:       ArenaIcon,
  Studio:      StudioIcon,
  Career:      CareerIcon,
  Mainframe:   MainframeIcon,
  Factions:    FactionsIcon,
  Mentor:      MentorIcon,
  Archive:     ArchiveIcon,
  Paths:       PathsIcon,
  Matrix:      MatrixIcon,
  Tavern:      TavernIcon,
  Review:      ReviewIcon,
  Training:    TrainingIcon,
  Flame:       FlameIcon,
  Gear:        GearIcon,
  Mic:         MicIcon,
  Stop:        StopIcon,
  ChevronRight,
  ChevronLeft,
  Skip:        SkipIcon,
  Check:       CheckIcon,
  Alert:       AlertIcon,
  Bolt:        BoltIcon,
  Crystal:     CrystalIcon,
  Shield:      ShieldIcon,
  Star:        StarIcon,
  Book:        BookIcon,
  Code:        CodeIcon,
  Target:      TargetIcon,
  TrendUp:     TrendUpIcon,
  User:        UserIcon,
  Ticket:      TicketIcon,
  Clock:       ClockIcon,
  Database:    DatabaseIcon,
  Brain:       BrainIcon,
};
