// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useLocation } from 'react-router'

/** The kinds of item on Week and Month, with the word each one carries next to its color. */
export const KINDS = {
  task: { label: 'Task due', tag: 'Task' },
  repeat: { label: 'Repeating task, coming up', tag: 'Repeats' },
  class: { label: 'Class', tag: 'Class' },
  work: { label: 'Work shift', tag: 'Work shift' },
}

/** Where a form opened from should return to, including the Week screen's view and week. */
export function useBackState() {
  const { pathname, search } = useLocation()
  return { from: `${pathname}${search}` }
}
