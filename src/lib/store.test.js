// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// The V2 actions: repeating tasks, delete, accounts, cell order and Undo.
import { describe, expect, it } from 'vitest'
import {
  addTask,
  cardTask,
  connectCanvas,
  deleteSeries,
  deleteTask,
  disconnect,
  dismissPlainToast,
  editSeries,
  initialState,
  markDone,
  moveCell,
  ranking,
  rankingBlocks,
  undoDone,
  undoLast,
  upcomingRepeats,
} from './store.js'
import { spareTime } from './rank.js'
import { at } from './time.js'

const s3 = () => ({ ...initialState('3'), loggedIn: true })
const byId = (state, id) => state.tasks.find((t) => t.id === id)

describe('repeating tasks', () => {
  it('schedules the next one when a repeating task is done, and Undo done removes it', () => {
    const done = markDone(s3(), 'gym')
    const next = done.tasks.find((t) => t.title === 'Gym session' && !t.done)
    expect(next.due).toBe(at(16, 20, 0))
    expect(done.toast.text).toContain('The next one is due Mon, Nov 16, 8:00 PM.')
    const undone = undoDone(done, 'gym')
    expect(undone.tasks.filter((t) => t.title === 'Gym session')).toHaveLength(1)
    expect(byId(undone, 'gym').done).toBe(false)
  })

  it('projects later occurrences without ranking them twice', () => {
    const state = s3()
    expect(upcomingRepeats(byId(state, 'gym'), at(8), at(30, 23, 59))).toEqual([at(16, 20, 0), at(23, 20, 0), at(30, 20, 0)])
    expect(ranking(state).order.filter((t) => t.title === 'Gym session')).toHaveLength(1)
  })

  it('drops the repeat when the due date is removed', () => {
    const state = addTask(s3(), { title: 'Laundry', cell: 'Personal goals', due: null, effort: 30, pct: null, repeat: 'weekly' })
    expect(state.tasks.at(-1).repeat).toBeNull()
  })
})

describe('Undo', () => {
  it('brings back a deleted task', () => {
    const state = deleteTask(s3(), 'budget')
    expect(byId(state, 'budget')).toBeUndefined()
    expect(byId(undoLast(state), 'budget')).toBeTruthy()
  })

  it('outlives a change of screen, while a plain confirmation does not', () => {
    const withUndo = deleteTask(s3(), 'budget')
    expect(dismissPlainToast(withUndo).toast).not.toBeNull()
    const plain = undoLast(withUndo)
    expect(dismissPlainToast(plain).toast).toBeNull()
  })

  it('restores classes and shifts as well as tasks', () => {
    const removed = deleteSeries(s3(), 'work-shift')
    expect(removed.series.some((s) => s.id === 'work-shift')).toBe(false)
    expect(undoLast(removed).series.some((s) => s.id === 'work-shift')).toBe(true)
  })
})

describe('accounts', () => {
  it('disconnecting Canvas removes imported tasks only, and reconnecting brings them back', () => {
    const off = disconnect(s3(), 'canvas')
    expect(off.canvas).toBe(false)
    expect(off.tasks.some((t) => t.source === 'canvas')).toBe(false)
    expect(byId(off, 'motor-parts')).toBeTruthy()
    expect(off.toast.text).toBe('Disconnected Canvas. 3 imported deadlines left Honeycomb.')
    const back = connectCanvas(off)
    expect(byId(back, 'phys-reading')).toBeTruthy()
  })

  it('disconnecting Google Calendar frees the class times', () => {
    const off = disconnect(s3(), 'google')
    expect(off.series.map((s) => s.id)).toEqual(['work-shift'])
  })
})

describe('classes and shifts', () => {
  it('moving the work shift changes the gym session\'s spare time', () => {
    const spare = (state) => spareTime(byId(state, 'gym'), state.now, rankingBlocks(state))
    const moved = editSeries(s3(), 'work-shift', { title: 'Work shift', days: [2, 4] })
    expect(moved.toast.text).toContain('applies to every week')
    expect(spare(moved)).toBe(spare(s3()) + 240)
  })
})

describe('cell order', () => {
  it('moves a cell and keeps it inside the list', () => {
    const state = moveCell(s3(), 'Clubs', -1)
    expect(state.cellOrder.slice(0, 2)).toEqual(['Clubs', 'Classes'])
    expect(moveCell(state, 'Clubs', -1)).toBe(state)
    expect(cardTask(state).title).toBe('Order motor parts')
  })
})
