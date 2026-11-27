import React from 'react';
import { PandaMood } from '../types/tracker';

interface CoolPandaSVGProps {
  mood: PandaMood;
  onTap: () => void;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  roamOffset?: number;
}

export const CoolPandaSVG: React.FC<CoolPandaSVGProps> = ({
  mood,
  onTap,
  size = 'xs',
  roamOffset = 0,
}) => {
  const isCelebrating = mood === 'celebrating';
  const isExcited = mood === 'excited';
  const isHappy = mood === 'happy';
  const isAnxious = mood === 'anxious';
  const isSad = mood === 'sad';
  const isSitting = mood === 'sitting';
  const isFocusing = mood === 'focusing';
  const isSleepy = mood === 'sleepy';
  const isWiggling = mood === 'wiggling';

  const motionClass = isCelebrating
    ? 'animate-panda-cheer'
    : isExcited
      ? 'animate-panda-excited'
      : isAnxious
        ? 'animate-panda-anxious'
        : isSad
          ? 'animate-panda-sad'
          : isSitting
            ? 'animate-panda-sit'
            : isWiggling
              ? 'animate-panda-wiggle'
              : 'animate-panda-breathe';

  const dimensionClass =
    size === 'xs'
      ? 'w-[88px] h-[88px]'
      : size === 'sm'
        ? 'w-24 h-24'
        : size === 'md'
          ? 'w-32 h-32'
          : 'w-44 h-44';

  return (
    <button
      type="button"
      onClick={onTap}
      aria-label={`Interact with panda mascot (${mood})`}
      style={{
        transform: `translateX(${roamOffset}px)`,
        transition: 'transform 550ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`electron-no-drag group relative mx-auto flex items-center justify-center rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 active:scale-95 cursor-pointer ${dimensionClass}`}
    >
      {/* Subtle light halo behind panda so brown hoodie never gets lost in dark mode */}
      <div
        className={`absolute inset-2 rounded-full blur-xl transition-opacity duration-300 ${
          isCelebrating || isHappy
            ? 'bg-gradient-to-tr from-emerald-200/75 via-sky-200/70 to-amber-200/60 dark:from-emerald-300/35 dark:via-sky-300/30 dark:to-amber-200/25 opacity-100'
            : isAnxious
              ? 'bg-gradient-to-tr from-amber-200/60 to-sky-200/60 dark:from-amber-300/25 dark:to-sky-300/25 opacity-95'
              : isSad
                ? 'bg-sky-200/50 dark:bg-sky-300/20 opacity-80'
                : 'bg-gradient-to-tr from-white/70 to-sky-100/60 dark:from-teal-200/25 dark:to-sky-200/25 opacity-85 group-hover:opacity-100'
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

        {/* Doodle Aura (Sparkles / Hearts / Mood indicators) */}
        <g
          className={isCelebrating || isExcited || isHappy ? 'opacity-100' : 'opacity-85'}
          style={{
            transform: isCelebrating ? 'scale(1.06)' : isExcited ? 'scale(1.04)' : 'scale(1)',
            transformOrigin: '120px 120px',
            transition: 'transform 220ms ease',
          }}
        >
          {(isExcited || isHappy || isCelebrating) && (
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

          {!isSad && !isAnxious && (
            <>
              <g stroke="#9A784E" className="dark:stroke-amber-300/85" strokeWidth="2.1" strokeLinecap="round">
                <path d="M40 72V86" />
                <path d="M33 79H47" />
                <path d="M35.5 74.5L44.5 83.5" />
                <path d="M44.5 74.5L35.5 83.5" />
              </g>
              <path
                d="M179 65C180.5 72 182.5 74 189 75.5C182.5 77 180.5 79 179 86C177.5 79 175.5 77 169 75.5C175.5 74 177.5 72 179 65Z"
                fill="#FBBF24"
                stroke="#231B16"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <path
                d="M46 155C46 151.5 41.5 150.5 40 154C38.5 150.5 34 151.5 34 155C34 159.5 40 163 40 163C40 163 46 159.5 46 155Z"
                stroke="#9A784E"
                className="dark:stroke-rose-300/85"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Anxious Sweatdrop & Worry Marks */}
          {isAnxious && (
            <g>
              <path
                d="M172 64C172 64 179 73 179 78C179 81.8 175.8 85 172 85C168.2 85 165 81.8 165 78C165 73 172 64 172 64Z"
                fill="#7DD3FC"
                stroke="#1F1815"
                strokeWidth="2.2"
                className="animate-sweat-drop"
              />
              <path d="M46 72L56 76M44 84L54 83" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}

          {/* Sad Little Rain Cloud / Sigh Lines */}
          {isSad && (
            <g>
              <path
                d="M176 58C181 58 184 62 184 66C188 66 191 69 191 73C191 77 188 80 183 80H167C163 80 160 77 160 73C160 69.5 162.5 67 166 66.5C166.5 61.5 171 58 176 58Z"
                fill="#BAE6FD"
                stroke="#1F1815"
                strokeWidth="2.1"
              />
              <path d="M170 86V91M178 86V92" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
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
          d="M66 213H174"
          stroke="#1F1815"
          className="dark:stroke-slate-300/70"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* SITTING & RELAXING POSE vs STANDING LEGS */}
        {isSitting ? (
          <g>
            {/* Cozy pastel floor cushion */}
            <ellipse
              cx="118"
              cy="205"
              rx="54"
              ry="12"
              fill="#A7F3D0"
              stroke="#1F1815"
              strokeWidth="2.8"
            />
            {/* Cream belly tucked while sitting */}
            <ellipse
              cx="116"
              cy="185"
              rx="34"
              ry="16"
              fill="#F7F3E6"
              stroke="#1F1815"
              strokeWidth="3.2"
            />
            {/* Seated stubby legs stretched forward showing cute paw pads */}
            <ellipse cx="88" cy="197" rx="16" ry="13" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
            <ellipse cx="88" cy="198" rx="7" ry="5.5" fill="#F2A9A7" opacity="0.85" />
            <ellipse cx="144" cy="197" rx="16" ry="13" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
            <ellipse cx="144" cy="198" rx="7" ry="5.5" fill="#F2A9A7" opacity="0.85" />

            {/* Cozy brown hoodie body */}
            <path
              d="M74 119C67 125 70 137 80 141C93 147 141 147 152 138C160 132 159 121 152 117"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M78 136C74 150 75 170 83 181C97 187 135 187 149 180C155 170 156 150 151 135Z"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Relaxed paws resting comfortably */}
            <path
              d="M78 143C68 156 72 170 86 173L97 171"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="96" cy="171" r="6" fill="#1D1A19" />
            <path
              d="M151 142C161 155 157 169 143 172L132 170"
              fill="#8E6B4E"
              stroke="#1F1815"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="133" cy="170" r="6" fill="#1D1A19" />

            {/* Little pastel tea/boba cup on the side */}
            <rect
              x="166"
              y="182"
              width="18"
              height="21"
              rx="4"
              fill="#BAE6FD"
              stroke="#1F1815"
              strokeWidth="2.4"
            />
            <path d="M175 182V173" stroke="#1F1815" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M164 182H186" stroke="#1F1815" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ) : (
          <>
            {/* Standing Stubby Black Legs & Feet */}
            <g>
              <path
                d="M84 185L86 212C86 213.5 89 214 95 214C102 214 106 213.5 106 211L107 195H122"
                fill="#1D1A19"
                stroke="#141110"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M119 194L126 194L127 211C127 213.5 131 214 138 214C144 214 147 213.5 147 211L149 185"
                fill="#1D1A19"
                stroke="#141110"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M92 213V209M98 213V209M133 213V209M139 213V209"
                stroke="#3B3533"
                strokeWidth="2"
                strokeLinecap="round"
              />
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
              <path
                d="M73 116C66 122 69 135 79 139C92 145 142 145 153 136C161 130 160 118 153 114"
                fill="#8E6B4E"
                stroke="#1F1815"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M76 127C85 135 142 135 152 124"
                stroke="#6C4E37"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M78 134C74 148 75 168 82 178C96 183 136 183 150 177C156 168 157 148 152 133Z"
                fill="#8E6B4E"
                stroke="#1F1815"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M111 139V152" stroke="#593F2B" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M131 137V150" stroke="#593F2B" strokeWidth="2.8" strokeLinecap="round" />
              <path
                d="M95 162L91 178M141 163L144 177"
                stroke="#593F2B"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M84 176C102 180 132 180 148 175"
                stroke="#1F1815"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>

            {/* Dynamic Standing Arms */}
            {isCelebrating ? (
              <g>
                <path
                  d="M78 144C62 136 52 120 57 110C61 103 71 106 75 117L84 134"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="59" cy="112" r="8" fill="#1D1A19" stroke="#141110" strokeWidth="2.8" />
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
                <path
                  d="M79 138C70 150 72 164 84 170C92 174 100 170 98 162C96 156 91 153 87 148"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="94" cy="166" r="6" fill="#1D1A19" stroke="#141110" strokeWidth="2.6" />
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
            ) : isAnxious ? (
              /* Nervous paws clutching hoodie drawstrings */
              <g>
                <path
                  d="M78 139C68 150 72 162 88 160L106 154"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M151 138C160 149 156 161 141 159L127 153"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="106" cy="153" r="6" fill="#1D1A19" />
                <circle cx="128" cy="152" r="6" fill="#1D1A19" />
              </g>
            ) : isSad ? (
              /* Slumped hanging arms */
              <g>
                <path
                  d="M78 140C68 154 69 171 78 178"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="79" cy="177" r="6" fill="#1D1A19" />
                <path
                  d="M152 139C162 153 161 170 152 177"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="151" cy="176" r="6" fill="#1D1A19" />
              </g>
            ) : isFocusing ? (
              <g>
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
              /* Cool Crossed Arms */
              <g>
                <ellipse cx="101" cy="146" rx="5.5" ry="4" fill="#F7F3E6" stroke="#1F1815" strokeWidth="2.4" />
                <ellipse cx="139" cy="146" rx="6" ry="4.5" fill="#1D1A19" stroke="#141110" strokeWidth="2.4" />
                <path
                  d="M148 135C161 142 162 155 148 162C134 169 109 167 96 158"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M80 135C72 146 75 161 90 166C106 171 130 163 141 153C145 149 141 143 133 145C122 148 106 149 95 146"
                  fill="#8E6B4E"
                  stroke="#1F1815"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M99 156C112 162 126 161 138 153" stroke="#6C4E37" strokeWidth="2.6" strokeLinecap="round" />
              </g>
            )}
          </>
        )}

        {/* Panda Ears (droop slightly when sad) */}
        <g
          style={{
            transform: isSad ? 'translateY(4px) rotate(-3deg)' : 'none',
            transformOrigin: '115px 65px',
            transition: 'transform 220ms ease',
          }}
        >
          <circle cx="72" cy="70" r="14.5" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
          <circle cx="141" cy="57" r="14.5" fill="#1D1A19" stroke="#141110" strokeWidth="3" />
        </g>

        {/* Chubby Cream Panda Head */}
        <path
          d="M72 95C69 72 88 55 114 54C140 53 159 69 160 93C161 116 144 134 118 135C92 136 74 119 72 95Z"
          fill="#F7F3E6"
          stroke="#1F1815"
          strokeWidth="3.2"
        />

        {/* Subtle Cheek Shadow */}
        <path d="M86 125C98 133 125 135 142 127" stroke="#E5DEC8" strokeWidth="4" strokeLinecap="round" />

        {/* Soft Rosy Blush */}
        <ellipse
          cx="84"
          cy="108"
          rx="8"
          ry="4.5"
          transform="rotate(-8 84 108)"
          fill="#F2A9A7"
          opacity={isCelebrating || isExcited || isHappy ? 0.92 : isSad ? 0.45 : 0.72}
        />
        <ellipse
          cx="152"
          cy="100"
          rx="7"
          ry="4.2"
          transform="rotate(-8 152 100)"
          fill="#F2A9A7"
          opacity={isCelebrating || isExcited || isHappy ? 0.92 : isSad ? 0.45 : 0.72}
        />

        {/* Worried / Sad Eyebrows peeking above shades */}
        {isAnxious ? (
          <g stroke="#1F1815" strokeWidth="2.4" strokeLinecap="round">
            <path d="M93 79L105 75" />
            <path d="M126 73L138 76" />
          </g>
        ) : isSad ? (
          <g stroke="#1F1815" strokeWidth="2.4" strokeLinecap="round">
            <path d="M92 78L104 73" />
            <path d="M126 71L139 74" />
          </g>
        ) : (
          <>
            <circle cx="101" cy="79" r="1.8" fill="#1F1815" opacity="0.7" />
            <circle cx="131" cy="75" r="1.8" fill="#1F1815" opacity="0.7" />
          </>
        )}

        {/* Oversized Wayfarer Sunglasses (lower slightly when anxious or sad to show eyes) */}
        <g
          style={{
            transform: isCelebrating
              ? 'translateY(-2px) rotate(-2deg)'
              : isExcited
                ? 'translateY(-1.5px) rotate(-1.5deg)'
                : isAnxious || isSad
                  ? 'translateY(4px)'
                  : 'none',
            transformOrigin: '118px 92px',
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path d="M72 92L79 90" stroke="#141110" strokeWidth="4" strokeLinecap="round" />
          <path d="M111 86L126 84" stroke="#141110" strokeWidth="4.5" strokeLinecap="round" />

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
            {isFocusing && <rect x="83" y="92" width="18" height="2.8" rx="1.4" fill="#6EE7B7" opacity="0.85" />}
          </g>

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
            {isFocusing && <rect x="130" y="88" width="18" height="2.8" rx="1.4" fill="#38BDF8" opacity="0.85" />}
          </g>
        </g>

        {/* Sad Teardrop */}
        {isSad && (
          <path
            d="M92 106C92 106 96 112 96 115C96 117.2 94.2 119 92 119C89.8 119 88 117.2 88 115C88 112 92 106 92 106Z"
            fill="#7DD3FC"
            stroke="#1F1815"
            strokeWidth="1.6"
            className="animate-tear-drop"
          />
        )}

        {/* Nose & Dynamic Expressions */}
        <ellipse cx="122" cy="105" rx="4.2" ry="2.8" fill="#1F1815" />
        {isCelebrating || isExcited || isHappy ? (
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
        ) : isAnxious ? (
          /* Wavy nervous mouth */
          <path
            d="M112 115C114 112 117 112 119 115C121 118 124 118 126 115C128 112 131 112 133 115"
            stroke="#1F1815"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ) : isSad ? (
          /* Downturned sad mouth */
          <path
            d="M114 118C118 112 126 112 130 118"
            stroke="#1F1815"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : isSleepy ? (
          <path d="M116 113C119 116 125 116 128 112" stroke="#1F1815" strokeWidth="2.6" strokeLinecap="round" />
        ) : (
          <g>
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
