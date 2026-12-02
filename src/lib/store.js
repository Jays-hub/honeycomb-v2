// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// Scenario state and the actions on it. Every function here is pure except load, save and clear.
import { DEMO_START, SCENARIOS } from '../data/scenarios.js'
import { CELLS, rank } from './rank.js'
import { addDays, expandSeries, formatDateTime, formatDuration, formatTime } from './time.js'

const VERSION = 2
const key = (id) => `honeycomb-v2-scenario-${id}`

export const ACCOUNTS = {
  canvas: { name: 'Canvas', what: 'deadlines', one: 'deadline' },
  google: { name: 'Google Calendar', what: 'class times', one: 'class time' },
}

export function initialState(id) {
  const scenario = SCENARIOS[id]
  const { canvas, google } = scenario.connected
  const synced = DEMO_START - 15
  return {
    version: VERSION,
    id,
    loggedIn: false,
    now: DEMO_START,
    tasks: scenario.tasks(),
    series: scenario.series(),
    skipped: [],
    canvas,
    google,
    synced: { canvas: canvas ? synced : null, google: google ? synced : null },
    cellOrder: [...CELLS],
    tipsDismissed: false,
    toast: null,
    nextId: 1,
  }
}

export function load(id) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key(id)))
    return saved?.version === VERSION ? { ...saved, toast: null } : initialState(id)
  } catch {
    return initialState(id)
  }
}

export const save = (state) => sessionStorage.setItem(key(state.id), JSON.stringify(state))
export const hasStarted = (id) => {
  try {
    return JSON.parse(sessionStorage.getItem(key(id)))?.loggedIn === true
  } catch {
    return false
  }
}
export const clear = (id) => sessionStorage.removeItem(key(id))

const EFFORT_BY_TYPE = [
  [/quiz/i, 30],
  [/exam|midterm|final|\btest\b/i, 120],
  [/\blab\b|report/i, 120],
  [/essay|paper|draft/i, 120],
  [/homework|\bhw\b|problem set/i, 90],
  [/reading/i, 45],
  [/discussion|\bpost\b/i, 25],
]

/** The estimate for a task with no expected time, by the task type its title names. */
export function defaultEffort(title) {
  return EFFORT_BY_TYPE.find(([pattern]) => pattern.test(title))?.[1] ?? 60
}

export const REPEATS = {
  daily: { label: 'Every day', days: 1, word: 'daily' },
  weekly: { label: 'Every week', days: 7, word: 'weekly' },
}

export const needsSetup = (state) => SCENARIOS[state.id].needsConnect && !(state.canvas && state.google)

/** Where a logged-in student lands: setup first if this scenario still needs it. */
export const homePathAfterLogin = (state) => `/${state.id}/${needsSetup(state) ? 'connect' : 'home'}`

/** Accounts this scenario started with that the student has since disconnected. */
export const disconnectedAccounts = (state) =>
  Object.keys(ACCOUNTS).filter((account) => SCENARIOS[state.id].connected[account] && !state[account])

/** Class and shift blocks between two times. */
export const blocksBetween = (state, from, to) => expandSeries(state.series, from, to)

/** Blocks from now until the last open deadline, which is all that ranking needs. */
export function rankingBlocks(state) {
  const dues = state.tasks.filter((t) => t.due != null && !t.done).map((t) => t.due)
  return blocksBetween(state, state.now, Math.max(state.now, ...dues))
}

export const ranking = (state) => rank(state.tasks, state.now, rankingBlocks(state), state.cellOrder)

/** The task the card suggests: the first ranked task not skipped, then what is under the line. */
export function cardTask(state) {
  const { order, below } = ranking(state)
  return [...order, ...below].find((task) => !state.skipped.includes(task.id)) ?? null
}

export const isDateChanged = (task) =>
  task.source === 'canvas' && task.canvasDue !== undefined && task.due !== task.canvasDue

export function sourceLabel(task) {
  if (isDateChanged(task)) return 'Changed by you'
  return task.source === 'canvas' ? 'From Canvas' : 'Added by you'
}

/** Later occurrences of a repeating task between two times, for the Week and Month views. */
export function upcomingRepeats(task, from, to) {
  if (!task.repeat || task.done || task.due == null) return []
  const step = REPEATS[task.repeat].days
  const dues = []
  for (let due = addDays(task.due, step); due <= to; due = addDays(due, step)) {
    if (due >= from) dues.push(due)
  }
  return dues
}

export const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? 'th'}`

const positionOf = (state, id) => {
  const index = ranking(state).order.findIndex((task) => task.id === id)
  return index === -1 ? null : index + 1
}

// Undo puts back everything an action can change, so an older Undo can never half-apply.
const snapshot = ({ now, tasks, series, skipped, canvas, google, synced, cellOrder, nextId }) => ({
  now,
  tasks,
  series,
  skipped,
  canvas,
  google,
  synced,
  cellOrder,
  nextId,
})
const withToast = (next, text, before) => ({
  ...next,
  toast: { text, undo: before ? snapshot(before) : null },
})

export const dismissToast = (state) => ({ ...state, toast: null })

/** Leaving a screen clears a plain confirmation, but one that offers Undo stays until dismissed. */
export const dismissPlainToast = (state) => (state.toast && !state.toast.undo ? dismissToast(state) : state)

export const logIn = (state) => ({ ...state, loggedIn: true })

export const logOut = (state) => ({
  ...state,
  loggedIn: false,
  toast: { text: 'Logged out. Your sample data stays until you close this tab or reset the demo.', undo: null },
})

export const dismissTips = (state) => ({ ...state, tipsDismissed: true })
export const showTips = (state) => withToast({ ...state, tipsDismissed: false }, 'The tips are back at the top of Home.')

export const undoLast = (state) =>
  state.toast?.undo ? { ...state, ...state.toast.undo, toast: { text: 'Undone.', undo: null } } : state

export function markDone(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const now = state.now + task.effort
  let tasks = state.tasks.map((t) => (t.id === id ? { ...t, done: true, clockMoved: t.effort } : t))
  let nextId = state.nextId
  let nextText = ''
  if (task.repeat && task.due != null) {
    const spawned = {
      ...task,
      id: `added-${nextId}`,
      due: addDays(task.due, REPEATS[task.repeat].days),
      done: false,
      clockMoved: undefined,
      spawnedId: undefined,
    }
    nextId += 1
    tasks = [...tasks.map((t) => (t.id === id ? { ...t, spawnedId: spawned.id } : t)), spawned]
    nextText = ` The next one is due ${formatDateTime(spawned.due)}.`
  }
  const next = { ...state, now, tasks, nextId, skipped: state.skipped.filter((other) => other !== id) }
  return withToast(
    next,
    `Marked ${task.title} done. The clock moved ahead ${formatDuration(task.effort)} to ${formatTime(now)}.${nextText}`,
    state,
  )
}

export function undoDone(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const spawned = state.tasks.find((t) => t.id === task.spawnedId && !t.done)
  const next = {
    ...state,
    now: state.now - (task.clockMoved ?? 0),
    tasks: state.tasks
      .filter((t) => t !== spawned)
      .map((t) => (t.id === id ? { ...t, done: false, clockMoved: undefined, spawnedId: undefined } : t)),
  }
  return withToast(next, `${task.title} is back on your list.`, state)
}

export function skip(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const next = { ...state, skipped: [...state.skipped, id] }
  return withToast(next, `Skipped ${task.title}. It stays in your list, marked Skipped.`, state)
}

export function unskip(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const next = { ...state, skipped: state.skipped.filter((other) => other !== id) }
  return withToast(next, `${task.title} is no longer skipped.`, state)
}

export const unskipAll = (state) => withToast({ ...state, skipped: [] }, 'Skipped tasks are back on the card.', state)

function buildFields(form) {
  const est = form.effort == null
  return {
    title: form.title,
    cell: form.cell,
    due: form.due,
    pct: form.pct,
    repeat: form.due == null ? null : (form.repeat ?? null),
    effort: est ? defaultEffort(form.title) : form.effort,
    effortEst: est,
  }
}

export function addTask(state, form) {
  const id = `added-${state.nextId}`
  const task = { id, source: 'user', done: false, ...buildFields(form) }
  const next = { ...state, nextId: state.nextId + 1, tasks: [...state.tasks, task] }
  const position = positionOf(next, id)
  let where = `It is under No due date in ${task.cell}.`
  if (task.due != null) {
    where = position ? `It ranks ${ordinal(position)}.` : "It is under Won't fit in time."
  }
  return withToast(next, `Added ${task.title}. ${where}`, state)
}

function movementText(before, after) {
  if (before === after || !before || !after) return ''
  return ` It moved from ${ordinal(before)} to ${ordinal(after)}.`
}

export function editTask(state, id, form) {
  const old = state.tasks.find((t) => t.id === id)
  const fields = buildFields(form)
  // A blank expected time keeps the current estimate rather than replacing it.
  const updated = form.effort == null && old.effortEst ? { ...fields, effort: old.effort } : fields
  const next = { ...state, tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updated } : t)) }
  const moved = movementText(positionOf(state, id), positionOf(next, id))
  const headline =
    old.due !== form.due && form.due != null
      ? `${form.title} is now due ${formatDateTime(form.due)}.`
      : `Saved ${form.title}.`
  return withToast(next, `${headline}${moved}`, state)
}

export function deleteTask(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const next = {
    ...state,
    tasks: state.tasks.filter((t) => t.id !== id),
    skipped: state.skipped.filter((other) => other !== id),
  }
  return withToast(next, `Deleted ${task.title}.`, state)
}

export function restoreCanvasDate(state, id) {
  const task = state.tasks.find((t) => t.id === id)
  const next = {
    ...state,
    tasks: state.tasks.map((t) => (t.id === id ? { ...t, due: t.canvasDue } : t)),
  }
  const moved = movementText(positionOf(state, id), positionOf(next, id))
  return withToast(next, `Restored the Canvas date for ${task.title}.${moved}`, state)
}

export function editSeries(state, id, fields) {
  const next = { ...state, series: state.series.map((s) => (s.id === id ? { ...s, ...fields } : s)) }
  return withToast(next, `Saved ${fields.title}. The change applies to every week.`, state)
}

export function deleteSeries(state, id) {
  const series = state.series.find((s) => s.id === id)
  const next = { ...state, series: state.series.filter((s) => s.id !== id) }
  return withToast(next, `Removed ${series.title} from every week.`, state)
}

export function moveCell(state, cell, step) {
  const order = [...state.cellOrder]
  const from = order.indexOf(cell)
  const to = from + step
  if (to < 0 || to >= order.length) return state
  ;[order[from], order[to]] = [order[to], order[from]]
  return withToast({ ...state, cellOrder: order }, `${cell} is now ${ordinal(to + 1)} in your cell order.`, state)
}

export function connectCanvas(state) {
  const fresh = SCENARIOS[state.id].canvasImport().filter((t) => !state.tasks.some((other) => other.id === t.id))
  return {
    ...state,
    canvas: true,
    synced: { ...state.synced, canvas: state.now },
    tasks: [...state.tasks, ...fresh],
    toast: null,
  }
}

export function connectGoogle(state) {
  const fresh = SCENARIOS[state.id].googleSeries().filter((s) => !state.series.some((other) => other.id === s.id))
  return {
    ...state,
    google: true,
    synced: { ...state.synced, google: state.now },
    series: [...state.series, ...fresh],
    toast: null,
  }
}

/** How many items an account brought in, which disconnecting it removes. */
export function importedCount(state, account) {
  return account === 'canvas'
    ? state.tasks.filter((t) => t.source === 'canvas').length
    : state.series.filter((s) => s.source === 'google').length
}

export function disconnect(state, account) {
  const count = importedCount(state, account)
  const canvasIds = new Set(state.tasks.filter((t) => t.source === 'canvas').map((t) => t.id))
  const next =
    account === 'canvas'
      ? {
          ...state,
          canvas: false,
          tasks: state.tasks.filter((t) => !canvasIds.has(t.id)),
          skipped: state.skipped.filter((id) => !canvasIds.has(id)),
        }
      : { ...state, google: false, series: state.series.filter((s) => s.source !== 'google') }
  const { name, what, one } = ACCOUNTS[account]
  return withToast(
    { ...next, synced: { ...state.synced, [account]: null } },
    `Disconnected ${name}. ${count} imported ${count === 1 ? one : what} left Honeycomb.`,
    state,
  )
}

export function syncNow(state, account) {
  const { name, what } = ACCOUNTS[account]
  return withToast(
    { ...state, synced: { ...state.synced, [account]: state.now } },
    `${name} is up to date. No new ${what} since the last sync.`,
  )
}
