import { useId, type ReactNode } from 'react'

function Pane({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId()
  return (
    // A labelled region: screen-reader users can jump between the three panes
    <section aria-labelledby={headingId} className="flex min-h-0 flex-col">
      <h2
        id={headingId}
        className="border-b border-slate-200 px-4 py-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-700 dark:text-slate-400"
      >
        {title}
      </h2>
      <div className="flex flex-1 flex-col overflow-y-auto p-4">{children}</div>
    </section>
  )
}

function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="m-auto max-w-xs py-8 text-center">
      <p className="font-medium text-slate-700 dark:text-slate-200">{title}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{children}</p>
    </div>
  )
}

export function LibraryPane() {
  return (
    <Pane title="Library">
      <EmptyState title="No documents yet">
        Your collections and uploaded PDFs will appear here.
      </EmptyState>
    </Pane>
  )
}

export function ChatPane() {
  return (
    <Pane title="Chat">
      <EmptyState title="Ask questions about your PDFs">
        Upload a PDF to start. Every answer cites the pages it came from.
      </EmptyState>
      {/* Visible but disabled until a document is ready to search */}
      <form className="mt-4 flex gap-2" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="question" className="sr-only">
          Question
        </label>
        <textarea
          id="question"
          rows={2}
          disabled
          placeholder="Upload a PDF to ask a question"
          className="flex-1 resize-none rounded-md border border-slate-300 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50 dark:border-slate-600 dark:disabled:bg-slate-800"
        />
        <button
          type="submit"
          disabled
          className="rounded-md bg-indigo-600 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </Pane>
  )
}

export function ViewerPane() {
  return (
    <Pane title="Viewer">
      <EmptyState title="No page open">
        Click a citation in an answer to open the PDF at that page.
      </EmptyState>
    </Pane>
  )
}
