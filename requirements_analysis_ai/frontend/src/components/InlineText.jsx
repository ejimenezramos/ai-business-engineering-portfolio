/** Renders the two inline marks Gemini uses (`code` and **bold**) as elements, never as HTML. */
export default function InlineText({ children }) {
  return children.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (/^`.+`$/.test(part)) {
      return (
        <code key={index} className="rounded bg-sunken px-1 py-px font-mono text-[0.88em]">
          {part.slice(1, -1)}
        </code>
      )
    }
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={index}>{part.slice(2, -2)}</strong>
    return part
  })
}
