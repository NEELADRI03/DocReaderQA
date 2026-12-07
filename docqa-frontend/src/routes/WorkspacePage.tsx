import { ChatPane, LibraryPane, ViewerPane } from '../layout/Panes'

// The three panes: documents on the left, chat in the middle, the PDF on the right.
// Side by side from 1024px wide (lg); stacked and scrollable below that.
export default function WorkspacePage() {
  return (
    <main className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-slate-200 overflow-y-auto lg:grid-cols-[16rem_minmax(0,1fr)_minmax(0,1fr)] lg:divide-x lg:divide-y-0 lg:overflow-hidden dark:divide-slate-700">
      <LibraryPane />
      <ChatPane />
      <ViewerPane />
    </main>
  )
}
