import { ClipboardCheck, Code, Rocket } from 'lucide-react'

// Lane = [start, development, UAT, release], as a share of the width.
const LANES = [
  [0, 24, 9, 6],
  [24, 21, 12, 6],
  [45, 15, 11, 6],
  [60, 19, 13, 8],
]
const LINES = [92, 78, 86, 54]

/**
 * What the tool does, as a picture: written lines become stages that are built,
 * accepted and released. While `isWorking`, a light runs along the lanes.
 */
export default function FlowPicture({ isWorking }) {
  return (
    <div aria-hidden className="select-none">
      <div className="relative z-10 ml-[4%] w-[58%] rounded-xl bg-white p-5 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.6)]">
        <div className="space-y-2.5">
          {LINES.map((width, index) => (
            <div
              key={index}
              className={`h-2.5 rounded-full ${index === 1 ? 'bg-[#6ea4ff]' : index === 3 ? 'bg-[#ffc04a]' : 'bg-[#cfd9e6]'}`}
              style={{ width: `${width}%` }}
            />
          ))}
        </div>
      </div>

      <svg viewBox="0 0 400 74" className="-my-1 block w-full" fill="none" strokeWidth="3" strokeLinecap="round">
        <path d="M60 0C60 40 24 30 24 72" stroke="#6ea4ff" />
        <path d="M120 0C120 44 118 30 118 72" stroke="#6ea4ff" />
        <path d="M180 0C180 40 204 34 204 72" stroke="#ffc04a" />
        <path d="M232 0C232 40 266 34 266 72" stroke="#42d8a4" />
      </svg>

      <div className="relative overflow-hidden rounded-2xl border border-navy-line bg-[#0b1d38] p-4 sm:p-5">
        <div className="absolute inset-0 grid grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="border-l border-navy-line/50 first:border-0" />
          ))}
        </div>
        <div className="relative space-y-3">
          {LANES.map(([start, build, uat, live], lane) => (
            <div key={lane} className="relative h-11 sm:h-13">
              <div
                className={`absolute inset-y-0 flex origin-left gap-1 ${isWorking ? 'opacity-35' : 'animate-[grow_0.7s_cubic-bezier(0.2,0.8,0.2,1)_backwards]'}`}
                style={{ left: `${start}%`, width: `${build + uat + live}%`, animationDelay: `${lane * 130 + 200}ms` }}
              >
                {[
                  [Code, build, 'bg-build text-on-build'],
                  [ClipboardCheck, uat, 'bg-uat text-on-uat'],
                  [Rocket, live, 'bg-live text-on-live'],
                ].map(([Icon, share, fill], index) => (
                  <div
                    key={index}
                    style={{ flexGrow: share, flexBasis: 0 }}
                    className={`grid min-w-0 place-items-center overflow-hidden rounded-md ${fill}`}
                  >
                    <Icon size={18} />
                  </div>
                ))}
              </div>
              {isWorking && (
                <div className="absolute inset-0 overflow-hidden rounded-md">
                  <div
                    className="h-full w-1/4 animate-[sweep_1.9s_ease-in-out_infinite] bg-linear-to-r from-transparent via-[#6ea4ff]/70 to-transparent"
                    style={{ animationDelay: `${lane * 170}ms` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
