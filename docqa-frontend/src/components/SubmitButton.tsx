interface SubmitButtonProps {
  pending: boolean
  children: string
  pendingText: string
}

export default function SubmitButton({ pending, children, pendingText }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      // aria-disabled, not disabled: the button stays focusable, and a double click can't resubmit
      aria-disabled={pending}
      className="w-full rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 aria-disabled:cursor-wait aria-disabled:opacity-70"
    >
      {pending ? pendingText : children}
    </button>
  )
}
