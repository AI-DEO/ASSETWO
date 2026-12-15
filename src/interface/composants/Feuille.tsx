/** Motif décoratif « feuille », inspiré de la feuille verte du logo (jamais le logo lui-même). */
export function Feuille({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 620 620" aria-hidden="true" focusable="false">
      <path d="M40 580 C 60 260, 300 60, 600 40 C 590 340, 380 560, 40 580 Z" fill="currentColor" />
      <path
        d="M40 580 C 220 400, 400 220, 600 40"
        fill="none"
        stroke="var(--mv-bleu)"
        strokeWidth="10"
      />
    </svg>
  );
}
