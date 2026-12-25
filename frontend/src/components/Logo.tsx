// EchoNote cube mark (from Daniella's logo), drawn as SVG so it stays sharp at any size.
export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="700 310 532 744" width={size * 0.72} height={size} aria-hidden="true" focusable="false">
      <polygon points="724,469 966,329 1208,469 1208,614 966,474 724,614" fill="#f3a0ff" />
      <polygon points="724,614 966,474 1208,614 966,754" fill="#8c54ff" />
      <polygon points="724,614 966,754 966,1034 724,894" fill="#ffdd5a" />
      <polygon points="966,754 1208,614 1208,894 966,1034" fill="#ff5751" />
    </svg>
  );
}
