/**
 * The mascot: a page of requirements with a face. `mood` changes the face and
 * `icon` adds a badge that tells what is going on. Decorative: the text beside
 * it always says the same.
 */
const FACES = {
  happy: (
    <>
      <circle cx="-22" cy="0" r="6.5" fill="#06211d" stroke="none" />
      <circle cx="22" cy="0" r="6.5" fill="#06211d" stroke="none" />
      <path d="M-15 19c8 10 22 10 30 0" />
    </>
  ),
  reading: (
    <>
      <circle cx="-22" cy="0" r="16" fill="#fff" />
      <circle cx="22" cy="0" r="16" fill="#fff" />
      <path d="M-6 0h12" />
      <g className="animate-[read_1.6s_ease-in-out_infinite]" fill="#06211d" stroke="none">
        <circle cx="-22" cy="3" r="6" />
        <circle cx="22" cy="3" r="6" />
      </g>
      <path d="M-8 28h16" />
    </>
  ),
  busy: (
    <>
      <path d="M-30-7l14 7-14 7M30-7l-14 7 14 7" />
      <path d="M-18 24c4-7 8-7 12 0s8 7 12 0 8-7 12 0" />
    </>
  ),
  waiting: (
    <>
      <circle cx="-22" cy="0" r="12" fill="#fff" />
      <circle cx="22" cy="0" r="12" fill="#fff" />
      <circle cx="-18" cy="-5" r="5" fill="#06211d" stroke="none" />
      <circle cx="26" cy="-5" r="5" fill="#06211d" stroke="none" />
      <path d="M-9 25h18" />
    </>
  ),
  asleep: (
    <>
      <path d="M-32 0c5 7 15 7 20 0M12 0c5 7 15 7 20 0" />
      <circle cx="0" cy="24" r="6" />
    </>
  ),
  silent: (
    <>
      <circle cx="-22" cy="0" r="6.5" fill="#06211d" stroke="none" />
      <circle cx="22" cy="0" r="6.5" fill="#06211d" stroke="none" />
      <path d="M-20 24h40M-11 18v12M0 18v12M11 18v12" />
    </>
  ),
  confused: (
    <>
      <circle cx="-22" cy="2" r="6.5" fill="#06211d" stroke="none" />
      <circle cx="22" cy="2" r="6.5" fill="#06211d" stroke="none" />
      <path d="M-32-13l18-4M14-12l17 3M-12 26c6-7 16-7 24-2" />
    </>
  ),
}

/** The page itself, to place inside another drawing. Centred on 0,0; 150 x 184. */
export function BriefShape({ mood = 'happy' }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-61-92H42l33 33V78a14 14 0 0 1-14 14H-61a14 14 0 0 1-14-14V-78a14 14 0 0 1 14-14z"
        fill="#fff"
      />
      <path d="M42-92l33 33H54a12 12 0 0 1-12-12z" fill="#ffc531" />
      <path d="M-52-62h62M-52-44h38" stroke="#c4d8d1" strokeWidth="8" fill="none" />
      <g transform="translate(0 2)" stroke="#06211d" strokeWidth="5" fill="none">
        {FACES[mood]}
      </g>
      <path d="M-52 58h104" stroke="#ff6b3d" strokeWidth="8" fill="none" />
      <path d="M-52 75h62" stroke="#6db6ff" strokeWidth="8" fill="none" />
    </g>
  )
}

export default function Brief({ mood, icon: Icon, className = '' }) {
  return (
    <div aria-hidden className={`relative ${className}`}>
      <svg viewBox="-116 -116 232 232" className="block w-full">
        <circle r="112" fill="#4fe3ac" />
        <g transform="rotate(-6) scale(0.94)">
          <BriefShape mood={mood} />
        </g>
      </svg>
      {Icon && (
        <span className="absolute -right-1 bottom-0 grid size-14 place-items-center rounded-full bg-[#ff6b3d] text-[#220b02]">
          <Icon size={28} strokeWidth={2.2} />
        </span>
      )}
    </div>
  )
}
