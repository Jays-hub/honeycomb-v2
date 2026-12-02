// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { Link, useSearchParams } from 'react-router'
import { useScenario } from '../lib/ScenarioContext.js'
import { blocksBetween, REPEATS, upcomingRepeats } from '../lib/store.js'
import {
  addDays,
  dayOfMonth,
  formatDay,
  formatMonth,
  formatShortDate,
  formatTime,
  monthStart,
  monthWeeks,
  startOfDay,
  startOfWeek,
  WEEKDAY_NAMES,
} from '../lib/time.js'
import { KINDS, useBackState } from '../lib/display.js'
import { Legend } from './shared.jsx'

const WEEKS = { min: -4, max: 20 }
const MONTHS = { min: -1, max: 5 }
const clamp = (value, { min, max }) => Math.min(max, Math.max(min, Number.isInteger(value) ? value : 0))

/** Everything on the calendar between two times: tasks due, upcoming repeats, classes and shifts. */
function itemsBetween(state, from, to) {
  const tasks = state.tasks
    .filter((t) => t.due != null && t.due >= from && t.due < to)
    .map((task) => ({ key: task.id, at: task.due, kind: 'task', task }))
  const repeats = state.tasks.flatMap((task) =>
    upcomingRepeats(task, from, to - 1).map((due) => ({ key: `${task.id}@${due}`, at: due, kind: 'repeat', task })),
  )
  const blocks = blocksBetween(state, from, to).map((block) => ({
    key: block.id,
    at: block.start,
    kind: block.kind,
    block,
  }))
  return [...blocks, ...tasks, ...repeats].sort((a, b) => a.at - b.at)
}

function Item({ item }) {
  const [state] = useScenario()
  const back = useBackState()
  const { kind, task, block } = item
  if (block) {
    return (
      <li className={`item item-${kind}`}>
        <span className="item-when">
          {formatTime(block.start)} to {formatTime(block.end)}
        </span>
        <span>
          <Link to={`/${state.id}/block/${block.seriesId}`} state={back}>
            {block.title}
          </Link>
          , {block.place} <span className="tag">{KINDS[kind].tag}</span>
        </span>
      </li>
    )
  }
  const done = kind === 'task' && task.done
  return (
    <li className={`item item-${kind}${done ? ' item-done' : ''}`}>
      <span className="item-when">Due {formatTime(item.at)}</span>
      <span>
        <Link to={`/${state.id}/task/${task.id}`} state={back}>
          {task.title}
        </Link>{' '}
        <span className="tag">
          {done ? 'Done' : kind === 'repeat' ? `Repeats ${REPEATS[task.repeat].word}` : `Task · ${task.cell}`}
        </span>
      </span>
    </li>
  )
}

function DayItems({ items }) {
  if (items.length === 0) return <p className="empty">Nothing scheduled</p>
  return (
    <ul>
      {items.map((item) => (
        <Item key={item.key} item={item} />
      ))}
    </ul>
  )
}

function WeekView({ offset, go }) {
  const [state] = useScenario()
  const start = addDays(startOfWeek(state.now), offset * 7)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const today = startOfDay(state.now)
  const items = itemsBetween(state, start, addDays(start, 7))
  return (
    <>
      <div className="period-nav" role="group" aria-label="Choose a week">
        <button type="button" className="btn btn-small" disabled={offset <= WEEKS.min} onClick={() => go({ w: offset - 1 })}>
          <span aria-hidden="true">‹ </span>Previous week
        </button>
        <button type="button" className="btn btn-small btn-toggle" aria-pressed={offset === 0} onClick={() => go({ w: 0 })}>
          This week
        </button>
        <button type="button" className="btn btn-small" disabled={offset >= WEEKS.max} onClick={() => go({ w: offset + 1 })}>
          Next week<span aria-hidden="true"> ›</span>
        </button>
      </div>
      <h2 className="period-title" aria-live="polite">
        {formatShortDate(start)} to {formatShortDate(addDays(start, 6))}
        {offset === 0 && <span className="tag tag-strong">This week</span>}
      </h2>
      <ol className="days">
        {days.map((day) => (
          <li key={day} className={day === today ? 'day day-today' : 'day'}>
            <h3>
              {formatDay(day)}
              {day === today && <span className="tag tag-strong">Today</span>}
            </h3>
            <DayItems items={items.filter((item) => startOfDay(item.at) === day)} />
          </li>
        ))}
      </ol>
    </>
  )
}

function MonthView({ offset, selected, go }) {
  const [state] = useScenario()
  const month = monthStart(state.now, offset)
  const next = monthStart(state.now, offset + 1)
  const today = startOfDay(state.now)
  const items = itemsBetween(state, month, next)
  const chosen = selected >= month && selected < next ? selected : today >= month && today < next ? today : month
  const on = (day) => items.filter((item) => startOfDay(item.at) === day)
  return (
    <>
      <div className="period-nav" role="group" aria-label="Choose a month">
        <button type="button" className="btn btn-small" disabled={offset <= MONTHS.min} onClick={() => go({ m: offset - 1 })}>
          <span aria-hidden="true">‹ </span>Previous month
        </button>
        <button type="button" className="btn btn-small btn-toggle" aria-pressed={offset === 0} onClick={() => go({ m: 0 })}>
          This month
        </button>
        <button type="button" className="btn btn-small" disabled={offset >= MONTHS.max} onClick={() => go({ m: offset + 1 })}>
          Next month<span aria-hidden="true"> ›</span>
        </button>
      </div>
      <h2 className="period-title" aria-live="polite">
        {formatMonth(month)}
      </h2>
      <p className="hint">Choose a day to see everything on it.</p>
      <table className="month">
        <thead>
          <tr>
            {WEEKDAY_NAMES.map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((week) => (
            <tr key={week.find(Boolean)}>
              {week.map((day, i) => {
                if (day == null) return <td key={`blank-${i}`} />
                const dayItems = on(day)
                return (
                  <td key={day}>
                    <button
                      type="button"
                      className={day === today ? 'month-day month-today' : 'month-day'}
                      aria-pressed={day === chosen}
                      aria-label={`${formatDay(day)}, ${dayItems.length} ${dayItems.length === 1 ? 'item' : 'items'}`}
                      onClick={() => go({ m: offset, d: day })}
                    >
                      <span className="month-date">{dayOfMonth(day)}</span>
                      <span className="month-marks" aria-hidden="true">
                        {dayItems.slice(0, 4).map((item) => (
                          <span key={item.key} className={`mark mark-${item.kind}`}>
                            <span className="mark-text">{item.block?.title ?? item.task.title}</span>
                          </span>
                        ))}
                        {dayItems.length > 4 && <span className="mark-more">+{dayItems.length - 4} more</span>}
                      </span>
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <section className="agenda" aria-live="polite">
        <h3>
          {formatDay(chosen)}
          {chosen === today && <span className="tag tag-strong">Today</span>}
        </h3>
        <DayItems items={on(chosen)} />
      </section>
    </>
  )
}

export default function Week() {
  const [params, setParams] = useSearchParams()
  const month = params.get('view') === 'month'
  const go = (next) => {
    const wanted = { ...(month ? { view: 'month' } : {}), ...next }
    setParams(Object.fromEntries(Object.entries(wanted).map(([name, value]) => [name, String(value)])))
  }
  const switchTo = (view) => setParams(view === 'month' ? { view: 'month' } : {})

  return (
    <div className="week">
      <h1>{month ? 'Your month' : 'Your week'}</h1>
      <div className="view-switch" role="group" aria-label="Choose a view">
        <button type="button" className="btn btn-small btn-toggle" aria-pressed={!month} onClick={() => switchTo('week')}>
          Week view
        </button>
        <button type="button" className="btn btn-small btn-toggle" aria-pressed={month} onClick={() => switchTo('month')}>
          Month view
        </button>
      </div>
      <Legend />
      {month ? (
        <MonthView offset={clamp(Number(params.get('m')), MONTHS)} selected={Number(params.get('d'))} go={go} />
      ) : (
        <WeekView offset={clamp(Number(params.get('w')), WEEKS)} go={go} />
      )}
      <p className="hint">
        Tasks open to edit. Classes and shifts open to change their days, times or place for every week.
      </p>
    </div>
  )
}
