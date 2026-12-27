interface Plate502525SvgProps {
  className?: string;
}

export function Plate502525Svg({ className = 'w-full max-w-[280px]' }: Plate502525SvgProps) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Diagrama do prato 50-25-25: metade vegetais, um quarto proteína e um quarto hidratos de carbono"
    >
      {/* Outer rim */}
      <circle cx="130" cy="130" r="122" fill="#FFFFFF" stroke="#E5E0E0" strokeWidth="2" />
      <circle cx="130" cy="130" r="106" fill="#F9F7F7" stroke="#E5E0E0" strokeWidth="1" />

      {/* 50% Left half - Vegetais */}
      <path
        d="M 130 26 A 104 104 0 0 0 130 234 Z"
        fill="#1B1B1B"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* 25% Top right - Proteína */}
      <path
        d="M 130 26 A 104 104 0 0 1 234 130 L 130 130 Z"
        fill="#C8102E"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* 25% Bottom right - Hidratos */}
      <path
        d="M 234 130 A 104 104 0 0 1 130 234 L 130 130 Z"
        fill="#E9E4E4"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* Labels */}
      <text x="80" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="700" fontFamily="Barlow Condensed, sans-serif">
        50%
      </text>
      <text x="80" y="142" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="500" opacity="0.9">
        Vegetais
      </text>
      <text x="80" y="157" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" opacity="0.72">
        kizaka, couve, quiabo
      </text>

      <text x="174" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="24" fontWeight="700" fontFamily="Barlow Condensed, sans-serif">
        25%
      </text>
      <text x="174" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="500" opacity="0.95">
        Proteína
      </text>

      <text x="174" y="172" textAnchor="middle" fill="#111111" fontSize="24" fontWeight="700" fontFamily="Barlow Condensed, sans-serif">
        25%
      </text>
      <text x="174" y="190" textAnchor="middle" fill="#111111" fontSize="11" fontWeight="500">
        Hidratos
      </text>
    </svg>
  );
}
