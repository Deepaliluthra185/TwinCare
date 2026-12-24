'use client';

/**
 * Shared soft periwinkle ambient orbs backdrop.
 * Capped at 3 blurred orbs per view for smooth mobile performance.
 */
export function AmbientBackground() {
  return (
    <div className="tc-ambient" aria-hidden="true">
      <div className="tc-orb tc-orb-1" />
      <div className="tc-orb tc-orb-2" />
      <div className="tc-orb tc-orb-3" />
    </div>
  );
}
