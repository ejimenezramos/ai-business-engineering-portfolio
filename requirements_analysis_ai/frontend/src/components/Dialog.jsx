import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

/** A native modal dialog: the browser traps the focus and gives it back on close. */
export default function Dialog({ title, onClose, children, className = 'max-w-4xl' }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => event.target === dialog.current && onClose()}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl bg-surface p-0 text-ink ${className}`}
    >
      <div className="p-5 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="dialog-title" className="font-wide text-2xl leading-tight font-extrabold sm:text-3xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full bg-sunken hover:bg-line"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
