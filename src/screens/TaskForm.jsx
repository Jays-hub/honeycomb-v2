// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useCallback, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { useScenario } from '../lib/ScenarioContext.js'
import { addTask, deleteTask, editTask, isDateChanged, REPEATS, restoreCanvasDate } from '../lib/store.js'
import { addDays, formatDateTime, formatDuration, minutesIntoDay, monthStart, startOfDay } from '../lib/time.js'
import { useEscape } from '../lib/useEscape.js'
import DatePicker from './DatePicker.jsx'

const toClock = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

function fromClock(text) {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}

const END_OF_DAY = '23:59'
const WHOLE = /^\d+$/

const Optional = () => <span className="optional">Optional</span>

/** Splits a duration into the Hours and Minutes boxes. */
function effortBoxes(task) {
  if (!task || task.effortEst) return ['', '']
  const hours = Math.floor(task.effort / 60)
  const minutes = task.effort % 60
  return [hours ? String(hours) : '', minutes || !hours ? String(minutes) : '']
}

export default function TaskForm() {
  const [state, update] = useScenario()
  const { taskId } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { state: nav } = useLocation()
  const task = taskId ? state.tasks.find((t) => t.id === taskId) : null

  const backTo = nav?.from ?? `/${state.id}/home`
  const goBack = useCallback(() => navigate(backTo), [navigate, backTo])
  useEscape(goBack)

  const today = startOfDay(state.now)
  const tomorrow = addDays(today, 1)
  const [initialHours, initialMinutes] = effortBoxes(task)

  const [title, setTitle] = useState(task?.title ?? '')
  const [cell, setCell] = useState(task?.cell ?? params.get('cell') ?? state.cellOrder[0])
  const [day, setDay] = useState(task?.due != null ? startOfDay(task.due) : null)
  const [time, setTime] = useState(task?.due != null ? toClock(minutesIntoDay(task.due)) : '')
  const [picking, setPicking] = useState(task?.due != null && ![today, tomorrow].includes(startOfDay(task.due)))
  const [hours, setHours] = useState(initialHours)
  const [minutes, setMinutes] = useState(initialMinutes)
  const [pct, setPct] = useState(task?.pct != null ? String(task.pct) : '')
  const [repeat, setRepeat] = useState(task?.repeat ?? '')
  const [errors, setErrors] = useState({})

  if (taskId && !task) return <Navigate to={`/${state.id}/home`} replace />

  const canRepeat = task?.source !== 'canvas'
  const lastDay = addDays(monthStart(state.now, 6), -1)

  const chooseDay = (value) => {
    setDay(value)
    if (!time) setTime(END_OF_DAY)
  }

  const choosePreset = (value) => {
    chooseDay(value)
    setPicking(false)
  }

  const clearDue = () => {
    setDay(null)
    setTime('')
    setPicking(false)
  }

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    let due = null
    if (!title.trim()) found.title = 'Enter a title for this task.'
    if (day != null) {
      due = day + fromClock(time || END_OF_DAY)
      if (due < state.now && due !== task?.due) {
        found.due = `That time has passed. It is ${formatDateTime(state.now)} in this demo, so choose a later day or time.`
      }
    }
    if (repeat && day == null) found.due = 'Choose a due date so Honeycomb knows when this task repeats.'

    let effort = null
    const h = hours.trim()
    const m = minutes.trim()
    if (h || m) {
      if ((h && !WHOLE.test(h)) || (m && !WHOLE.test(m))) {
        found.effort = 'Use whole numbers, like 1 in Hours and 30 in Minutes.'
      } else if (Number(m || 0) > 59) {
        found.effort = 'Minutes go up to 59. Put whole hours in the Hours box.'
      } else {
        effort = Number(h || 0) * 60 + Number(m || 0)
        if (effort === 0) found.effort = 'Enter a time above 0, or leave both boxes blank for an estimate.'
      }
    }

    const weight = pct.trim() === '' ? null : Number(pct)
    if (weight != null && !(weight > 0 && weight <= 100)) {
      found.pct = 'Enter a number above 0 and up to 100, or leave this blank.'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const form = { title: title.trim(), cell, due, effort, pct: weight, repeat: repeat || null }
    if (task) update(editTask, task.id, form)
    else update(addTask, form)
    navigate(backTo, { state: { keepToast: true } })
  }

  const remove = () => {
    update(deleteTask, task.id)
    navigate(backTo, { state: { keepToast: true } })
  }

  const fieldError = (name) =>
    errors[name] && (
      <p className="error" role="alert" id={`${name}-error`}>
        {errors[name]}
      </p>
    )

  const preset = (label, pressed, onClick) => (
    <button type="button" className="btn btn-small btn-toggle" aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  )

  return (
    <div className="narrow">
      <h1>{task ? 'Edit task' : 'Add task'}</h1>
      <p className="form-note">Only a title is needed. The more you fill in, the better Honeycomb can rank it.</p>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            autoFocus={!task}
            value={title}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
            onChange={(e) => setTitle(e.target.value)}
          />
          {fieldError('title')}
        </div>

        <div className="field">
          <label htmlFor="cell">Cell</label>
          <select id="cell" value={cell} onChange={(e) => setCell(e.target.value)}>
            {state.cellOrder.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <p className="hint">The part of your life this belongs to. Cells are explained under Help.</p>
        </div>

        <fieldset className="field">
          <legend id="due-label">
            Due date <Optional />
          </legend>
          <div className="actions" role="group" aria-label="Due date">
            {preset('Tonight', day === today && !picking, () => choosePreset(today))}
            {preset('Tomorrow', day === tomorrow && !picking, () => choosePreset(tomorrow))}
            {preset('Pick a date', picking, () => setPicking(true))}
            {preset('No due date', day == null && !picking, clearDue)}
          </div>
          {picking && <DatePicker value={day} onChange={chooseDay} min={today} max={lastDay} labelledBy="due-label" />}
          {day != null && (
            <div className="field time-field">
              <label htmlFor="time">Time</label>
              <input
                id="time"
                type="time"
                value={time}
                aria-invalid={Boolean(errors.due)}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          )}
          <p className="due-summary" aria-live="polite">
            {day != null
              ? `Due ${formatDateTime(day + fromClock(time || END_OF_DAY))}.`
              : picking
                ? 'Choose a day on the calendar. Until you do, this task has no due date.'
                : 'No due date. Honeycomb lists it under No due date until you add one.'}
          </p>
          {fieldError('due')}
          {task && isDateChanged(task) && (
            <div className="restore">
              <span className="tag">Changed by you</span>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => {
                  update(restoreCanvasDate, task.id)
                  navigate(backTo, { state: { keepToast: true } })
                }}
              >
                Restore Canvas date
              </button>
            </div>
          )}
        </fieldset>

        <fieldset className="field">
          <legend>
            Expected time <Optional />
          </legend>
          <div className="duration">
            <label className="duration-part">
              <input
                id="effort-hours"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={hours}
                placeholder={task?.effortEst ? String(Math.floor(task.effort / 60)) : '0'}
                aria-invalid={Boolean(errors.effort)}
                onChange={(e) => setHours(e.target.value)}
              />
              <span>Hours</span>
            </label>
            <label className="duration-part">
              <input
                id="effort-minutes"
                type="number"
                min="0"
                max="59"
                step="5"
                inputMode="numeric"
                value={minutes}
                placeholder={task?.effortEst ? String(task.effort % 60) : '0'}
                aria-invalid={Boolean(errors.effort)}
                onChange={(e) => setMinutes(e.target.value)}
              />
              <span>Minutes</span>
            </label>
          </div>
          <p className="hint">
            {task?.effortEst
              ? `Now an estimate of ${formatDuration(task.effort)}. Leave both boxes blank to keep it.`
              : 'Leave both boxes blank and Honeycomb estimates from the type of task, marked Est.'}
          </p>
          {fieldError('effort')}
        </fieldset>

        <div className="field">
          <label htmlFor="pct">
            % of course grade <Optional />
          </label>
          <input
            id="pct"
            inputMode="decimal"
            value={pct}
            aria-invalid={Boolean(errors.pct)}
            onChange={(e) => setPct(e.target.value)}
          />
          <p className="hint">How much of the course grade this is worth, never your score. It decides what goes when the night is too full.</p>
          {fieldError('pct')}
        </div>

        {canRepeat && (
          <div className="field">
            <label htmlFor="repeat">
              Repeats <Optional />
            </label>
            <select id="repeat" value={repeat} onChange={(e) => setRepeat(e.target.value)}>
              <option value="">Does not repeat</option>
              {Object.entries(REPEATS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <p className="hint">Mark it done and the next one is added with the same details.</p>
          </div>
        )}

        <div className="form-actions">
          <div className="actions">
            <button type="submit" className="btn btn-primary">
              Save task
            </button>
            <button type="button" className="btn" onClick={goBack}>
              Cancel
            </button>
          </div>
          {task && (
            <button type="button" className="btn btn-danger" onClick={remove}>
              Delete task
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
