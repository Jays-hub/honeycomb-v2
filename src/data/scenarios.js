// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// Fictional sample data for the three scenarios, from docs/build-notes.md.
import { at } from '../lib/time.js'

export const DEMO_START = at(8, 19, 0)
export const SAMPLE_FEED_LINK = 'https://canvas.example.edu/feeds/calendars/user_SAMPLE.ics'

const task = (id, title, cell, due, effort, extra = {}) => ({
  id,
  title,
  cell,
  due,
  effort,
  pct: null,
  effortEst: true,
  repeat: null,
  source: 'user',
  done: false,
  ...extra,
})

const canvas = (due) => ({ source: 'canvas', canvasDue: due })
const canvasTask = (id, title, due, effort, pct = null) =>
  task(id, title, 'Classes', due, effort, { pct, ...canvas(due) })

export const QUIZ = { title: 'HIST 2111 Reading Quiz', due: at(8, 21, 0), effort: 45, pct: 3 }

// Fall 2026 classes run from Aug 17 to Dec 4, with none over Thanksgiving.
const TERM_START = at(17, 0, 0, 8)
const CLASSES_END = at(4, 23, 59, 12)
const THANKSGIVING = [25, 26, 27].map((day) => at(day))
const [MON, TUE, WED, THU, FRI] = [1, 2, 3, 4, 5]

/** A class or shift that repeats on the same weekdays and times. */
function series(id, title, kind, source, place, days, [sh, sm], [eh, em], extra = {}) {
  return {
    id,
    title,
    kind,
    source,
    place,
    days,
    start: sh * 60 + sm,
    end: eh * 60 + em,
    from: TERM_START,
    until: CLASSES_END,
    skip: THANKSGIVING,
    ...extra,
  }
}

const googleClass = (id, title, place, days, start, end) =>
  series(id, title, 'class', 'google', place, days, start, end)

const CLASS_SERIES_1 = [
  googleClass('cs1332-class', 'CS 1332 class', 'Klaus 1443', [MON, WED, FRI], [10, 0], [10, 50]),
  googleClass('phys2212-class', 'PHYS 2212 class', 'Howey L2', [TUE, THU], [9, 30], [10, 45]),
  googleClass('inta1200-class', 'INTA 1200 class', 'Habersham 133', [TUE, THU], [12, 30], [13, 45]),
  googleClass('econ2100-class', 'ECON 2100 class', 'Old CE 104', [MON, WED], [14, 0], [15, 15]),
  googleClass('hist2111-class', 'HIST 2111 class', 'Skiles 249', [MON, WED], [15, 30], [16, 45]),
]

export const SCENARIO_2_SERIES = [
  googleClass('math-class', 'MATH 1554 class', 'Skiles 268', [MON, WED, FRI], [9, 30], [10, 20]),
  googleClass('chem-class', 'CHEM 1310 class', 'Boggs B9', [TUE, THU], [11, 0], [12, 15]),
  googleClass('cs1301-class', 'CS 1301 class', 'Clough 144', [MON, WED, FRI], [13, 0], [13, 50]),
]

const CLASS_SERIES_3 = [
  googleClass('phys2211-class', 'PHYS 2211 class', 'Howey L1', [MON, WED, FRI], [11, 0], [11, 50]),
]

// The student added their shifts. The recreation center closes on Thanksgiving Day only.
const WORK_SERIES_3 = [
  series('work-shift', 'Work shift', 'work', 'user', 'Campus Recreation Center', [MON, THU], [14, 0], [18, 0], {
    until: at(18, 23, 59, 12),
    skip: [at(26)],
  }),
]

export const SCENARIO_2_IMPORT = [
  canvasTask('chem-prep', 'CHEM 1310 Lab Prep', at(10, 9, 0), 45),
  canvasTask('math-hw9', 'MATH 1554 Homework 9', at(11, 23, 59), 90),
  canvasTask('engl-draft', 'ENGL 1102 Essay Draft', at(12, 17, 0), 120),
  canvasTask('cs-hw7', 'CS 1301 Homework 7', at(13, 17, 0), 90),
]

const SCENARIO_1_IMPORT = [
  canvasTask('phys-lab', 'PHYS 2212 Lab Report 7', at(8, 23, 59), 135, 10),
  canvasTask('cs-hw6', 'CS 1332 Homework 6', at(8, 23, 59), 75, 4),
  canvasTask('inta-resp', 'INTA 1200 Reading Response', at(8, 23, 59), 35, 2),
  canvasTask('econ-post', 'ECON 2100 Discussion Post', at(8, 23, 59), 25, 1),
]

const SCENARIO_3_IMPORT = [
  canvasTask('phys-reading', 'PHYS 2211 Reading', at(9, 10, 0), 60),
  canvasTask('phys-ps8', 'PHYS 2211 Problem Set 8', at(18, 23, 59), 90),
  canvasTask('phys-lab9', 'PHYS 2211 Lab Report 9', at(4, 17, 0, 12), 120),
]

const copy = (list) => list.map((item) => ({ ...item }))

/**
 * Each scenario's starting tasks and blocks, which accounts start connected, and what connecting
 * Canvas or Google Calendar brings in.
 */
export const SCENARIOS = {
  1: {
    id: '1',
    name: 'Tonight\'s deadlines',
    summary: 'Several deadlines are due tonight, and a quiz is missing from the app.',
    needsConnect: false,
    connected: { canvas: true, google: false },
    canvasImport: () => copy(SCENARIO_1_IMPORT),
    googleSeries: () => copy(CLASS_SERIES_1),
    tasks: () => copy(SCENARIO_1_IMPORT),
    series: () => [],
  },
  2: {
    id: '2',
    name: 'First-time setup and a wrong date',
    summary: 'A first-year student connects Canvas and Google Calendar, then fixes a date.',
    needsConnect: true,
    connected: { canvas: false, google: false },
    canvasImport: () => copy(SCENARIO_2_IMPORT),
    googleSeries: () => copy(SCENARIO_2_SERIES),
    tasks: () => [],
    series: () => [],
  },
  3: {
    id: '3',
    name: 'Balancing the week',
    summary: 'A club member with a job checks where the whole week stands.',
    needsConnect: false,
    connected: { canvas: true, google: true },
    canvasImport: () => copy(SCENARIO_3_IMPORT),
    googleSeries: () => copy(CLASS_SERIES_3),
    tasks: () => {
      const [reading, ps8, lab9] = copy(SCENARIO_3_IMPORT)
      return [
        task('motor-parts', 'Order motor parts', 'Clubs', at(8, 22, 0), 30),
        reading,
        task('gym', 'Gym session', 'Health', at(9, 20, 0), 60, { repeat: 'weekly' }),
        task('budget', 'Update robotics budget sheet', 'Clubs', at(14, 17, 0), 45),
        task('tools', 'Reserve workshop tools', 'Clubs', at(6, 17, 0), 30, { done: true }),
        task('notes', 'Send meeting notes', 'Clubs', at(7, 12, 0), 15, { done: true }),
        ps8,
        task('resume', 'Update resume', 'Personal goals', at(28, 17, 0), 60),
        task('exam-study', 'Study for PHYS 2211 Exam 3', 'Classes', at(1, 21, 0, 12), 180),
        lab9,
      ]
    },
    series: () => [...copy(WORK_SERIES_3), ...copy(CLASS_SERIES_3)],
  },
}
