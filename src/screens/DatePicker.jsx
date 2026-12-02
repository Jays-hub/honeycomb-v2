// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useState } from 'react'
import { dayOfMonth, formatDay, formatMonth, monthStart, monthWeeks, WEEKDAY_NAMES } from '../lib/time.js'

/**
 * A month calendar tied to the demo clock rather than the real date. Days before `min` or after
 * `max` can't be chosen.
 */
export default function DatePicker({ value, onChange, min, max, labelledBy }) {
  const [month, setMonth] = useState(() => monthStart(value ?? min))
  const first = monthStart(min)
  const last = monthStart(max)
  return (
    <div className="calendar" role="group" aria-labelledby={labelledBy}>
      <div className="cal-head">
        <button
          type="button"
          className="btn btn-small"
          disabled={month <= first}
          onClick={() => setMonth(monthStart(month, -1))}
        >
          <span aria-hidden="true">‹ </span>Previous month
        </button>
        <p className="cal-month" aria-live="polite">
          {formatMonth(month)}
        </p>
        <button
          type="button"
          className="btn btn-small"
          disabled={month >= last}
          onClick={() => setMonth(monthStart(month, 1))}
        >
          Next month<span aria-hidden="true"> ›</span>
        </button>
      </div>
      <table className="cal-grid">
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
              {week.map((day, i) => (
                <td key={day ?? `blank-${i}`}>
                  {day != null && (
                    <button
                      type="button"
                      className="cal-day"
                      aria-label={formatDay(day)}
                      aria-pressed={day === value}
                      aria-current={day === min ? 'date' : undefined}
                      disabled={day < min || day > max}
                      onClick={() => onChange(day)}
                    >
                      {dayOfMonth(day)}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">Days before today in the demo can't be chosen. Today has a gold outline.</p>
    </div>
  )
}
