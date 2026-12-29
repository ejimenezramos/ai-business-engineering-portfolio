import { BriefShape } from './Brief.jsx'

// Lane = [x, y, development, UAT, release], in units of the drawing.
const LANES = [
  [34, 300, 150, 66, 44],
  [150, 360, 146, 78, 44],
  [262, 420, 134, 72, 50],
]
const RIBBONS = [
  ['M150 196C150 262 78 236 78 300', '#ff6b3d'],
  ['M196 196C196 284 226 262 226 360', '#ffc531'],
  ['M242 190C250 300 338 276 338 420', '#6db6ff'],
]

/**
 * What the tool does, as a picture: a page of requirements becomes stages that
 * are built, accepted and released. While `isWorking`, the page reads and the
 * ribbons keep flowing.
 */
export default function FlowPicture({ isWorking }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 560 500"
      className="block w-full rounded-[2rem] bg-[#0a6557] dark:bg-[#0f7a69]"
      fill="none"
    >
      <circle cx="470" cy="84" r="118" fill="#ffc531" />
      <circle cx="470" cy="84" r="72" fill="#ff6b3d" />
      <path d="M0 470c120-46 210 34 330-6s170-30 230-10v46H0z" fill="#06443a" />

      {RIBBONS.map(([path, colour], index) => (
        <path
          key={colour}
          d={path}
          pathLength="1"
          stroke={colour}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={isWorking ? '0.55 0.45' : '1'}
          className={
            isWorking ? 'animate-[flow_1.8s_linear_infinite]' : 'animate-[draw_0.7s_ease-out_backwards]'
          }
          style={{ animationDelay: `${index * 140}ms` }}
        />
      ))}

      {LANES.map(([x, y, build, uat, live], lane) => (
        <g key={y} className={isWorking ? 'opacity-45' : ''}>
          <g
            className={isWorking ? '' : 'animate-[grow_0.6s_cubic-bezier(0.2,0.8,0.2,1)_backwards]'}
            style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${lane * 150 + 450}ms` }}
          >
            <rect x={x} y={y} width={build} height="44" rx="12" fill="#6db6ff" />
            <rect x={x + build + 5} y={y} width={uat} height="44" rx="12" fill="#ffc531" />
            <rect x={x + build + uat + 10} y={y} width={live} height="44" rx="12" fill="#4fe3ac" />
            <g stroke="#06211d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${x + build / 2 - 7} ${y + 14}l-8 8 8 8m14-16l8 8-8 8`} />
              <path d={`M${x + build + 5 + uat / 2 - 9} ${y + 22}l6 7 12-14`} />
              <path d={`M${x + build + uat + 10 + live / 2} ${y + 31}v-17m-7 7l7-7 7 7`} />
            </g>
          </g>
        </g>
      ))}

      <g transform="translate(300 122) rotate(9)">
        <path
          d="M-52-66H52a12 12 0 0 1 12 12V54a12 12 0 0 1-12 12H-52a12 12 0 0 1-12-12V-54a12 12 0 0 1 12-12z"
          fill="#4fe3ac"
        />
        <path d="M4-34h36M4-14h24" stroke="#0a6557" strokeWidth="8" strokeLinecap="round" />
      </g>
      <g transform="translate(196 124) rotate(-7)">
        <BriefShape mood={isWorking ? 'reading' : 'happy'} />
      </g>
    </svg>
  )
}
