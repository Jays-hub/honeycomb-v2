// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { Link } from 'react-router'
import { KINDS, useBackState } from '../lib/display.js'
import { useScenario } from '../lib/ScenarioContext.js'
import { isDateChanged, markDone, REPEATS, restoreCanvasDate, sourceLabel, undoDone, unskip } from '../lib/store.js'
import { formatDue, formatDuration } from '../lib/time.js'

export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 48 54" role="img" aria-label="Honeycomb logo">
      <polygon points="24,1 47,14 47,40 24,53 1,40 1,14" fill="#1D2330" />
      <polygon points="1,31 47,31 47,40 24,53 1,40" fill="#F5B301" />
    </svg>
  )
}

const Icon = ({ size = 18, width = 2, children }) => (
  <svg className="icon" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

export const PencilIcon = () => (
  <Icon>
    <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
    <path d="m13.5 6.5 4 4" />
  </Icon>
)

export const WarnIcon = () => (
  <Icon size={15} width={2.25}>
    <path d="M12 3 2 21h20L12 3Z" />
    <path d="M12 10v5M12 18v.01" />
  </Icon>
)

export const RepeatIcon = () => (
  <Icon size={15} width={2.25}>
    <path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3" />
  </Icon>
)

export const NoDueTag = () => (
  <span className="tag tag-warn">
    <WarnIcon /> No due date
  </span>
)

export const RepeatTag = ({ repeat }) => (
  <span className="tag">
    <RepeatIcon /> Repeats {REPEATS[repeat].word}
  </span>
)

/** "Mon, Nov 9, 10:00 AM" may wrap between the date and the time, never inside either. */
function keepTogether(text) {
  const cut = text.lastIndexOf(', ')
  const glue = (part) => part.replaceAll(' ', '\u00a0')
  return cut < 0 ? glue(text) : `${glue(text.slice(0, cut))}, ${glue(text.slice(cut + 2))}`
}

export function DueText({ task, now }) {
  return (
    <>
      {keepTogether(formatDue(task.due, now))}
      {task.due < now && <strong className="error-text"> Past due</strong>}
    </>
  )
}

export function TaskFacts({ task, now, priority }) {
  return (
    <dl className="facts">
      <div>
        <dt>Due</dt>
        <dd>
          {task.due == null ? (
            <NoDueTag />
          ) : (
            <>
              <DueText task={task} now={now} /> <span className="tag">{sourceLabel(task)}</span>
              {task.repeat && (
                <>
                  {' '}
                  <RepeatTag repeat={task.repeat} />
                </>
              )}
            </>
          )}
        </dd>
      </div>
      <div>
        <dt>Expected time</dt>
        <dd>
          {formatDuration(task.effort)} {task.effortEst && <span className="tag">Est.</span>}
        </dd>
      </div>
      {task.due != null && (
        <div>
          <dt>% of grade</dt>
          <dd>{task.pct == null ? 'Not set' : `${task.pct}%`}</dd>
        </div>
      )}
      {priority && (
        <div>
          <dt>Priority</dt>
          <dd>
            <span className={`priority priority-${priority.toLowerCase()}`}>{priority}</span>
          </dd>
        </div>
      )}
    </dl>
  )
}

/** The Edit button every task row carries, with a pencil so it reads as edit at a glance. */
export function EditLink({ task }) {
  const [state] = useScenario()
  return (
    <Link className="btn btn-small btn-icon" to={`/${state.id}/task/${task.id}`} state={useBackState()} aria-label={`Edit ${task.title}`}>
      <PencilIcon /> Edit
    </Link>
  )
}

export function TaskRow({ task, priority, skipped, hint }) {
  const [state, update] = useScenario()
  const back = useBackState()
  return (
    <li className={skipped ? 'row row-skipped' : 'row'}>
      <div className="row-head">
        <Link className="row-title" to={`/${state.id}/task/${task.id}`} state={back}>
          {task.title}
        </Link>
        {skipped && <span className="tag tag-strong">Skipped</span>}
      </div>
      <TaskFacts task={task} now={state.now} priority={priority} />
      {hint && <p className="row-hint">{hint}</p>}
      <div className="row-actions">
        <button type="button" className="btn btn-small" onClick={() => update(markDone, task.id)}>
          Mark done
        </button>
        <EditLink task={task} />
        {skipped && (
          <button type="button" className="btn btn-small" onClick={() => update(unskip, task.id)}>
            Undo skip
          </button>
        )}
        {isDateChanged(task) && (
          <button type="button" className="btn btn-small" onClick={() => update(restoreCanvasDate, task.id)}>
            Restore Canvas date
          </button>
        )}
      </div>
    </li>
  )
}

export function DoneRow({ task }) {
  const [, update] = useScenario()
  return (
    <li className="row row-done">
      <div className="row-head">
        <span className="row-title-done">{task.title}</span>
        <span className="tag">Done</span>
      </div>
      {task.clockMoved != null && (
        <div className="row-actions">
          <button type="button" className="btn btn-small" onClick={() => update(undoDone, task.id)}>
            Undo done
          </button>
        </div>
      )}
    </li>
  )
}

/** What each color on Week and Month means. Every item also names its kind in words. */
export function Legend() {
  return (
    <div className="legend">
      <h2 className="legend-title">What the colors mean</h2>
      <ul>
        {Object.entries(KINDS).map(([kind, { label }]) => (
          <li key={kind}>
            <span className={`swatch swatch-${kind}`} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
