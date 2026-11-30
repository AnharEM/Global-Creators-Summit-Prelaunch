import { useEffect, useId, useRef } from 'react'
import mark from '../assets/summit-mark.webp'

export default function FormConfirmation({ message, onClose }) {
  const dialog = useRef(null)
  const titleId = useId()
  const messageId = useId()

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="application-confirmation-dialog"
      aria-labelledby={titleId} aria-describedby={messageId} onClose={onClose}>
      <img src={mark} width="175" height="192" alt="" />
      <h2 id={titleId}>Thank you!</h2>
      <p id={messageId}>{message}</p>
      <button className="button" type="button" autoFocus onClick={() => dialog.current.close()}>Done</button>
    </dialog>
  )
}
