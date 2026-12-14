/**
 * Corredor de la intro: llega con el dorsal en la mano, lo entrega y sigue corriendo.
 * Dibujo propio; las piernas y los brazos se mueven desde `globals.css`.
 */
export function IntroRunner() {
  return (
    <svg className="intro-runner" viewBox="0 0 200 220" aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="15">
        {/* El lado lejano va más apagado para dar profundidad. */}
        <g className="intro-arm-back" stroke="#8d897f">
          <path d="M106 76 L76 92 L62 70" />
        </g>
        <g className="intro-leg-back" stroke="#8d897f">
          <path d="M94 126 L70 160 L36 172" />
        </g>
        <path d="M108 74 L95 122" stroke="#e8552d" strokeWidth="34" />
        <path d="M95 122 L93 130" stroke="#3a3833" strokeWidth="30" />
        <g className="intro-leg-front" stroke="#f3f1ec">
          <path d="M94 128 L122 160 L112 204" />
        </g>
        <path d="M110 76 L136 98 L170 80" stroke="#f3f1ec" />
      </g>
      <circle cx="120" cy="36" r="19" fill="#f3f1ec" />
      <path d="M103 29 Q120 8 138 28" fill="none" stroke="#e8552d" strokeWidth="7" />
      {/* El dorsal que entrega. */}
      <g className="intro-held">
        <rect x="158" y="56" width="42" height="34" rx="4" fill="#f3f1ec" />
        <rect x="158" y="56" width="42" height="10" rx="3" fill="#e8552d" />
        <text x="179" y="83" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1b1a18">
          42K
        </text>
      </g>
    </svg>
  );
}
