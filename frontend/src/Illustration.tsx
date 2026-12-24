/** Hand-drawn local vector art for the language tutor. */
export function TutorArt() {
  return (
    <svg
      className="tutor-art"
      viewBox="0 0 600 480"
      role="img"
      aria-label="A friendly AI tutor with headphones, a laptop and multilingual greetings"
    >
      <defs>
        <linearGradient id="lilac" x2=".6" y2="1">
          <stop stopColor="#efeaff" />
          <stop offset="1" stopColor="#d8d2ff" />
        </linearGradient>
        <linearGradient id="purple" x2=".7" y2="1">
          <stop stopColor="#997aff" />
          <stop offset="1" stopColor="#5b37d9" />
        </linearGradient>
        <linearGradient id="shell" x2=".24" y2="1">
          <stop stopColor="white" />
          <stop offset=".62" stopColor="#f8f7ff" />
          <stop offset="1" stopColor="#c3baf8" />
        </linearGradient>
        <linearGradient id="face" x2=".4" y2="1">
          <stop stopColor="#433a77" />
          <stop offset="1" stopColor="#191937" />
        </linearGradient>
        <linearGradient id="screen" x2=".8" y2="1">
          <stop stopColor="#eaeaff" />
          <stop offset="1" stopColor="#aea2ef" />
        </linearGradient>
        <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#8469ed" opacity=".3" />
        </pattern>
        <filter id="bubble" x="-35%" y="-45%" width="180%" height="210%">
          <feDropShadow
            dx="0"
            dy="7"
            stdDeviation="7"
            floodColor="#5843a4"
            floodOpacity=".14"
          />
        </filter>
        <path id="glint" d="M0-16Q1 0 14 0Q1 1 0 16Q-1 1-14 0Q-1-1 0-16" />
      </defs>
      <path
        d="M64 344C9 205 176 44 311 52S547 143 541 291Q537 392 439 425H165Q87 412 64 344Z"
        fill="url(#lilac)"
      />
      <circle
        cx="293"
        cy="253"
        r="213"
        fill="none"
        stroke="#aa96fc"
        strokeDasharray="5 8"
      />
      <path d="M54 200h112v122H54zM392 212h154v140H392z" fill="url(#dots)" />
      <ellipse
        cx="298"
        cy="426"
        rx="265"
        ry="16"
        fill="#a89ae6"
        opacity=".22"
      />
      <g strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(447 252)">
          <path d="M55 135Q-21 8 33 49Q59 60 55 135" fill="#1abb99" />
          <path d="M55 125Q22-22 67 5Q94 24 55 125" fill="#47d4ae" />
          <path d="M55 124Q75 29 111 41Q146 67 55 124" fill="#21bf9e" />
          <path
            d="M54 129Q54 36 61 24M54 126Q44 85 27 63M58 120Q78 78 105 59"
            stroke="#12857f"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M16 112h83l-11 51q-2 11-14 11H41q-12 0-14-12Z"
            fill="url(#shell)"
            stroke="#9586ce"
            strokeWidth="2"
          />
          <rect
            x="11"
            y="101"
            width="93"
            height="19"
            rx="7"
            fill="white"
            stroke="#9586ce"
            strokeWidth="2"
          />
        </g>
        <path
          d="M231 302q-46 14-58 71l-2 42h252l-9-57q-10-55-66-61Z"
          fill="url(#shell)"
          stroke="#9187cf"
          strokeWidth="3"
        />
        <g transform="rotate(6 293 216)">
          <path d="M286 139V97" stroke="#5e50b0" strokeWidth="8" />
          <circle
            cx="286"
            cy="88"
            r="16"
            fill="url(#purple)"
            stroke="#5036b3"
            strokeWidth="2"
          />
          <circle cx="281" cy="83" r="5" fill="white" opacity=".7" />
          <path
            d="M166 229C150 64 422 63 416 225"
            fill="none"
            stroke="#4a329e"
            strokeWidth="18"
          />
          <path
            d="M166 211C164 70 410 67 416 210"
            fill="none"
            stroke="#9982ff"
            strokeWidth="10"
          />
          <rect
            x="165"
            y="119"
            width="250"
            height="193"
            rx="92"
            fill="url(#shell)"
            stroke="#8d7aca"
            strokeWidth="3"
          />
          <rect
            x="186"
            y="158"
            width="205"
            height="129"
            rx="61"
            fill="url(#face)"
            stroke="#c8c5f5"
            strokeWidth="5"
          />
          <path
            d="M208 208q7-31 44-34"
            stroke="white"
            opacity=".18"
            strokeWidth="7"
            fill="none"
          />
          <g fill="#79f8ee">
            <rect x="235" y="203" width="17" height="35" rx="9" />
            <rect x="321" y="203" width="17" height="35" rx="9" />
          </g>
          <path
            d="M271 240q15 19 31 0"
            fill="none"
            stroke="#96f8f6"
            strokeWidth="6"
          />
          <g fill="#ef91c7">
            <ellipse cx="224" cy="244" rx="11" ry="5" />
            <ellipse cx="349" cy="244" rx="11" ry="5" />
          </g>
          {[145, 395].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="190"
                width="42"
                height="82"
                rx="21"
                fill="url(#purple)"
                stroke="#5631b2"
                strokeWidth="3"
              />
              <rect
                x={x + 7}
                y="201"
                width="11"
                height="51"
                rx="6"
                fill="#c4b4ff"
                opacity=".7"
              />
            </g>
          ))}
          <path
            d="M416 266q-1 40-66 31"
            stroke="#5847a0"
            strokeWidth="6"
            fill="none"
          />
          <rect x="320" y="287" width="40" height="18" rx="9" fill="#493489" />
        </g>
        <g transform="rotate(-6 422 305)">
          <path
            d="M393 337q21-27 24-55q3-16 16-11q8 4 4 28l13-27q6-12 17-5q5 5 0 16l-12 30q17-12 22-1q4 10-9 23q-28 39-57 30"
            fill="url(#shell)"
            stroke="#8b79cf"
            strokeWidth="3"
          />
          <path
            d="M451 317q-20-12-21 5"
            stroke="#aa9de2"
            fill="none"
            strokeWidth="3"
          />
        </g>
        <g fill="none" stroke="#7654df" strokeWidth="4">
          <path d="M443 258l-6-12M458 253l3-13M474 256l9-9" />
        </g>
        <path
          d="M135 321q-2-16 13-16h213q13 0 16 15l17 96H156Z"
          fill="url(#screen)"
          stroke="#8274c4"
          strokeWidth="3"
        />
        <path
          d="M145 315h214q8 0 9 6"
          fill="none"
          stroke="white"
          strokeWidth="3"
          opacity=".7"
        />
        <rect x="146" y="410" width="299" height="16" rx="8" fill="#8374bd" />
        <rect
          x="146"
          y="409"
          width="298"
          height="11"
          rx="6"
          fill="#f5f4ff"
          stroke="#9186c7"
          strokeWidth="2"
        />
        <g stroke="#6948de" strokeWidth="6">
          {[10, 23, 39, 22, 11].map((h, i) => (
            <path
              key={i}
              d={'M' + (244 + i * 10) + ' ' + (363 - h / 2) + 'v' + h}
            />
          ))}
        </g>
        <g strokeWidth="2.5">
          <path
            d="M50 396h106v30H50q-17-15 0-30Z"
            fill="#ffbf53"
            stroke="#db8a33"
          />
          <path d="M157 403H53q-9 8 0 16h105" fill="#fff6e8" stroke="#db8a33" />
          <path d="M38 367h98q22 12 4 29H38Z" fill="#7956e8" stroke="#5438ae" />
          <path d="M36 373h96q12 9 0 17H36" fill="white" stroke="#5438ae" />
          <path d="M65 381h13v25l-7-5-6 5Z" fill="#ff878c" stroke="#d55a74" />
        </g>
        <g
          filter="url(#bubble)"
          fontWeight="800"
          fontSize="22"
          textAnchor="middle"
        >
          <g transform="translate(39 92) rotate(-8)">
            <path
              d="M22 0h79q22 0 22 22v17q0 18-19 21l-3 17-21-17H22Q0 60 0 38V22Q0 0 22 0"
              fill="#fcfcff"
            />
            <text x="62" y="39" fill="#6140d8">
              Hello!
            </text>
          </g>
          <g transform="translate(406 64) rotate(7)">
            <path
              d="M22 0h96q22 0 22 22v20q0 21-22 21H52L30 80l1-17h-9Q0 63 0 42V22Q0 0 22 0"
              fill="url(#purple)"
            />
            <text x="70" y="41" fill="white">
              নমস্কার!
            </text>
          </g>
          <g transform="translate(14 248) rotate(-5)">
            <path
              d="M22 0h78q22 0 22 22v17q0 21-22 21H22Q0 60 0 38V22Q0 0 22 0"
              fill="#adf1dc"
            />
            <path d="m99 41 10 32-38-23Z" fill="#adf1dc" />
            <text x="61" y="39" fill="#086c5d">
              नमस्ते!
            </text>
          </g>
        </g>
        <g fill="#ffb337">
          <use href="#glint" x="202" y="55" />
          <use href="#glint" x="499" y="202" />
          <use href="#glint" x="106" y="328" />
        </g>
        <g fill="#8263ef">
          <use href="#glint" transform="translate(89 193) scale(.66)" />
          <use href="#glint" transform="translate(386 50) scale(.7)" />
          <circle cx="560" cy="172" r="4" />
        </g>
      </g>
    </svg>
  )
}
