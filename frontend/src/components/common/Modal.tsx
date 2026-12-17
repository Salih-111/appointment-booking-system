import { useEffect, useId, useRef } from "react"
import type { ReactNode } from "react"
import { X } from "lucide-react"

type ModalProps = {
  title: string
  children: ReactNode
  onClose: () => void
}

const Modal = (props: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    dialog?.showModal()

    return () => {
      dialog?.close()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        props.onClose()
      }}
      className="m-auto max-h-[90vh] w-11/12 max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2
          id={titleId}
          className="text-lg font-semibold text-slate-900"
        >
          {props.title}
        </h2>

        <button
          type="button"
          onClick={props.onClose}
          aria-label="Close modal"
          className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={20} />
        </button>
      </div>

      {props.children}
    </dialog>
  )
}

export default Modal