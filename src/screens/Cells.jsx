// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router'
import { priorityMap } from '../lib/rank.js'
import { useScenario } from '../lib/ScenarioContext.js'
import { moveCell, ranking } from '../lib/store.js'
import { DoneRow, TaskRow } from './shared.jsx'

const progress = (tasks, cell) => {
  const inCell = tasks.filter((t) => t.cell === cell)
  return { done: inCell.filter((t) => t.done).length, total: inCell.length }
}

function Reorder({ onDone }) {
  const [state, update] = useScenario()
  const last = state.cellOrder.length - 1
  return (
    <section className="panel" aria-labelledby="reorder-title">
      <h2 id="reorder-title">Change the cell order</h2>
      <p className="hint">The cell at the top wins a tie in your ranked list.</p>
      <ol className="reorder">
        {state.cellOrder.map((cell, i) => (
          <li key={cell}>
            <span className="reorder-name">
              {i + 1}. {cell}
            </span>
            <span className="actions">
              <button type="button" className="btn btn-small" disabled={i === 0} aria-label={`Move ${cell} up`} onClick={() => update(moveCell, cell, -1)}>
                Move up
              </button>
              <button type="button" className="btn btn-small" disabled={i === last} aria-label={`Move ${cell} down`} onClick={() => update(moveCell, cell, 1)}>
                Move down
              </button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn-ink" onClick={onDone}>
        Done
      </button>
    </section>
  )
}

export function CellsOverview() {
  const [state] = useScenario()
  const [reordering, setReordering] = useState(false)
  return (
    <div>
      <h1>Cells</h1>
      <p>
        Each cell is one part of your life. Its honeycomb fills with gold as its tasks get done. Ties in your ranked
        list go to the cell that comes first here.
      </p>
      {reordering ? (
        <Reorder onDone={() => setReordering(false)} />
      ) : (
        <button type="button" className="btn" onClick={() => setReordering(true)}>
          Change order
        </button>
      )}
      <ol className="comb">
        {state.cellOrder.map((cell) => {
          const { done, total } = progress(state.tasks, cell)
          const fill = total === 0 ? 0 : Math.round((done / total) * 100)
          return (
            <li key={cell}>
              <Link className="hex" style={{ '--fill': `${fill}%` }} to={`/${state.id}/cells/${encodeURIComponent(cell)}`}>
                <span className="hex-name">{cell}</span>
                <span className="hex-count">
                  {done} of {total} done
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function CellDetail() {
  const [state] = useScenario()
  const { pathname } = useLocation()
  const { cell } = useParams()
  if (!state.cellOrder.includes(cell)) return <Navigate to={`/${state.id}/cells`} replace />

  const result = ranking(state)
  const labels = priorityMap(result)
  const inCell = (task) => task.cell === cell
  const ranked = [...result.order, ...result.below].filter(inCell)
  const undated = state.tasks.filter((t) => inCell(t) && t.due == null && !t.done)
  const done = state.tasks.filter((t) => inCell(t) && t.done)
  const { done: doneCount, total } = progress(state.tasks, cell)

  return (
    <div className="narrow">
      <p>
        <Link to={`/${state.id}/cells`}>Back to Cells</Link>
      </p>
      <h1>{cell}</h1>
      <div className="list-head">
        <p className="count">
          {doneCount} of {total} done
        </p>
        <Link className="btn btn-primary" to={`/${state.id}/add?cell=${encodeURIComponent(cell)}`} state={{ from: pathname }}>
          Add task
        </Link>
      </div>
      {total === 0 && <p className="empty">No tasks in this cell yet.</p>}
      {ranked.length > 0 && (
        <ol className="rows">
          {ranked.map((task) => (
            <TaskRow key={task.id} task={task} priority={labels.get(task.id)} skipped={state.skipped.includes(task.id)} />
          ))}
        </ol>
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
  )
}
