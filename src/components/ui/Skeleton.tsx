'use client';

export function Skeleton({
  className = '',
  height = 20,
  width = '100%',
  radius = 12,
}: {
  className?: string;
  height?: number | string;
  width?: number | string;
  radius?: number | string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`tc-skeleton ${className}`}
      style={{ height, width, borderRadius: radius }}
    />
  );
}
