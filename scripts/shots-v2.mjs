// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// The V2 "after" walk-through. Shot numbers match shots-v1.mjs wherever the step still exists, so
// v1-before/s1-05-*.png and v2-after/s1-05-*.png show the same step. New screens get new numbers.

const card = (page) => page.locator('section.card')
const click = (page, name) => page.getByRole('button', { name, exact: true }).first().click()
const link = (page, name) => page.getByRole('link', { name, exact: true }).first().click()
const label = (page, name) => page.getByLabel(name, { exact: true })

async function start(page, go, id) {
  await go('/')
  await link(page, `Start Scenario ${id}`)
  await click(page, 'Log in or create account')
}

export const steps = [
  [
    'Scenario 1: Tonight\'s deadlines',
    async ({ page, go, shot }) => {
      await go('/')
      await shot('00-menu', 'Prototype menu, now marked Version 2')
      await link(page, 'Start Scenario 1')
      await shot('s1-01-login', 'Log in, with the demo details filled in')
      await click(page, 'Log in or create account')
      await shot('s1-02-home', 'Home with first-visit tips, a Help and a Settings tab, and an Edit button on every row')

      await link(page, 'Add task')
      await shot('s1-03-add-task', 'Add task shows every field at once and marks the optional ones (answers A13 top problem 1)')
      await label(page, 'Title').fill('HIST 2111 Reading Quiz')
      await click(page, 'Tonight')
      await shot('s1-05-tonight-selected', 'Tonight fills with ink and gains a check once chosen, and the line below confirms the date (answers A13 top problem 2)')
      await label(page, 'Time').fill('21:00')
      await label(page, 'Minutes').fill('45')
      await page.getByLabel(/% of course grade/).fill('3')
      await shot('s1-06-add-task-filled', 'The quiz entered: tonight 9:00 PM, 0 hours 45 minutes, 3%')
      await click(page, 'Save task')
      await shot('s1-07-home-after-quiz', 'The quiz ranks first, 5h 15m of work against 4h 59m left, and ECON drops under Won\'t fit in time')

      await link(page, 'Why this first')
      await page.getByText('How ranking works').click()
      await shot('s1-08-why', 'Why this first, with How ranking works naming the current cell order')
      await link(page, 'Back to Home')
      await click(page, 'Got it')

      await card(page).getByRole('button', { name: 'Mark done' }).click()
      await shot('s1-09-mark-done', 'Quiz marked done: the clock moves to 7:45 PM and a confirmation offers Undo')
      await click(page, 'Not now')
      await shot('s1-10-not-now', 'Lab report skipped: the card shows CS 1332 Homework 6 and the row reads Skipped')

      await link(page, 'Add task')
      await label(page, 'Title').fill('Problem set review')
      await click(page, 'Tomorrow')
      await label(page, 'Minutes').fill('75')
      await click(page, 'Save task')
      await shot('s1-11a-effort-error', 'Separate Hours and Minutes boxes, with a red error that says how to fix 75 minutes (answers A13 error-prevention finding)')
      await label(page, 'Minutes').fill('')
      await label(page, 'Hours').fill('1')
      await click(page, 'Save task')
      await click(page, 'Dismiss')
      await shot('s1-11b-effort-one-hour', 'Typing 1 in Hours saves 1 hour')

      await page.getByRole('link', { name: 'Edit PHYS 2212 Lab Report 7' }).click()
      await shot('s1-12-edit-task', 'Edit task, opened from the row\'s Edit button, with Delete task (answers A13 and the team review)')
      await click(page, 'Delete task')
      await link(page, 'Week')
      await shot('s1-13-undo-across-screens', 'After deleting, the confirmation and its Undo stay on the next screen (team review)', { full: false })
    },
  ],
  [
    'Scenario 2: First-time setup and a wrong date',
    async ({ page, go, shot }) => {
      await start(page, go, 2)
      await shot('s2-01-connect', 'Connect your calendars, shown after a new student logs in')
      await click(page, 'Connect Canvas')
      await shot('s2-02-connect-error', 'An empty feed link shows a red error that says how to fix it')
      await click(page, 'Use sample link')
      await click(page, 'Connect Canvas')
      await click(page, 'Connect Google Calendar')
      await shot('s2-03-google-allow', 'The simulated Google Calendar permission card')
      await click(page, 'Cancel')
      await shot('s2-03b-google-cancelled', 'Cancelling says Google Calendar is not connected and how to try again (answers A13 heuristic 9)')
      await click(page, 'Connect Google Calendar')
      await click(page, 'Allow')
      await shot('s2-04-connected', 'Both connected, with a pointer to Settings for disconnecting later (answers A13 heuristic 3)')
      await link(page, 'Go to Home')
      await click(page, 'Got it')
      await shot('s2-05-home-imported', 'Imported deadlines tagged From Canvas, with % Not set')

      await link(page, 'MATH 1554 Homework 9')
      await shot('s2-06-edit-date-calendar', 'Edit task: the due date is a calendar tied to the demo clock, with past days unavailable (answers A13 top problem 3)')
      await click(page, 'Fri, Nov 13')
      await click(page, 'Save task')
      await shot('s2-07-date-changed', 'The date change confirmation: Homework 9 moved from 2nd to 4th', { full: false })
      await click(page, 'Dismiss')
      await shot('s2-07b-date-changed-row', 'Homework 9 is now 4th, marked Changed by you, with Restore Canvas date')

      await link(page, 'MATH 1554 Homework 9')
      await click(page, 'Sun, Nov 8')
      await label(page, 'Time').fill('08:00')
      await click(page, 'Save task')
      await shot('s2-08-past-date-error', 'A time before the demo clock still shows a red error')
    },
  ],
  [
    'Scenario 3: Balancing the week',
    async ({ page, go, shot }) => {
      await start(page, go, 3)
      await click(page, 'Got it')
      await shot('s3-01-home', 'Order motor parts (Clubs) is on the card, ahead of the PHYS reading')
      await link(page, 'Why this first')
      await shot('s3-02-why', 'Why this first: it has the least spare time')

      await link(page, 'Week')
      await shot('s3-03-week', 'This week with a color legend, each item\'s kind in words, and classes and shifts that open (answers A13 heuristics 4, 8, 10)')
      await click(page, 'Next week')
      await shot('s3-04-week-next', 'Next week, with the gym session\'s next repeat dashed')
      await click(page, 'Month view')
      await shot('s3-05-month', 'Month view, with the chosen day listed below (answers A13 heuristics 2 and 3)')
      await click(page, 'Next month')
      await page.getByRole('button', { name: /^Tue, Dec 1,/ }).click()
      await shot('s3-05b-month-december', 'December, further ahead than V1 could show')

      await click(page, 'Week view')
      await page.locator('li.day').filter({ hasText: 'Mon, Nov 9' }).getByRole('link', { name: 'Work shift' }).click()
      await shot('s3-10-edit-shift', 'Editing a work shift: where it came from, and that changes apply every week (answers A13 heuristics 4 and 5)')
      await click(page, 'Cancel')

      await link(page, 'Cells')
      await shot('s3-06-cells', 'Cells: each honeycomb fills as tasks get done; Clubs reads 2 of 4')
      await click(page, 'Change order')
      await page.getByRole('button', { name: 'Move Clubs up' }).click()
      await click(page, 'Dismiss')
      await shot('s3-06b-cells-reorder', 'Change order: Clubs moves first, and ties in the ranking follow (team review)')
      await page.getByRole('button', { name: 'Move Clubs down' }).click()
      await click(page, 'Done')
      await click(page, 'Dismiss')

      await link(page, 'Home')
      await link(page, 'Add task')
      await label(page, 'Title').fill('Book room for robotics meeting')
      await label(page, 'Cell').selectOption('Clubs')
      await click(page, 'Save task')
      await click(page, 'Dismiss')
      await shot('s3-07-no-due-date', 'A title-only task now carries a No due date warning tag (answers A13 heuristic 5)')

      await card(page).getByRole('button', { name: 'Mark done' }).click()
      await link(page, 'Cells')
      await click(page, 'Dismiss')
      await shot('s3-08-cells-after', 'Clubs reads 3 of 5 after Order motor parts is done')
      await page.getByRole('link', { name: /Clubs/ }).click()
      await shot('s3-09-clubs', 'Clubs cell detail')

      await link(page, 'Home')
      await page.locator('li.row').filter({ hasText: 'Gym session' }).getByRole('button', { name: 'Mark done' }).click()
      await shot('s3-11-repeat-done', 'Marking the weekly gym session done adds next week\'s (answers A13 heuristic 7)', { full: false })
      await click(page, 'Dismiss')

      await link(page, 'Settings')
      await shot('s3-12-settings', 'Settings: connected accounts with Sync now and Disconnect, tips, cell order and Log out (answers A13 heuristic 3)')
      await page.getByRole('region', { name: 'Canvas' }).getByRole('button', { name: 'Disconnect' }).click()
      await shot('s3-13-disconnect-confirm', 'Disconnecting asks first and says what leaves Honeycomb')
      await click(page, 'Disconnect Canvas')
      await shot('s3-13b-disconnected', 'The confirmation says what left Honeycomb, with Undo', { full: false })
      await click(page, 'Dismiss')
      await link(page, 'Home')
      await shot('s3-14-home-disconnected', 'Home warns that Canvas is disconnected and links to Settings (answers A13 heuristic 9)')

      await link(page, 'Help')
      await shot('s3-15-help', 'Help: getting started, cells, tags, priority, colors, ranking and Undo (V2 rubric: help and guidance)')
    },
  ],
  [
    'Phone width',
    async ({ page, go, shot }) => {
      await start(page, go, 1)
      await shot('phone-s1-home', 'Home at phone width, with first-visit tips')
      await link(page, 'Add task')
      await click(page, 'Pick a date')
      await shot('phone-add-task', 'Add task at phone width, calendar open')
      await go('/3')
      await click(page, 'Log in or create account')
      await link(page, 'Week')
      await shot('phone-s3-week', 'Week at phone width, with the legend')
      await click(page, 'Month view')
      await shot('phone-s3-month', 'Month view at phone width: colored marks in the grid, the day listed below')
    },
    { phone: true },
  ],
]
