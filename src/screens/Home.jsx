// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { Link, useLocation } from 'react-router'
import { overloadLine, priorityMap } from '../lib/rank.js'
import { useScenario } from '../lib/ScenarioContext.js'
import {
  ACCOUNTS,
  cardTask,
  disconnectedAccounts,
  dismissTips,
  markDone,
  needsSetup,
  ranking,
  rankingBlocks,
  skip,
  unskipAll,
} from '../lib/store.js'
import { addDays, formatDuration, formatTime, startOfWeek } from '../lib/time.js'
import { DoneRow, TaskFacts, TaskRow } from './shared.jsx'

function Card({ labels }) {
  const [state, update] = useScenario()
  const open = state.tasks.filter((t) => !t.done && t.due != null)
  const task = cardTask(state)

  if (!task) {
    return (
      <section className="card">
        <h1>Do this next</h1>
        {open.length > 0 ? (
          <>
            <p className="card-title">You skipped everything that is left.</p>
            <div className="actions">
              <button type="button" className="btn btn-ink" onClick={() => update(unskipAll)}>
                Show skipped tasks
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="card-title">Nothing is ranked right now.</p>
            <p>Add a task with a due date and it shows up here.</p>
          </>
        )}
      </section>
    )
  }

  return (
    <section className="card">
      <h1>Do this next</h1>
      <p className="card-title">{task.title}</p>
      <p className="card-cell">{task.cell}</p>
      <TaskFacts task={task} now={state.now} priority={labels.get(task.id)} />
      <p>
        <Link className="card-link" to={`/${state.id}/why`}>
          Why this first
        </Link>
      </p>
      <div className="actions">
        <button type="button" className="btn btn-ink" onClick={() => update(markDone, task.id)}>
          Mark done
        </button>
        <button type="button" className="btn btn-outline-ink" onClick={() => update(skip, task.id)}>
          Not now
        </button>
      </div>
    </section>
  )
}

/** First-visit guidance, until the student dismisses it. Settings and Help can bring it back. */
function Tips() {
  const [state, update] = useScenario()
  if (state.tipsDismissed) return null
  return (
    <section className="tips" aria-labelledby="tips-title">
      <h2 id="tips-title">New to Honeycomb?</h2>
      <ol>
        <li>
          <strong>Do this next</strong> is the one task to start now. <em>Why this first</em> explains the choice, and
          <em> Not now</em> moves on without hiding it.
        </li>
        <li>
          <strong>This week</strong> ranks everything with a due date. Priority follows the rank: the top third is
          High.
        </li>
        <li>
          <strong>Add task</strong> needs only a title. Use the Edit button on any row to change it later.
        </li>
      </ol>
      <div className="actions">
        <button type="button" className="btn btn-small btn-ink" onClick={() => update(dismissTips)}>
          Got it
        </button>
        <Link className="btn btn-small" to={`/${state.id}/help`}>
          More help
        </Link>
      </div>
    </section>
  )
}

export default function Home() {
  const [state] = useScenario()
  const { pathname } = useLocation()
  const result = ranking(state)
  const { order, below, overload } = result
  const line = overloadLine(state.tasks, state.now, rankingBlocks(state))
  const labels = priorityMap(result)

  const weekEnd = addDays(startOfWeek(state.now), 7)
  const thisWeek = order.filter((task) => task.due < weekEnd)
  const laterCount = order.length - thisWeek.length
  const undated = state.tasks.filter((t) => t.due == null && !t.done)
  const done = state.tasks.filter((t) => t.done && t.clockMoved != null)
  const setup = needsSetup(state)
  const isEmpty = state.tasks.length === 0
  const disconnected = setup ? [] : disconnectedAccounts(state)

  return (
    <div className="home">
      <Tips />
      <Card labels={labels} />
      <div className="lists">
        {setup && (
          <p className="panel">
            {isEmpty ? 'No tasks yet. ' : 'Setup is not finished. '}
            <Link to={`/${state.id}/connect`}>Connect Canvas and Google Calendar</Link>
          </p>
        )}
        {disconnected.map((account) => (
          <p key={account} className="alert" role="status">
            <strong>{ACCOUNTS[account].name} is disconnected,</strong>{' '}
            {account === 'canvas'
              ? 'so new Canvas deadlines won\'t appear.'
              : 'so class times no longer count against your free time.'}{' '}
            <Link to={`/${state.id}/settings`}>Reconnect in Settings</Link>
          </p>
        ))}
        <div className="list-head">
          <h2>This week</h2>
          <Link className="btn btn-primary" to={`/${state.id}/add`} state={{ from: pathname }}>
            Add task
          </Link>
        </div>
        {line && (
          <p className="overload">
            {formatDuration(line.work)} of work and {formatDuration(line.left)} left before{' '}
            {formatTime(line.deadline)}.
            {overload && ' Tasks with no % stay in the list, so add a % to let Honeycomb choose what to move.'}
          </p>
        )}
        {thisWeek.length > 0 ? (
          <ol className="rows">
            {thisWeek.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                priority={labels.get(task.id)}
                skipped={state.skipped.includes(task.id)}
              />
            ))}
          </ol>
        ) : (
          <p className="empty">Nothing else is ranked for this week.</p>
        )}
        {laterCount > 0 && (
          <p className="later">
            {laterCount} more {laterCount === 1 ? 'task is' : 'tasks are'} due after this week.{' '}
            <Link to={`/${state.id}/week`}>Open your week</Link>
          </p>
        )}
        {below.length > 0 && (
          <>
            <h2>Won&apos;t fit in time</h2>
            <p className="group-note">
              Tasks here have the lowest % of grade among those that could free up time, so missing them
              costs you the least.
            </p>
            <ul className="rows">
              {below.map((task) => (
                <TaskRow key={task.id} task={task} priority="Low" skipped={state.skipped.includes(task.id)} />
              ))}
            </ul>
          </>
        )}
        {undated.length > 0 && (
          <>
            <h2>No due date</h2>
            <ul className="rows">
              {undated.map((task) => (
                <TaskRow key={task.id} task={task} hint="Add a due date to rank this." />
              ))}
            </ul>
          </>
        )}
        {done.length > 0 && (
          <>
            <h2>Done</h2>
            <ul className="rows">
              {done.map((task) => (
                <DoneRow key={task.id} task={task} />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
