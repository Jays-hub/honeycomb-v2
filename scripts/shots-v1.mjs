// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// The V1 "before" walk-through: all three scenarios, plus the spots A13's evaluation points to.

const card = (page) => page.locator('section.card')
const click = (page, name) => page.getByRole('button', { name, exact: true }).first().click()
const link = (page, name) => page.getByRole('link', { name, exact: true }).first().click()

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
      await shot('00-menu', 'Prototype menu with one start button per scenario')
      await link(page, 'Start Scenario 1')
      await shot('s1-01-login', 'Log in, with the demo details filled in')
      await click(page, 'Log in or create account')
      await shot('s1-02-home', 'Home before the quiz: the lab report is on the card and everything fits')

      await link(page, 'Add task')
      await shot('s1-03-add-task', 'Add task: due date, expected time and % are hidden under More details (A13 top problem 1)')
      await page.getByText('More details').click()
      await page.getByLabel('Title', { exact: true }).fill('HIST 2111 Reading Quiz')
      await shot('s1-04-add-task-more-details', 'Add task with More details open')
      await click(page, 'Tonight')
      await shot('s1-05-tonight-no-selected-state', 'After choosing Tonight the button looks the same, so the choice is not confirmed (A13 top problem 2)')
      await page.getByLabel('Time', { exact: true }).fill('21:00')
      await page.getByLabel('Expected time').fill('45m')
      await page.getByLabel(/% of course grade/).fill('3')
      await shot('s1-06-add-task-filled', 'The quiz entered: tonight 9:00 PM, 45m, 3%')
      await click(page, 'Save task')
      await shot('s1-07-home-after-quiz', 'The quiz ranks first, 5h 15m of work against 4h 59m left, and ECON drops under Won\'t fit in time')

      await link(page, 'Why this first')
      await page.getByText('How ranking works').click()
      await shot('s1-08-why', 'Why this first, with How ranking works open')
      await link(page, 'Back to Home')

      await card(page).getByRole('button', { name: 'Mark done' }).click()
      await shot('s1-09-mark-done', 'Quiz marked done: the clock moves to 7:45 PM and a confirmation offers Undo')
      await click(page, 'Not now')
      await shot('s1-10-not-now', 'Lab report skipped: the card shows CS 1332 Homework 6 and the row reads Skipped')

      await link(page, 'Add task')
      await page.getByLabel('Title', { exact: true }).fill('Problem set review')
      await page.getByText('More details').click()
      await click(page, 'Tomorrow')
      await page.getByLabel('Expected time').fill('1')
      await click(page, 'Save task')
      await click(page, 'Dismiss')
      await shot('s1-11-effort-one-minute', 'Typing 1 as the expected time saves 1 minute, not 1 hour (A13 error-prevention finding)')

      await link(page, 'PHYS 2212 Lab Report 7')
      await shot('s1-12-edit-task', 'Edit task opens from the title link, with no Edit button or icon (A13) and no way to delete a task')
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
      await click(page, 'Allow')
      await shot('s2-04-connected', 'Both accounts connected, with no way to disconnect either one (A13)')
      await link(page, 'Go to Home')
      await shot('s2-05-home-imported', 'Imported deadlines tagged From Canvas, with % Not set')

      await link(page, 'MATH 1554 Homework 9')
      await shot('s2-06-edit-date-dropdown', 'Edit task: the due day is a dropdown, not a calendar (A13 top problem 3)')
      await page.getByLabel(/^Day/).selectOption({ label: 'Fri, Nov 13' })
      await click(page, 'Save task')
      await shot('s2-07-date-changed', 'The date change confirmation: Homework 9 moved from 2nd to 4th', { full: false })
      await click(page, 'Dismiss')
      await shot('s2-07b-date-changed-row', 'Homework 9 is now 4th, marked Changed by you, with Restore Canvas date')

      await link(page, 'MATH 1554 Homework 9')
      await page.getByLabel(/^Day/).selectOption({ label: 'Sun, Nov 8' })
      await page.getByLabel('Time', { exact: true }).fill('08:00')
      await click(page, 'Save task')
      await shot('s2-08-past-date-error', 'A time before the demo clock shows a red error')
    },
  ],
  [
    'Scenario 3: Balancing the week',
    async ({ page, go, shot }) => {
      await start(page, go, 3)
      await shot('s3-01-home', 'Order motor parts (Clubs) is on the card, ahead of the PHYS reading')
      await link(page, 'Why this first')
      await shot('s3-02-why', 'Why this first: it has the least spare time')

      await link(page, 'Week')
      await shot('s3-03-week', 'This week: the side colors have no legend, and classes and shifts can\'t be opened, though tasks can (A13)')
      await click(page, 'Next week')
      await shot('s3-04-week-next', 'Next week')
      await click(page, 'Week after')
      await shot('s3-05-week-after', 'Week after is as far ahead as V1 goes (A13 asked to see further)')

      await link(page, 'Cells')
      await shot('s3-06-cells', 'Cells: each honeycomb fills as tasks get done; Clubs reads 2 of 4')

      await link(page, 'Home')
      await link(page, 'Add task')
      await page.getByLabel('Title', { exact: true }).fill('Book room for robotics meeting')
      await page.getByLabel('Cell').selectOption('Clubs')
      await click(page, 'Save task')
      await shot('s3-07-no-due-date', 'A title-only task lands under No due date, with no warning on the row itself (A13)')

      await card(page).getByRole('button', { name: 'Mark done' }).click()
      await link(page, 'Cells')
      await shot('s3-08-cells-after', 'Clubs reads 3 of 5 after Order motor parts is done')
      await page.getByRole('link', { name: /Clubs/ }).click()
      await shot('s3-09-clubs', 'Clubs cell detail')
    },
  ],
  [
    'Phone width',
    async ({ page, go, shot }) => {
      await start(page, go, 1)
      await shot('phone-s1-home', 'Home at phone width')
      await link(page, 'Add task')
      await page.getByText('More details').click()
      await shot('phone-add-task', 'Add task at phone width, More details open')
      await go('/3')
      await click(page, 'Log in or create account')
      await link(page, 'Week')
      await shot('phone-s3-week', 'Week at phone width')
    },
    { phone: true },
  ],
]
