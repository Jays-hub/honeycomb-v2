// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
// The scripted run of all three scenarios through the UI, which the AI log cites as a mitigation, plus
// one run for each V2 change in docs/v2-plan.md.
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HashRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App.jsx'

const user = userEvent.setup()
const button = (name) => screen.getByRole('button', { name })
const click = (name) => user.click(button(name))
const link = (name) => screen.getByRole('link', { name })
const clickLink = (name) => user.click(link(name))
const card = () => screen.getByRole('heading', { name: 'Do this next' }).closest('section')
const cardText = () => card().textContent
const banner = () => document.querySelector('.banner-clock').textContent
const rowOf = (title) => screen.getAllByRole('link', { name: title })[0].closest('li')
const listTitles = () => [...document.querySelectorAll('ol.rows .row-title')].map((a) => a.textContent)
const dayOf = (name) => screen.getByRole('heading', { name }).closest('li')
// Due dates use no-break spaces so "10:00 AM" never splits; compare them as plain spaces.
const textOf = (el) => el.textContent.replace(/\u00a0/g, ' ')
const toast = () => document.querySelector('.toast')?.textContent ?? ''

function mount() {
  render(
    <HashRouter>
      <App />
    </HashRouter>,
  )
}

async function start(id) {
  window.location.hash = '#/'
  mount()
  await clickLink(new RegExp(`Scenario ${id}$`))
  await click('Log in or create account')
}

beforeEach(() => {
  sessionStorage.clear()
})

afterEach(cleanup)

async function addQuiz() {
  await clickLink('Add task')
  await user.type(screen.getByLabelText('Title'), 'HIST 2111 Reading Quiz')
  await click('Tonight')
  await user.clear(screen.getByLabelText('Time'))
  await user.type(screen.getByLabelText('Time'), '21:00')
  await user.type(screen.getByLabelText('Minutes'), '45')
  await user.type(screen.getByLabelText(/% of course grade/), '3')
  await click('Save task')
}

describe('Scenario 1', () => {
  it('runs from logging in to skipping, with undo', async () => {
    await start(1)
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
    expect(screen.queryByText("Won't fit in time")).toBeNull()

    await addQuiz()
    expect(cardText()).toContain('HIST 2111 Reading Quiz')
    expect(screen.getByText(/5h 15m of work and 4h 59m left/)).toBeTruthy()
    expect(screen.getByRole('heading', { name: "Won't fit in time" })).toBeTruthy()
    expect(within(rowOf('ECON 2100 Discussion Post')).getByText('Low')).toBeTruthy()
    expect(listTitles().slice(0, 2)).toEqual(['HIST 2111 Reading Quiz', 'PHYS 2212 Lab Report 7'])
    const labels = [...document.querySelectorAll('ol.rows .priority')].map((el) => el.textContent)
    expect(labels).toEqual(['High', 'High', 'Medium', 'Low'])

    await clickLink('Why this first')
    expect(screen.getByText(/least spare time: 1h 15m free/)).toBeTruthy()
    await clickLink('Back to Home')

    await user.click(within(card()).getByRole('button', { name: 'Mark done' }))
    expect(banner()).toContain('7:45 PM')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
    expect(screen.getByText(/4h 30m of work and 4h 14m left/)).toBeTruthy()
    expect(rowOf('ECON 2100 Discussion Post')).toBeTruthy()

    await click('Undo')
    expect(banner()).toContain('7:00 PM')
    expect(cardText()).toContain('HIST 2111 Reading Quiz')

    await user.click(within(card()).getByRole('button', { name: 'Mark done' }))
    await click('Not now')
    expect(cardText()).toContain('CS 1332 Homework 6')
    expect(within(rowOf('PHYS 2212 Lab Report 7')).getByText('Skipped')).toBeTruthy()
    await click('Undo skip')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
  })

  it('keeps data through a remount, and Reset demo clears it', async () => {
    await start(1)
    await addQuiz()
    cleanup()
    mount()
    expect(cardText()).toContain('HIST 2111 Reading Quiz')
    await click('Reset demo')
    await click('Log in or create account')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
  })

  it('shows red errors that say how to fix them, and Esc leaves the form', async () => {
    await start(1)
    await clickLink('Add task')
    await click('Save task')
    expect(screen.getByRole('alert').textContent).toContain('Enter a title')
    await user.type(screen.getByLabelText('Title'), 'Old task')
    await click('Tonight')
    await user.clear(screen.getByLabelText('Time'))
    await user.type(screen.getByLabelText('Time'), '18:00')
    await click('Save task')
    expect(screen.getByRole('alert').textContent).toContain('That time has passed')
    await user.keyboard('{Escape}')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
    expect(screen.queryByText('Old task')).toBeNull()
  })

  it('toggles the password and blocks an empty login', async () => {
    window.location.hash = '#/1/login'
    mount()
    const field = screen.getByLabelText('Password')
    expect(field.type).toBe('password')
    await click('Show password')
    expect(field.type).toBe('text')
    await user.clear(field)
    await click('Log in or create account')
    expect(screen.getByRole('alert').textContent).toContain('Enter an email and a password')
  })
})

describe('Confirmations and history', () => {
  it('keeps a confirmation with Undo across screens, and clears a plain one', async () => {
    await start(1)
    await addQuiz()
    await clickLink('Week')
    expect(toast()).toContain('Added HIST 2111 Reading Quiz')
    await click('Undo')
    expect(toast()).toContain('Undone.')
    await clickLink('Home')
    expect(toast()).toBe('')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
  })

  it('connecting Canvas clears an older Undo, so it can\'t remove the import', async () => {
    await start(2)
    await clickLink('Go to Home')
    await clickLink('Add task')
    await user.type(screen.getByLabelText('Title'), 'Pack bag')
    await click('Save task')
    expect(button('Undo')).toBeTruthy()
    await clickLink('Connect Canvas and Google Calendar')
    await click('Use sample link')
    await click('Connect Canvas')
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    await clickLink('Go to Home')
    expect(listTitles()).toContain('MATH 1554 Homework 9')
    expect(rowOf('Pack bag')).toBeTruthy()
  })

  it('shows Demo reset. on login only, and offers Start again on the menu', async () => {
    await start(1)
    await click('Reset demo')
    expect(screen.getByText('Demo reset.')).toBeTruthy()
    await clickLink('Switch scenario')
    expect(link('Start Scenario 1')).toBeTruthy()
    await clickLink('Start Scenario 1')
    await click('Log in or create account')
    expect(screen.queryByText('Demo reset.')).toBeNull()
  })

  it('goes from Home back to the menu in one press', async () => {
    await start(1)
    window.history.back()
    expect(await screen.findByRole('heading', { name: 'Prototype menu' })).toBeTruthy()
  })

  it('removes a due date with No due date, and the row says so', async () => {
    await start(1)
    await clickLink('PHYS 2212 Lab Report 7')
    await click('No due date')
    expect(screen.queryByLabelText('Time')).toBeNull()
    await click('Save task')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('heading', { name: /No due date/ })).toBeTruthy()
    expect(within(rowOf('PHYS 2212 Lab Report 7')).getByText('No due date')).toBeTruthy()
  })
})

describe('Scenario 2', () => {
  it('connects both feeds, corrects the date and restores it', async () => {
    await start(2)
    await click('Connect Canvas')
    expect(screen.getByRole('alert').textContent).toContain('Use sample link')
    await user.type(screen.getByLabelText('Canvas calendar feed link'), 'not a link')
    await click('Connect Canvas')
    expect(screen.getByRole('alert').textContent).toContain('not the sample feed link')
    await click('Use sample link')
    await click('Connect Canvas')
    expect(screen.getByText(/4 deadlines imported/)).toBeTruthy()

    await click('Connect Google Calendar')
    await click('Cancel')
    expect(screen.getByText(/request was cancelled/)).toBeTruthy()
    await click('Connect Google Calendar')
    await click('Allow')
    expect(screen.getByText(/3 classes added/)).toBeTruthy()
    await clickLink('Go to Home')

    expect(listTitles()[1]).toBe('MATH 1554 Homework 9')
    expect(within(rowOf('MATH 1554 Homework 9')).getByText('From Canvas')).toBeTruthy()
    expect(within(rowOf('MATH 1554 Homework 9')).getByText('Not set')).toBeTruthy()

    await clickLink('MATH 1554 Homework 9')
    expect(button('Pick a date').getAttribute('aria-pressed')).toBe('true')
    await click('Fri, Nov 13')
    await click('Save task')
    expect(listTitles()[3]).toBe('MATH 1554 Homework 9')
    const row = rowOf('MATH 1554 Homework 9')
    expect(textOf(row)).toContain('Fri, Nov 13, 11:59 PM')
    expect(within(row).getByText('Changed by you')).toBeTruthy()
    expect(screen.getByText(/moved from 2nd to 4th/)).toBeTruthy()

    await user.click(within(row).getByRole('button', { name: 'Restore Canvas date' }))
    expect(listTitles()[1]).toBe('MATH 1554 Homework 9')
    expect(textOf(rowOf('MATH 1554 Homework 9'))).toContain('Wed, Nov 11, 11:59 PM')
  })

  it('rejects a time before the demo clock in red, and past days can\'t be picked', async () => {
    await start(2)
    await click('Use sample link')
    await click('Connect Canvas')
    await clickLink('Go to Home')
    await clickLink('MATH 1554 Homework 9')
    expect(button('Sat, Nov 7').disabled).toBe(true)
    await click('Sun, Nov 8')
    await user.clear(screen.getByLabelText('Time'))
    await user.type(screen.getByLabelText('Time'), '08:00')
    await click('Save task')
    expect(screen.getByRole('alert').textContent).toContain('That time has passed')
  })
})

describe('Scenario 3', () => {
  it('shows the week, ranks club work first and counts Clubs progress', async () => {
    await start(3)
    await clickLink('Week')
    const monday = dayOf('Mon, Nov 9')
    expect(monday.textContent).toContain('2:00 PM to 6:00 PM')
    expect(monday.textContent).toContain('Work shift, Campus Recreation Center')
    await click('Next week')
    expect(screen.getByRole('heading', { name: 'Sun, Nov 15' })).toBeTruthy()
    expect(link('PHYS 2211 Problem Set 8')).toBeTruthy()
    await click('Next week')
    expect(link('Update resume')).toBeTruthy()

    await clickLink('Home')
    expect(cardText()).toContain('Order motor parts')
    expect(listTitles().slice(0, 2)).toEqual(['Order motor parts', 'PHYS 2211 Reading'])

    await clickLink('Why this first')
    expect(screen.getByText(/has the least spare time/)).toBeTruthy()

    await clickLink('Cells')
    expect(link(/Clubs.*2 of 4 done/)).toBeTruthy()

    await clickLink('Home')
    await clickLink('Add task')
    await user.type(screen.getByLabelText('Title'), 'Book room for robotics meeting')
    await user.selectOptions(screen.getByLabelText('Cell'), 'Clubs')
    await click('Save task')
    expect(screen.getByRole('heading', { name: 'No due date' })).toBeTruthy()
    const row = rowOf('Book room for robotics meeting')
    expect(row.textContent).toContain('Add a due date to rank this.')
    expect(row.querySelector('.priority')).toBeNull()

    await clickLink('Cells')
    expect(link(/Clubs.*2 of 5 done/)).toBeTruthy()

    await clickLink('Home')
    await user.click(within(card()).getByRole('button', { name: 'Mark done' }))
    await clickLink('Cells')
    expect(link(/Clubs.*3 of 5 done/)).toBeTruthy()

    await clickLink(/Clubs.*3 of 5 done/)
    expect(screen.getByRole('heading', { name: 'Clubs' })).toBeTruthy()
    expect(screen.getByText('3 of 5 done')).toBeTruthy()
    expect(screen.getByText('Book room for robotics meeting')).toBeTruthy()
    await clickLink('Back to Cells')
  })
})

describe('V2: the task form (A13 top problems)', () => {
  it('shows every field, marks the chosen due date and splits hours from minutes', async () => {
    await start(1)
    await clickLink('Add task')
    for (const label of ['Title', 'Cell', 'Hours', 'Minutes', /% of course grade/, /Repeats/]) {
      expect(screen.getByLabelText(label)).toBeTruthy()
    }
    expect(screen.queryByText('More details')).toBeNull()

    await click('Tonight')
    expect(button('Tonight').getAttribute('aria-pressed')).toBe('true')
    await click('Tomorrow')
    expect(button('Tonight').getAttribute('aria-pressed')).toBe('false')
    expect(button('Tomorrow').getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Due Mon, Nov 9, 11:59 PM.')).toBeTruthy()
    await click('No due date')
    await click('Pick a date')
    expect(screen.getByText(/Choose a day on the calendar/)).toBeTruthy()
    await click('Tue, Nov 10')
    expect(screen.getByText('Due Tue, Nov 10, 11:59 PM.')).toBeTruthy()

    await user.type(screen.getByLabelText('Title'), 'Problem set review')
    await user.type(screen.getByLabelText('Minutes'), '75')
    await click('Save task')
    expect(screen.getByRole('alert').textContent).toContain('Minutes go up to 59')
    await user.clear(screen.getByLabelText('Minutes'))
    await user.type(screen.getByLabelText('Hours'), '1')
    await click('Save task')
    const facts = within(rowOf('Problem set review')).getByText('Expected time').closest('div')
    expect(facts.textContent).toBe('Expected time1h ')
  })

  it('offers an Edit button on rows and a No due date tag', async () => {
    await start(3)
    await clickLink('Edit Order motor parts')
    expect(screen.getByRole('heading', { name: 'Edit task' })).toBeTruthy()
    await click('Cancel')
    await clickLink('Add task')
    await user.type(screen.getByLabelText('Title'), 'Call the bank')
    await click('Save task')
    expect(within(rowOf('Call the bank')).getByText('No due date')).toBeTruthy()
  })
})

describe('V2: control and recovery', () => {
  it('deletes a task, and Undo still works after changing screens', async () => {
    await start(1)
    await clickLink('Edit PHYS 2212 Lab Report 7')
    await click('Delete task')
    expect(toast()).toContain('Deleted PHYS 2212 Lab Report 7.')
    expect(screen.queryByRole('link', { name: 'PHYS 2212 Lab Report 7' })).toBeNull()
    await clickLink('Cells')
    await click('Undo')
    await clickLink('Home')
    expect(cardText()).toContain('PHYS 2212 Lab Report 7')
  })

  it('disconnects and reconnects Canvas, and Log out keeps the data', async () => {
    await start(3)
    await clickLink('Settings')
    const canvas = screen.getByRole('region', { name: 'Canvas' })
    expect(canvas.textContent).toContain('Connected. 3 deadlines imported.')
    await user.click(within(canvas).getByRole('button', { name: 'Disconnect' }))
    await user.click(within(canvas).getByRole('button', { name: 'Disconnect Canvas' }))
    expect(toast()).toContain('Disconnected Canvas. 3 imported deadlines left Honeycomb.')

    await clickLink('Home')
    expect(screen.getByText(/Canvas is disconnected/)).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'PHYS 2211 Reading' })).toBeNull()
    await clickLink('Reconnect in Settings')
    await clickLink('Connect Canvas')
    await click('Use sample link')
    await click('Connect Canvas')
    await clickLink('Go to Home')
    expect(listTitles()).toContain('PHYS 2211 Reading')

    await clickLink('Settings')
    await click('Log out')
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy()
    expect(toast()).toContain('Logged out.')
    await click('Log in or create account')
    expect(listTitles()).toContain('PHYS 2211 Reading')
  })

  it('reorders cells, and the tie rule follows', async () => {
    await start(3)
    await clickLink('Cells')
    await click('Change order')
    await click('Move Clubs up')
    expect(toast()).toContain('Clubs is now 1st in your cell order.')
    await click('Done')
    const hexes = [...document.querySelectorAll('.hex-name')].map((el) => el.textContent)
    expect(hexes.slice(0, 2)).toEqual(['Clubs', 'Classes'])
    await clickLink('Home')
    await clickLink('Why this first')
    expect(screen.getByText(/your cell order: Clubs, Classes/)).toBeTruthy()
  })
})

describe('V2: week, month, classes and repeats', () => {
  it('explains the colors and lets a shift be edited for every week', async () => {
    await start(3)
    await clickLink('Week')
    expect(screen.getByRole('heading', { name: 'What the colors mean' })).toBeTruthy()
    await user.click(within(dayOf('Mon, Nov 9')).getByRole('link', { name: 'Work shift' }))
    expect(screen.getByRole('heading', { name: 'Edit work shift' })).toBeTruthy()
    await user.click(screen.getByLabelText('Mon'))
    await user.click(screen.getByLabelText('Tue'))
    await click('Save changes')
    expect(toast()).toContain('The change applies to every week.')
    expect(dayOf('Mon, Nov 9').textContent).not.toContain('Work shift')
    expect(dayOf('Tue, Nov 10').textContent).toContain('Work shift')
  })

  it('shows the month, a repeating task ahead, and December work', async () => {
    await start(3)
    await clickLink('Week')
    await click('Month view')
    expect(screen.getByRole('heading', { name: 'November 2026' })).toBeTruthy()
    await click(/^Mon, Nov 16, \d+ items$/)
    const agenda = document.querySelector('.agenda')
    expect(agenda.textContent).toContain('Gym session')
    expect(agenda.textContent).toContain('Repeats weekly')
    await click('Next month')
    await click(/^Tue, Dec 1, \d+ items?$/)
    expect(document.querySelector('.agenda').textContent).toContain('Study for PHYS 2211 Exam 3')
  })

  it('adds the next gym session when this one is done', async () => {
    await start(3)
    await user.click(within(rowOf('Gym session')).getByRole('button', { name: 'Mark done' }))
    expect(toast()).toContain('The next one is due Mon, Nov 16, 8:00 PM.')
    await clickLink('Cells')
    expect(link(/Health.*1 of 2 done/)).toBeTruthy()
  })
})

describe('V2: help and guidance', () => {
  it('shows tips on Home until dismissed, and Settings brings them back', async () => {
    await start(1)
    expect(screen.getByRole('heading', { name: 'New to Honeycomb?' })).toBeTruthy()
    await click('Got it')
    expect(screen.queryByRole('heading', { name: 'New to Honeycomb?' })).toBeNull()
    await clickLink('Settings')
    await click('Show tips on Home again')
    await clickLink('Home')
    expect(screen.getByRole('heading', { name: 'New to Honeycomb?' })).toBeTruthy()
    await clickLink('More help')
    expect(screen.getByRole('heading', { name: "What's a cell?" })).toBeTruthy()
  })
})
