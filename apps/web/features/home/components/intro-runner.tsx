const SKIN = '#e9b28c';
const CORAL = '#e8552d';
const PAPER = '#f3f1ec';
const SHORTS = '#7b766b';
const INK = '#1b1a18';

/** Pierna articulada: cadera y rodilla giran desde `globals.css`. */
function Leg({ side }: { side: 'near' | 'far' }) {
  return (
    <g transform="translate(100 138)">
      <g className={`ir-hip-${side}`}>
        <path d="M0 0V46" stroke={SKIN} strokeWidth="17" />
        <path d="M0 0V24" stroke={SHORTS} strokeWidth="21" />
        <g transform="translate(0 46)">
          <g className={`ir-knee-${side}`}>
            <path d="M0 0V42" stroke={SKIN} strokeWidth="13" />
            <path d="M0 34V42" stroke={PAPER} strokeWidth="13" />
            <path d="M-9 39C2 37 7 44 19 45c6 1 6 9-1 9H-7c-4 0-5-12-2-15Z" fill={PAPER} />
            <path d="M-7 54H19" stroke={CORAL} strokeWidth="4" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Arm({ side }: { side: 'near' | 'far' }) {
  return (
    <g transform="translate(118 84)">
      <g className={`ir-shoulder-${side}`}>
        <path d="M0 0V36" stroke={SKIN} strokeWidth="13" />
        <g transform="translate(0 36)">
          <g className={`ir-elbow-${side}`}>
            <path d="M0 0V30" stroke={SKIN} strokeWidth="11" />
            <circle cy="34" r="7.5" fill={SKIN} />
          </g>
        </g>
      </g>
    </g>
  );
}

/**
 * Corredor de la intro: llega, tiende el dorsal y sigue corriendo sin él.
 * Dibujo propio en SVG; todo el movimiento es CSS.
 */
export function IntroRunner() {
  return (
    <svg className="intro-runner" viewBox="0 0 240 250" aria-hidden="true" focusable="false">
      <ellipse cx="108" cy="240" rx="62" ry="6" fill="#000" opacity="0.45" />
      <g className="ir-speed" stroke={PAPER} strokeWidth="4" strokeLinecap="round" opacity="0">
        <path d="M6 76H46M-14 108H34M10 142H40" />
      </g>
      <g className="ir-body" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* El lado lejano va más apagado para dar profundidad. */}
        <g className="ir-far">
          <Arm side="far" />
          <Leg side="far" />
        </g>
        <path d="M124 74 130 62" stroke={SKIN} strokeWidth="12" />
        <path d="M108 76c12-10 28-4 27 10l-20 56c-6 10-26 7-25-6Z" fill={CORAL} />
        <path d="M91 134c8 7 18 8 26 3l-3 12c-7 6-18 5-24-2Z" fill={SHORTS} />
        <circle cx="134" cy="48" r="18" fill={SKIN} />
        <path d="M116 46c0-24 36-26 37-3 0 2-11 1-22 1l-6 10c-5-1-9-4-9-8Z" fill={INK} />
        <path d="M117 42c2-22 33-24 36-3l13 3c4 1 3 5-1 5l-48-1Z" fill={CORAL} />
        <circle cx="143" cy="52" r="2.2" fill={INK} />
        <Leg side="near" />
        {/* El dorsal que entrega, por detrás de la mano que lo sujeta. */}
        <g className="ir-held">
          <rect x="162" y="78" width="50" height="40" rx="4" fill={PAPER} />
          <path d="M162 82c0-2 2-4 4-4h42c2 0 4 2 4 4v8h-50Z" fill={CORAL} />
          <text x="187" y="110" textAnchor="middle" fontSize="17" fontWeight="900" fill={INK}>
            42K
          </text>
        </g>
        <Arm side="near" />
      </g>
    </svg>
  );
}
