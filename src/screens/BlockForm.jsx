// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useCallback, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { useScenario } from '../lib/ScenarioContext.js'
import { deleteSeries, editSeries } from '../lib/store.js'
import { WEEKDAY_NAMES } from '../lib/time.js'
import { useEscape } from '../lib/useEscape.js'

const toClock = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const fromClock = (text) => {
  const [hours, minutes] = text.split(':').map(Number)
  return hours * 60 + minutes
}
const KIND_NAMES = { class: 'class', work: 'work shift' }

/** Edits a repeating class or shift. A change applies to every week it repeats. */
export default function BlockForm() {
  const [state, update] = useScenario()
  const { seriesId } = useParams()
  const navigate = useNavigate()
  const { state: nav } = useLocation()
  const series = state.series.find((s) => s.id === seriesId)
  const backTo = nav?.from ?? `/${state.id}/week`
  const goBack = useCallback(() => navigate(backTo), [navigate, backTo])
  useEscape(goBack)

  const [title, setTitle] = useState(series?.title ?? '')
  const [place, setPlace] = useState(series?.place ?? '')
  const [days, setDays] = useState(series?.days ?? [])
  const [start, setStart] = useState(series ? toClock(series.start) : '')
  const [end, setEnd] = useState(series ? toClock(series.end) : '')
  const [errors, setErrors] = useState({})

  if (!series) return <Navigate to={`/${state.id}/week`} replace />

  const kind = KIND_NAMES[series.kind] ?? 'block'
  const toggleDay = (day) => setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort())

  const submit = (event) => {
    event.preventDefault()
    const found = {}
    if (!title.trim()) found.title = `Enter a name for this ${kind}.`
    if (days.length === 0) found.days = 'Choose at least one day of the week.'
    if (!start || !end) found.time = 'Enter a start time and an end time.'
    else if (fromClock(end) <= fromClock(start)) found.time = 'The end time has to be after the start time.'
    setErrors(found)
    if (Object.keys(found).length > 0) return
    update(editSeries, series.id, {
      title: title.trim(),
      place: place.trim(),
      days,
      start: fromClock(start),
      end: fromClock(end),
    })
    navigate(backTo, { state: { keepToast: true } })
  }

  const remove = () => {
    update(deleteSeries, series.id)
    navigate(backTo, { state: { keepToast: true } })
  }

  const fieldError = (name) =>
    errors[name] && (
      <p className="error" role="alert">
        {errors[name]}
      </p>
    )

  return (
    <div className="narrow">
      <h1>Edit {kind}</h1>
      <p className="note">
        {series.source === 'google'
          ? 'From Google Calendar. Changes here stay in Honeycomb and don\'t change Google Calendar.'
          : 'Added by you.'}{' '}
        Honeycomb doesn&apos;t plan work during classes and shifts, so changing this changes your free time and
        your ranked list. Changes apply to every week.
      </p>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="block-title">Name</label>
          <input id="block-title" value={title} aria-invalid={Boolean(errors.title)} onChange={(e) => setTitle(e.target.value)} />
          {fieldError('title')}
        </div>
        <div className="field">
          <label htmlFor="block-place">Place</label>
          <input id="block-place" value={place} onChange={(e) => setPlace(e.target.value)} />
        </div>
        <fieldset className="field">
          <legend>Days</legend>
          <div className="day-picks">
            {WEEKDAY_NAMES.map((name, day) => (
              <label key={name} className="day-pick">
                <input type="checkbox" checked={days.includes(day)} onChange={() => toggleDay(day)} />
                <span>{name}</span>
              </label>
            ))}
          </div>
          {fieldError('days')}
        </fieldset>
        <div className="due-fields">
          <div className="field">
            <label htmlFor="block-start">Starts</label>
            <input id="block-start" type="time" value={start} aria-invalid={Boolean(errors.time)} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="block-end">Ends</label>
            <input id="block-end" type="time" value={end} aria-invalid={Boolean(errors.time)} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        {fieldError('time')}
        <div className="form-actions">
          <div className="actions">
            <button type="submit" className="btn btn-primary">
              Save changes
            </button>
            <button type="button" className="btn" onClick={goBack}>
              Cancel
            </button>
          </div>
          <button type="button" className="btn btn-danger" onClick={remove}>
            Remove from every week
          </button>
        </div>
      </form>
    </div>
  )
}
