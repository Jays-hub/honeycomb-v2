// Generated with Claude Code (Claude Opus 5.5) for Team A17, CS 3803.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useScenario } from '../lib/ScenarioContext.js'
import { ACCOUNTS, disconnect, importedCount, logOut, showTips, syncNow } from '../lib/store.js'
import { formatDateTime } from '../lib/time.js'

function Account({ account }) {
  const [state, update] = useScenario()
  const [asking, setAsking] = useState(false)
  const { name, what, one } = ACCOUNTS[account]
  const count = importedCount(state, account)
  const connected = state[account]

  return (
    <section className="panel account" aria-labelledby={`${account}-title`}>
      <h3 id={`${account}-title`}>{name}</h3>
      {connected ? (
        <>
          <p className="success">
            Connected. {count} {count === 1 ? one : what} imported.
          </p>
          <p className="hint">Last synced {formatDateTime(state.synced[account])}.</p>
          {asking ? (
            <div className="confirm" role="group" aria-label={`Disconnect ${name}?`}>
              <p>
                <strong>Disconnect {name}?</strong> Its {count} imported {count === 1 ? one : what} leave Honeycomb.
                {account === 'canvas' ? ' Tasks you added stay.' : ' Shifts you added stay.'} You can undo this right
                after.
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    update(disconnect, account)
                    setAsking(false)
                  }}
                >
                  Disconnect {name}
                </button>
                <button type="button" className="btn" onClick={() => setAsking(false)}>
                  Keep connected
                </button>
              </div>
            </div>
          ) : (
            <div className="actions">
              <button type="button" className="btn btn-small" onClick={() => update(syncNow, account)}>
                Sync now
              </button>
              <button type="button" className="btn btn-small btn-danger" onClick={() => setAsking(true)}>
                Disconnect
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <p>
            Not connected.{' '}
            {account === 'canvas'
              ? 'Connect your Canvas calendar feed to bring in deadlines.'
              : 'Connect Google Calendar to bring in class times, so Honeycomb doesn\'t plan work during class.'}
          </p>
          <Link className="btn btn-small btn-primary" to={`/${state.id}/connect`}>
            Connect {name}
          </Link>
        </>
      )}
    </section>
  )
}

export default function Settings() {
  const [state, update] = useScenario()
  const navigate = useNavigate()
  const leave = () => {
    update(logOut)
    navigate(`/${state.id}/login`, { replace: true, state: { keepToast: true } })
  }
  return (
    <div className="narrow">
      <h1>Settings</h1>
      <h2>Connected accounts</h2>
      <p className="hint">This prototype simulates both connections with sample data.</p>
      <Account account="canvas" />
      <Account account="google" />

      <h2>Help</h2>
      <div className="actions">
        <button type="button" className="btn" onClick={() => update(showTips)} disabled={!state.tipsDismissed}>
          {state.tipsDismissed ? 'Show tips on Home again' : 'Tips are showing on Home'}
        </button>
        <Link className="btn" to={`/${state.id}/help`}>
          Open Help
        </Link>
      </div>

      <h2>Cell order</h2>
      <p>
        Ties in your ranked list go to the cell that comes first. <Link to={`/${state.id}/cells`}>Change it on Cells</Link>.
      </p>

      <h2>Account</h2>
      <p className="hint">Logging out keeps this scenario&apos;s sample data until you close the tab.</p>
      <button type="button" className="btn" onClick={leave}>
        Log out
      </button>
    </div>
  )
}
