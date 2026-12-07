export type Character2DId = 'kiki' | 'daniel' | 'randy' | 'ana' | 'player';
export type CharacterEmotion = 'happy' | 'explaining' | 'thinking' | 'encouraging';

interface Character2DProps {
  character: Character2DId;
  emotion?: CharacterEmotion;
  isSpeaking?: boolean;
  facing?: 'left' | 'right';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-20 h-24',
  md: 'w-28 h-36 sm:w-32 sm:h-40',
  lg: 'w-36 h-44 sm:w-40 sm:h-48',
};

export function Character2D({
  character,
  emotion = 'happy',
  isSpeaking = false,
  facing = 'right',
  size = 'md',
  className = '',
}: Character2DProps) {
  const flipTransform = facing === 'left' ? 'scale(-1, 1)' : undefined;

  return (
    <div
      className={`relative inline-flex items-end justify-center select-none ${SIZE_CLASSES[size]} ${
        isSpeaking ? 'scale-[1.03]' : ''
      } transition-transform duration-200 ${className}`}
    >
      <svg
        viewBox="0 0 160 200"
        className="w-full h-full overflow-visible drop-shadow-sm char2d-idle"
        style={{ transform: flipTransform }}
        aria-label={`Karakter 2D ${character}`}
      >
        {/* Ground shadow */}
        <ellipse cx="80" cy="192" rx="46" ry="7" fill="#cbd5e1" opacity="0.6" />

        {character === 'kiki' ? (
          <g>
            {/* Back hair */}
            <path
              d="M36 68 C30 98, 32 132, 44 142 L116 142 C128 132, 130 98, 124 68 Z"
              fill="#4a2c2a"
            />
            {/* School Uniform Torso (White Shirt + Royal Blue Collar & Ribbon) */}
            <path
              d="M44 134 C44 122, 58 116, 80 116 C102 116, 116 122, 116 134 L124 188 L36 188 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Navy/Blue Skirt/Vest accent */}
            <path d="M40 168 L120 168 L124 188 L36 188 Z" fill="#1d4ed8" />
            {/* Collar */}
            <polygon points="62,118 80,138 98,118 88,114 72,114" fill="#2563eb" />
            {/* Ribbon */}
            <polygon points="80,136 68,144 68,130" fill="#ef4444" />
            <polygon points="80,136 92,144 92,130" fill="#ef4444" />
            <circle cx="80" cy="137" r="4" fill="#dc2626" />
            {/* Left Arm + Notebook */}
            <path
              d="M44 132 C30 144, 34 166, 52 168"
              fill="none"
              stroke="#fde0c5"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <rect
              x="44"
              y="144"
              width="28"
              height="34"
              rx="4"
              fill="#2563eb"
              stroke="#1e40af"
              strokeWidth="2"
              transform="rotate(-8 58 161)"
            />
            <rect
              x="49"
              y="150"
              width="18"
              height="4"
              rx="2"
              fill="#dbeafe"
              transform="rotate(-8 58 161)"
            />
            {/* Right Arm (Raised slightly when explaining/speaking) */}
            <path
              d={
                isSpeaking || emotion === 'explaining'
                  ? 'M116 132 C134 138, 138 118, 128 106'
                  : 'M116 132 C130 146, 126 168, 112 172'
              }
              fill="none"
              stroke="#fde0c5"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Neck */}
            <rect x="71" y="102" width="18" height="20" rx="6" fill="#f7cfa8" />
            {/* Face */}
            <ellipse cx="80" cy="74" rx="34" ry="35" fill="#fde0c5" />
            {/* Rosy Cheeks */}
            <ellipse cx="56" cy="84" rx="6" ry="3.5" fill="#fda4af" opacity="0.55" />
            <ellipse cx="104" cy="84" rx="6" ry="3.5" fill="#fda4af" opacity="0.55" />
            {/* Eyes */}
            <g className="char2d-eye">
              <ellipse cx="64" cy="74" rx="5.5" ry="7" fill="#1e293b" />
              <circle cx="62.5" cy="71.5" r="2" fill="#ffffff" />
              <ellipse cx="96" cy="74" rx="5.5" ry="7" fill="#1e293b" />
              <circle cx="94.5" cy="71.5" r="2" fill="#ffffff" />
            </g>
            {/* Eyebrows */}
            <path
              d={
                emotion === 'thinking'
                  ? 'M56 61 Q64 58 72 62'
                  : 'M56 62 Q64 57 72 61'
              }
              fill="none"
              stroke="#4a2c2a"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d={
                emotion === 'thinking'
                  ? 'M88 60 Q96 55 104 59'
                  : 'M88 61 Q96 57 104 62'
              }
              fill="none"
              stroke="#4a2c2a"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Mouth (Lip-sync animated when speaking) */}
            {isSpeaking ? (
              <ellipse
                cx="80"
                cy="92"
                rx="7"
                ry="5"
                fill="#be123c"
                className="char2d-mouth-speaking"
              />
            ) : emotion === 'thinking' ? (
              <path
                d="M74 92 Q80 90 86 92"
                fill="none"
                stroke="#9f1239"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M70 89 Q80 99 90 89"
                fill="none"
                stroke="#9f1239"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            {/* Front Bangs & Blue Hair Clip */}
            <path
              d="M42 66 C44 34, 64 24, 82 26 C104 26, 118 40, 118 66 C108 50, 96 48, 86 58 C78 46, 60 48, 42 66 Z"
              fill="#5c3633"
            />
            <rect
              x="100"
              y="46"
              width="14"
              height="6"
              rx="3"
              fill="#3b82f6"
              transform="rotate(22 107 49)"
            />
          </g>
        ) : character === 'daniel' ? (
          <g>
            {/* Torso (Royal Blue School Blazer + White Shirt + Tie) */}
            <path
              d="M42 134 C42 120, 58 115, 80 115 C102 115, 118 120, 118 134 L126 188 L34 188 Z"
              fill="#1e3a8a"
            />
            {/* White Shirt V */}
            <polygon points="64,116 80,152 96,116" fill="#ffffff" />
            {/* Blue Tie */}
            <polygon points="77,120 83,120 85,146 80,154 75,146" fill="#3b82f6" />
            {/* Left Arm */}
            <path
              d="M42 132 C28 146, 32 168, 48 172"
              fill="none"
              stroke="#1e3a8a"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Right Arm holding School Tablet */}
            <path
              d={
                isSpeaking || emotion === 'explaining'
                  ? 'M118 132 C136 138, 138 116, 128 104'
                  : 'M118 132 C132 146, 124 166, 108 166'
              }
              fill="none"
              stroke="#1e3a8a"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <rect
              x="88"
              y="148"
              width="32"
              height="24"
              rx="4"
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth="2"
            />
            <rect x="92" y="152" width="24" height="16" rx="2" fill="#38bdf8" opacity="0.85" />
            {/* Neck */}
            <rect x="71" y="102" width="18" height="18" rx="6" fill="#f3c59f" />
            {/* Face */}
            <ellipse cx="80" cy="74" rx="33" ry="34" fill="#fde0c5" />
            {/* Ears */}
            <circle cx="46" cy="76" r="6" fill="#f7cfa8" />
            <circle cx="114" cy="76" r="6" fill="#f7cfa8" />
            {/* Eyes + Glasses */}
            <g className="char2d-eye">
              <ellipse cx="64" cy="74" rx="5" ry="6" fill="#0f172a" />
              <circle cx="62.5" cy="72" r="1.8" fill="#ffffff" />
              <ellipse cx="96" cy="74" rx="5" ry="6" fill="#0f172a" />
              <circle cx="94.5" cy="72" r="1.8" fill="#ffffff" />
            </g>
            {/* Glasses Frame */}
            <rect
              x="52"
              y="65"
              width="23"
              height="17"
              rx="5"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.5"
            />
            <rect
              x="85"
              y="65"
              width="23"
              height="17"
              rx="5"
              fill="none"
              stroke="#1e293b"
              strokeWidth="2.5"
            />
            <line x1="75" y1="73" x2="85" y2="73" stroke="#1e293b" strokeWidth="2.5" />
            {/* Eyebrows */}
            <path
              d="M55 60 Q64 57 73 60"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M87 60 Q96 57 105 60"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* Mouth */}
            {isSpeaking ? (
              <ellipse
                cx="80"
                cy="92"
                rx="6.5"
                ry="4.5"
                fill="#9f1239"
                className="char2d-mouth-speaking"
              />
            ) : (
              <path
                d="M71 91 Q80 96 89 91"
                fill="none"
                stroke="#9f1239"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
            {/* Neat Short Hair */}
            <path
              d="M44 66 C42 36, 62 24, 82 24 C104 24, 120 38, 116 66 C108 50, 92 44, 78 48 C68 42, 52 50, 44 66 Z"
              fill="#1e293b"
            />
          </g>
        ) : character === 'randy' ? (
          /* Randy: Pemandu Praktik Bengkel & Industri SMK (Wearpack Biru) */
          <g>
            {/* Torso (Wearpack Praktik SMK Biru Royal + Strip Reflektif Kuning) */}
            <path
              d="M40 134 C40 120, 56 114, 80 114 C104 114, 120 120, 120 134 L126 188 L34 188 Z"
              fill="#1e40af"
            />
            {/* Reflective Safety Stripes */}
            <rect x="44" y="148" width="72" height="5" rx="2" fill="#facc15" />
            <rect x="66" y="122" width="28" height="24" rx="3" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
            {/* Collar */}
            <polygon points="62,115 80,130 98,115 90,111 70,111" fill="#ffffff" />
            {/* Left Arm + Kunci Inggris / Tool */}
            <path
              d="M42 132 C26 146, 30 168, 48 172"
              fill="none"
              stroke="#1e40af"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <rect x="40" y="156" width="12" height="26" rx="3" fill="#94a3b8" transform="rotate(-14 46 169)" />
            <circle cx="43" cy="156" r="6" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
            {/* Right Arm (Raised gesturing when speaking/explaining) */}
            <path
              d={
                isSpeaking || emotion === 'explaining'
                  ? 'M118 132 C136 136, 138 114, 126 102'
                  : 'M118 132 C132 146, 126 168, 110 170'
              }
              fill="none"
              stroke="#1e40af"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Hand */}
            <circle
              cx={isSpeaking || emotion === 'explaining' ? 126 : 110}
              cy={isSpeaking || emotion === 'explaining' ? 102 : 170}
              r="7"
              fill="#f3c59f"
            />
            {/* Neck */}
            <rect x="71" y="102" width="18" height="18" rx="6" fill="#eeb98e" />
            {/* Face */}
            <ellipse cx="80" cy="74" rx="33" ry="34" fill="#f7cfa8" />
            {/* Ears */}
            <circle cx="46" cy="76" r="6" fill="#eeb98e" />
            <circle cx="114" cy="76" r="6" fill="#eeb98e" />
            {/* Eyes */}
            <g className="char2d-eye">
              <ellipse cx="64" cy="74" rx="5.2" ry="6.4" fill="#0f172a" />
              <circle cx="62.5" cy="72" r="1.8" fill="#ffffff" />
              <ellipse cx="96" cy="74" rx="5.2" ry="6.4" fill="#0f172a" />
              <circle cx="94.5" cy="72" r="1.8" fill="#ffffff" />
            </g>
            {/* Expressive Eyebrows */}
            <path
              d={emotion === 'thinking' ? 'M55 61 Q64 57 73 61' : 'M55 60 Q64 56 73 60'}
              fill="none"
              stroke="#1e293b"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d={emotion === 'thinking' ? 'M87 58 Q96 54 105 58' : 'M87 60 Q96 56 105 60'}
              fill="none"
              stroke="#1e293b"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Mouth */}
            {isSpeaking ? (
              <ellipse
                cx="80"
                cy="92"
                rx="7"
                ry="4.8"
                fill="#9f1239"
                className="char2d-mouth-speaking"
              />
            ) : (
              <path
                d="M70 90 Q80 98 90 90"
                fill="none"
                stroke="#9f1239"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            {/* Hair + Safety Goggles perched on forehead */}
            <path
              d="M44 64 C42 34, 62 22, 82 22 C104 22, 120 36, 116 64 C106 48, 90 42, 76 48 C64 40, 50 50, 44 64 Z"
              fill="#0f172a"
            />
            <rect x="52" y="38" width="24" height="11" rx="4" fill="#38bdf8" opacity="0.85" stroke="#0284c7" strokeWidth="2" />
            <rect x="84" y="38" width="24" height="11" rx="4" fill="#38bdf8" opacity="0.85" stroke="#0284c7" strokeWidth="2" />
            <line x1="76" y1="43" x2="84" y2="43" stroke="#0284c7" strokeWidth="2.5" />
          </g>
        ) : character === 'ana' ? (
          /* Ana: Pemandu Lab & Kualitas Kejuruan SMK (Jas Lab Putih + Aksen Toska/Biru) */
          <g>
            {/* Back Hair */}
            <path
              d="M36 66 C30 98, 34 134, 46 144 L114 144 C126 134, 130 98, 124 66 Z"
              fill="#292524"
            />
            {/* Torso (Jas Lab/Praktik Putih + Inner Biru Toska) */}
            <path
              d="M42 134 C42 120, 58 114, 80 114 C102 114, 118 120, 118 134 L126 188 L34 188 Z"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            {/* Inner Collar */}
            <polygon points="65,116 80,148 95,116" fill="#0d9488" />
            {/* ID Badge Lanyard */}
            <rect x="92" y="144" width="16" height="20" rx="3" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.8" />
            <line x1="95" y1="150" x2="105" y2="150" stroke="#2563eb" strokeWidth="2" />
            {/* Left Arm + Clipboard Praktik */}
            <path
              d="M44 132 C30 144, 34 166, 52 168"
              fill="none"
              stroke="#f8fafc"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <rect
              x="42"
              y="144"
              width="28"
              height="36"
              rx="4"
              fill="#0f766e"
              stroke="#115e59"
              strokeWidth="2"
              transform="rotate(-8 56 162)"
            />
            <rect
              x="47"
              y="150"
              width="18"
              height="22"
              rx="2"
              fill="#ffffff"
              transform="rotate(-8 56 162)"
            />
            {/* Right Arm */}
            <path
              d={
                isSpeaking || emotion === 'explaining'
                  ? 'M116 132 C134 138, 138 116, 126 104'
                  : 'M116 132 C130 146, 126 168, 112 172'
              }
              fill="none"
              stroke="#f8fafc"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <circle
              cx={isSpeaking || emotion === 'explaining' ? 126 : 112}
              cy={isSpeaking || emotion === 'explaining' ? 104 : 172}
              r="6.5"
              fill="#fde0c5"
            />
            {/* Neck */}
            <rect x="71" y="102" width="18" height="20" rx="6" fill="#f7cfa8" />
            {/* Face */}
            <ellipse cx="80" cy="74" rx="33" ry="34" fill="#fde0c5" />
            {/* Rosy Cheeks */}
            <ellipse cx="56" cy="84" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.5" />
            <ellipse cx="104" cy="84" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.5" />
            {/* Eyes */}
            <g className="char2d-eye">
              <ellipse cx="64" cy="74" rx="5.4" ry="6.8" fill="#1e293b" />
              <circle cx="62.5" cy="71.5" r="2" fill="#ffffff" />
              <ellipse cx="96" cy="74" rx="5.4" ry="6.8" fill="#1e293b" />
              <circle cx="94.5" cy="71.5" r="2" fill="#ffffff" />
            </g>
            {/* Eyebrows */}
            <path
              d={emotion === 'thinking' ? 'M56 61 Q64 58 72 62' : 'M56 62 Q64 57 72 61'}
              fill="none"
              stroke="#292524"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d={emotion === 'thinking' ? 'M88 60 Q96 55 104 59' : 'M88 61 Q96 57 104 62'}
              fill="none"
              stroke="#292524"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* Mouth */}
            {isSpeaking ? (
              <ellipse
                cx="80"
                cy="92"
                rx="6.8"
                ry="4.8"
                fill="#be123c"
                className="char2d-mouth-speaking"
              />
            ) : emotion === 'thinking' ? (
              <path
                d="M74 92 Q80 90 86 92"
                fill="none"
                stroke="#9f1239"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M70 89 Q80 98 90 89"
                fill="none"
                stroke="#9f1239"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
            {/* Hair Bangs + Teal Headband */}
            <path
              d="M42 66 C44 34, 64 24, 82 25 C104 25, 118 40, 118 66 C108 50, 96 46, 84 56 C74 44, 58 48, 42 66 Z"
              fill="#3f3f46"
            />
            <path
              d="M48 44 Q80 28 112 44"
              fill="none"
              stroke="#0d9488"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        ) : (
          /* Player 2D Avatar */
          <g>
            <path
              d="M44 134 C44 122, 58 116, 80 116 C102 116, 116 122, 116 134 L124 188 L36 188 Z"
              fill="#2563eb"
            />
            <polygon points="66,118 80,144 94,118" fill="#ffffff" />
            <rect x="71" y="102" width="18" height="18" rx="6" fill="#f3c59f" />
            <ellipse cx="80" cy="74" rx="33" ry="34" fill="#fde0c5" />
            <g className="char2d-eye">
              <ellipse cx="64" cy="74" rx="5" ry="6.5" fill="#0f172a" />
              <circle cx="62.5" cy="72" r="1.8" fill="#ffffff" />
              <ellipse cx="96" cy="74" rx="5" ry="6.5" fill="#0f172a" />
              <circle cx="94.5" cy="72" r="1.8" fill="#ffffff" />
            </g>
            <path
              d="M71 90 Q80 97 89 90"
              fill="none"
              stroke="#9f1239"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M45 64 C44 35, 62 24, 80 24 C100 24, 117 36, 115 64 C102 48, 86 44, 72 52 C60 44, 52 52, 45 64 Z"
              fill="#334155"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
