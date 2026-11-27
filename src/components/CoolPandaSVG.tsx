import React from 'react';
import { PandaMood } from '../types/tracker';

interface CoolPandaSVGProps {
  mood: PandaMood;
  onTap: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export const CoolPandaSVG: React.FC<CoolPandaSVGProps> = ({ mood, onTap, size = 'lg' }) => {
  const isCelebrating = mood === 'celebrating';
  const isExcited = mood === 'excited';
  const isFocusing = mood === 'focusing';
  const isSleepy = mood === 'sleepy';
  const isWiggling = mood === 'wiggling';

  const motionClass = isCelebrating
    ? 'animate-panda-cheer'
    : isExcited
      ? 'animate-panda-excited'
      : isWiggling
        ? 'animate-panda-wiggle'
        : 'animate-panda-breathe';

  const dimensionClass =
    size === 'sm' ? 'w-28 h-28' : size === 'md' ? 'w-36 h-36' : 'w-48 h-48 sm:w-52 sm:h-52';

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Interact with cool panda mascot"
      className={`electron-no-drag group relative mx-auto flex items-center justify-center rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 active:scale-95 transition-transform duration-150 cursor-pointer ${dimensionClass}`}
    >
      {/* Soft pastel aura behind panda */}
      <div
        className={`absolute inset-4 rounded-full blur-2xl transition-opacity duration-300 ${
          isCelebrating
            ? 'bg-gradient-to-tr from-emerald-300/65 via-sky-300/65 to-amber-200/60 opacity-100'
            : isExcited
              ? 'bg-gradient-to-tr from-emerald-300/60 via-sky-300/55 to-teal-200/50 opacity-100'
              : 'bg-gradient-to-tr from-teal-200/45 to-sky-200/45 dark:from-teal-500/20 dark:to-sky-500/20 opacity-80 group-hover:opacity-100'
        }`}
      />

      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 w-full h-full drop-shadow-sm ${motionClass}`}
      >
        <defs>
          <linearGradient id="coolShadesLens" x1="78" y1="80" x2="156" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1E20" />
            <stop offset="50%" stopColor="#0D0D0F" />
            <stop offset="100%" stopColor="#1B1C1F" />
          </linearGradient>
          <clipPath id="wayfarerLeftClip">
            <path d="M77 88C77 85 80 83 84 83H108C112 83 115 86 114 91C113 102 106 109 94 109C83 109 77 101 77 88Z" />
          </clipPath>
          <clipPath id="wayfarerRightClip">
            <path d="M123 86C122 81 125 78 129 78H151C155 78 158 80 158 83C158 95 152 103 141 104C130 105 124 98 123 86Z" />
          </clipPath>
        </defs>

        {/* Hand-drawn Sparkles & Hearts Doodle Aura */}
        <g
          className={isCelebrating || isExcited ? 'opacity-100' : 'opacity-90'}
          style={{
            transform: isCelebrating ? 'scale(1.06)' : isExcited ? 'scale(1.04)' : 'scale(1)',
            transformOrigin: '120px 120px',
            transition: 'transform 220ms ease',
          }}
        >
          {isExcited && (
            <g>
              <path
                d="M54 54L57 46L60 54L68 57L60 60L57 68L54 60L46 57L54 54Z"
                fill="#34D399"
                stroke="#1F1815"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="188" cy="96" r="3.8" fill="#38BDF8" stroke="#1F1815" strokeWidth="1.8" />
            </g>
          )}
          {/* Top-left 8-ray starburst */}
          <g stroke="#9A784E" className="dark:stroke-amber-300/80" strokeWidth="2.1" strokeLinecap="round">
            <path d="M40 72V86" />
            <path d="M33 79H47" />
            <path d="M35.5 74.5L44.5 83.5" />
            <path d="M44.5 74.5L35.5 83.5" />
          </g>

          {/* Top-right 4-point golden sparkle */}
          <path
            d="M179 65C180.5 72 182.5 74 189 75.5C182.5 77 180.5 79 179 86C177.5 79 175.5 77 169 75.5C175.5 74 177.5 72 179 65Z"
            fill="#FBBF24"
            stroke="#231B16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Mid-right 5-point outline star */}
          <path
            d="M198 118L200.5 123.5L206.5 124L202 128L203.3 134L198 130.8L192.7 134L194 128L189.5 124L195.5 123.5Z"
            stroke="#9A784E"
            className="dark:stroke-sky-300/80"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Bottom-left tiny heart */}
          <path
            d="M46 155C46 151.5 41.5 150.5 40 154C38.5 150.5 34 151.5 34 155C34 159.5 40 163 40 163C40 163 46 159.5 46 155Z"
            stroke="#9A784E"
            className="dark:stroke-rose-300/80"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Bottom-right tiny heart */}
          <path
            d="M195 167C195 164 191.2 163.2 190 166C188.8 163.2 185 164 185 167C185 170.5 190 173.5 190 173.5C190 173.5 195 170.5 195 167Z"
            stroke="#9A784E"
            className="dark:stroke-emerald-300/80"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Tiny ink dust specks */}
          <circle cx="52" cy="112" r="1.6" fill="#8C7355" className="dark:fill-slate-400" />
          <circle cx="192" cy="54" r="1.6" fill="#8C7355" className="dark:fill-slate-400" />
          <circle cx="170" cy="144" r="1.4" fill="#8C7355" className="dark:fill-slate-400" />
        </g>

        {/* Sleepy Zzz */}
        {isSleepy && (
          <g className="animate-float-zzz">
            <text
              x="166"
              y="56"
              fill="#7DD3FC"
              fontSize="15"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              z
            </text>
            <text
              x="180"
              y="40"
              fill="#6EE7B7"
              fontSize="19"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Z
            </text>
          </g>
        )}

        {/* Ground Shadow Line */}
        <path
          d="M72 213H168"
          stroke="#1F1815"
          className="dark:stroke-slate-500"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M64 213H68M172 213H177"
          stroke="#1F1815"
          className="dark:stroke-slate-500"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Stubby Black Legs & Feet */}
        <g>
          {/* Left Leg */}
          <path
            d="M84 185L86 212C86 213.5 89 214 95 214C102 214 106 213.5 106 211L107 195H122"
            fill="#1D1A19"
            stroke="#141110"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right Leg */}
          <path
            d="M119 194L126 194L127 211C127 213.5 131 214 138 214C144 214 147 213.5 147 211L149 185"
            fill="#1D1A19"
            stroke="#141110"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Tiny toe notches */}
          <path d="M92 213V209M98 213V209M133 213V209M139 213V209" stroke="#3B3533" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Cream Belly Peeking Under Hoodie */}
        <path
          d="M84 176C84 188 99 196 118 196C136 196 149 188 149 176Z"
          fill="#F7F3E6"
          stroke="#1F1815"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Cozy Brown Pullover Hoodie Body */}
        <g>
          {/* Back Hood Rim */}
          <path
            d="M73 116C66 122 69 135 79 139C92 145 142 145 153 136C161 130 160 118 153 114"
            fill="#8E6B4E"
            stroke="#1F1815"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Hood Shadow Fold */}
          <path
            d="M76 127C85 135 142 135 152 124"
            stroke="#6C4E37"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Torso */}
          <path
            d="M78 134C74 148 75 168 82 178C96 183 136 183 150 177C156 168 157 148 152 133Z"
            fill="#8E6B4E"
            stroke="#1F1815"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Hoodie Drawstrings */}
          <path d="M111 139V152" stroke="#593F2B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M131 137V150" stroke="#593F2B" strokeWidth="2.8" strokeLinecap="round" />

          {/* Kangaroo Pocket */}
          <path
            d="M95 162L91 178M141 163L144 177"
            stroke="#593F2B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Hoodie Ribbed Hem */}
          <path
            d="M84 176C102 180 132 180 148 175"
            stroke="#1F1815"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* Dynamic Arms: Crossed Coolly by Default, Fist-Pump when Excited, Raised Cheering on Celebration */}
        {isCelebrating ? (
          <g>
            {/* Left Cheering Arm */}
            <path
              d="M78 144C62 136 52 120 57 110C61 103 71 106 75 117L84 134"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="59" cy="112" r="8" fill="#1D1A19" stroke="#141110" strokeWidth="2.8" />
            {/* Right Cheering Arm */}
            <path
              d="M153 142C169 133 178 117 173 107C169 100 159 103 155 114L147 132"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="171" cy="109" r="8" fill="#1D1A19" stroke="#141110" strokeWidth="2.8" />
          </g>
        ) : isExcited ? (
          <g>
            {/* Left chill arm resting near hoodie pocket */}
            <path
              d="M79 138C70 150 72 164 84 170C92 174 100 170 98 162C96 156 91 153 87 148"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="94" cy="166" r="6" fill="#1D1A19" stroke="#141110" strokeWidth="2.6" />
            {/* Right excited fist-pump arm raised */}
            <path
              d="M152 141C168 134 178 119 174 108C170 100 160 103 156 114L146 132"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="171" cy="108" r="8.2" fill="#1D1A19" stroke="#141110" strokeWidth="2.8" />
            <path d="M180 96L185 91M184 106H190" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : isFocusing ? (
          <g>
            {/* Focusing Arms holding mini pastel laptop/pad */}
            <path
              d="M79 144C71 153 74 164 88 166L102 166"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M151 143C159 152 156 163 143 165L131 165"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="101" cy="165" r="5.5" fill="#1D1A19" />
            <circle cx="133" cy="164" r="5.5" fill="#1D1A19" />
            <rect
              x="98"
              y="153"
              width="38"
              height="22"
              rx="5"
              fill="#E0F2FE"
              stroke="#1F1815"
              strokeWidth="2.6"
            />
            <circle cx="117" cy="164" r="2.2" fill="#0284C7" />
          </g>
        ) : (
          /* Signature Cool Crossed Arms from Reference Image */
          <g>
            {/* Little cream paw cuff peek on left crook */}
            <ellipse cx="101" cy="146" rx="5.5" ry="4" fill="#F7F3E6" stroke="#1F1815" strokeWidth="2.4" />
            {/* Dark paw tucked on right side */}
            <ellipse cx="139" cy="146" rx="6" ry="4.5" fill="#1D1A19" stroke="#141110" strokeWidth="2.4" />

            {/* Under Arm (Right shoulder sweeping down-left) */}
            <path
              d="M148 135C161 142 162 155 148 162C134 169 109 167 96 158"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Top Arm (Left shoulder sweeping across chest to right) */}
            <path
              d="M80 135C72 146 75 161 90 166C106 171 130 163 141 153C145 149 141 143 133 145C122 148 106 149 95 146"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Crossed crease shadow */}
            <path
              d="M99 156C112 162 126 161 138 153"
              stroke="#6C4E37"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Panda Ears (Asymmetric 3/4 tilt) */}
        <g>
          <circle cx="72" cy="70" r="14.5" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
          <circle cx="141" cy="57" r="14.5" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
        </g>

        {/* Chubby Cream Panda Head (3/4 upward cool tilt) */}
        <path
          d="M72 95C69 72 88 55 114 54C140 53 159 69 160 93C161 116 144 134 118 135C92 136 74 119 72 95Z"
          fill="#F7F3E6"
          stroke="#1F1815"
          strokeWidth="3.2"
        />

        {/* Subtle Cheek Shadow */}
        <path
          d="M86 125C98 133 125 135 142 127"
          stroke="#E5DEC8"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Soft Rosy Blush */}
        <ellipse
          cx="84"
          cy="108"
          rx="8"
          ry="4.5"
          transform="rotate(-8 84 108)"
          fill="#F2A9A7"
          opacity={isCelebrating || isExcited ? 0.92 : 0.75}
        />
        <ellipse
          cx="152"
          cy="100"
          rx="7"
          ry="4.2"
          transform="rotate(-8 152 100)"
          fill="#F2A9A7"
          opacity={isCelebrating || isExcited ? 0.92 : 0.75}
        />

        {/* Tiny Eyebrow Dots Above Shades */}
        <circle cx="101" cy="79" r="1.8" fill="#1F1815" opacity="0.7" />
        <circle cx="131" cy="75" r="1.8" fill="#1F1815" opacity="0.7" />

        {/* Oversized Wayfarer Sunglasses (3/4 angled up-right) */}
        <g
          style={{
            transform: isCelebrating
              ? 'translateY(-2px) rotate(-2deg)'
              : isExcited
                ? 'translateY(-1.5px) rotate(-1.5deg)'
                : 'none',
            transformOrigin: '118px 92px',
            transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Temple arm on left */}
          <path d="M72 92L79 90" stroke="#141110" strokeWidth="4" strokeLinecap="round" />
          {/* Bridge */}
          <path d="M111 86L126 84" stroke="#141110" strokeWidth="4.5" strokeLinecap="round" />

          {/* Left Wayfarer Lens */}
          <path
            d="M77 88C77 85 80 83 84 83H108C112 83 115 86 114 91C113 102 106 109 94 109C83 109 77 101 77 88Z"
            fill="url(#coolShadesLens)"
            stroke="#141110"
            strokeWidth="3"
          />
          <g clipPath="url(#wayfarerLeftClip)">
            <path d="M84 82L96 109" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.16" />
            <path
              d="M84 82L98 110"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-shades-glint"
            />
            {isFocusing && (
              <rect x="83" y="92" width="18" height="2.8" rx="1.4" fill="#6EE7B7" opacity="0.85" />
            )}
          </g>

          {/* Right Wayfarer Lens */}
          <path
            d="M123 86C122 81 125 78 129 78H151C155 78 158 80 158 83C158 95 152 103 141 104C130 105 124 98 123 86Z"
            fill="url(#coolShadesLens)"
            stroke="#141110"
            strokeWidth="3"
          />
          <g clipPath="url(#wayfarerRightClip)">
            <path d="M130 77L142 105" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.16" />
            <path
              d="M130 77L144 105"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-shades-glint"
            />
            {isFocusing && (
              <rect x="130" y="88" width="18" height="2.8" rx="1.4" fill="#38BDF8" opacity="0.85" />
            )}
          </g>
        </g>

        {/* Tiny Nose & Happy Cheerful Smile */}
        <ellipse cx="122" cy="105" rx="4.2" ry="2.8" fill="#1F1815" />
        {isCelebrating || isExcited ? (
          <g>
            <path
              d="M111 112C115 124 130 123 133 111Z"
              fill="#FB7185"
              stroke="#1F1815"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M116 117C119 120 125 120 128 117" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : isSleepy ? (
          <path
            d="M116 113C119 116 125 116 128 112"
            stroke="#1F1815"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : (
          <g>
            {/* Happy cute :3 / cheerful panda smile */}
            <path
              d="M113 111C115 116 120 116 122 111C124 116 129 115 131 110"
              stroke="#1F1815"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M119 114C120 118 125 118 126 113"
              fill="#FDA4AF"
              stroke="#1F1815"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </button>
  );
};
