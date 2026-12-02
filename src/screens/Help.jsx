// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { Link } from 'react-router'
import { useScenario } from '../lib/ScenarioContext.js'
import { Legend, NoDueTag, RepeatTag } from './shared.jsx'

const plain = (text) => () => <span className="tag">{text}</span>

const TAGS = [
  { id: 'canvas', Tag: plain('From Canvas'), text: 'Imported from your Canvas calendar feed.' },
  { id: 'you', Tag: plain('Added by you'), text: 'You added it in Honeycomb.' },
  { id: 'changed', Tag: plain('Changed by you'), text: 'You changed a Canvas date. Restore Canvas date puts it back.' },
  { id: 'est', Tag: plain('Est.'), text: 'An estimate from the type of task. Enter your own time to replace it.' },
  {
    id: 'skipped',
    Tag: () => <span className="tag tag-strong">Skipped</span>,
    text: 'You chose Not now. It stays in the list, and Undo skip brings it back to the card.',
  },
  { id: 'nodue', Tag: NoDueTag, text: 'Honeycomb can\'t rank it until it has a due date. Check whether it really has none.' },
  { id: 'repeat', Tag: () => <RepeatTag repeat="weekly" />, text: 'Marking it done adds the next one.' },
  {
    id: 'past',
    Tag: () => <strong className="error-text">Past due</strong>,
    text: 'Red always means an error or a missed deadline.',
  },
]

export default function Help() {
  const [state] = useScenario()
  const base = `/${state.id}`
  return (
    <div className="narrow help">
      <h1>Help</h1>
      <p>
        Honeycomb gathers your Canvas deadlines, Google Calendar classes and everything else into one ranked list,
        and puts the one task to start now on the <strong>Do this next</strong> card.
      </p>

      <h2>Getting started</h2>
      <ol className="how">
        <li>
          Check the card on <Link to={`${base}/home`}>Home</Link>. <em>Why this first</em> explains the choice.
        </li>
        <li>
          Finished? Choose <em>Mark done</em>. Not up for it? Choose <em>Not now</em> and the card moves on.
        </li>
        <li>
          Add anything Canvas doesn&apos;t know about with <em>Add task</em>. Only a title is needed.
        </li>
        <li>
          See classes, shifts and deadlines by day on <Link to={`${base}/week`}>Week</Link>, or switch to Month view.
        </li>
      </ol>

      <h2>What&apos;s a cell?</h2>
      <p>
        A cell is one part of your life: Classes, Clubs, Work, Health or Personal goals. Each task belongs to one. On{' '}
        <Link to={`${base}/cells`}>Cells</Link>, each honeycomb fills with gold as its tasks get done, and the order of
        the cells breaks ties in your ranked list. Change order there to put another cell first.
      </p>

      <h2>Reading a task</h2>
      <dl className="tag-list">
        {TAGS.map(({ id, Tag, text }) => (
          <div key={id}>
            <dt>
              <Tag />
            </dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>

      <h2>Priority</h2>
      <p>
        Priority follows the ranked order, so it never disagrees with it: the top third is{' '}
        <span className="priority priority-high">High</span>, the next third{' '}
        <span className="priority priority-medium">Medium</span>, and the rest{' '}
        <span className="priority priority-low">Low</span>. Anything under &quot;Won&apos;t fit in time&quot; is Low.
      </p>

      <h2>Colors on Week and Month</h2>
      <Legend />

      <h2>How ranking works</h2>
      <p>
        If everything can&apos;t fit before its deadline, the task worth the least of your grade moves under
        &quot;Won&apos;t fit in time.&quot; The rest rank by spare time: the free time before a task is due, outside
        classes and shifts, minus the time it takes. <Link to={`${base}/why`}>Why this first</Link> has the details.
      </p>

      <h2>Changing your mind</h2>
      <p>
        Most actions show a confirmation at the bottom of the screen with <em>Undo</em>. It stays, even if you move to
        another screen, until you dismiss it or do something else. Marking done, skipping, deleting, disconnecting
        and changing a date can all be undone.
      </p>

      <h2>About this prototype</h2>
      <p>
        Everything here is sample data, and the clock is set to Sunday, Nov 8, 2026. Marking a task done moves the
        clock ahead by that task&apos;s time. <em>Reset demo</em> in the dark bar starts this scenario over, and{' '}
        <em>Switch scenario</em> returns to the prototype menu. Accounts are managed in{' '}
        <Link to={`${base}/settings`}>Settings</Link>.
      </p>
    </div>
  )
}
