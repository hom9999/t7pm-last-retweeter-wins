/**
 * SVG Crown icon component.
 */
export default function CrownIcon({ size = 16, color = '#f5a623' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M2 17L5 7L9 12L12 5L15 12L19 7L22 17H2Z" />
      <rect x="2" y="18" width="20" height="2" rx="1" fill={color} />
    </svg>
  );
}
