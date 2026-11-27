import { useCallback, useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Leaf, Check, AlertCircle, RefreshCw } from 'lucide-react'
import { checkApiHealth } from '../services/api'

export default function Navbar() {
  const [status, setStatus] = useState({
    state: 'checking',
    label: 'Checking server',
  })

  const loadStatus = useCallback(async () => {
    try {
      const data = await checkApiHealth()
      if (data?.model_loaded) {
        return {
          state: 'online',
          label: 'Model ready',
        }
      }
      return {
        state: 'degraded',
        label: 'Model unavailable',
      }
    } catch {
      return {
        state: 'offline',
        label: 'Server offline',
      }
    }
  }, [])

  const refreshHealth = useCallback(async () => {
    setStatus({ state: 'checking', label: 'Checking server' })
    const next = await loadStatus()
    setStatus(next)
  }, [loadStatus])

  useEffect(() => {
    let active = true
    loadStatus().then((next) => {
      if (active) setStatus(next)
    })
    return () => {
      active = false
    }
  }, [loadStatus])

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Leaf size={16} strokeWidth={2.2} />
          </span>
          <span className="brand-title">Tomato Health</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Inspect
          </NavLink>
          <NavLink
            to="/guide"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Reference
          </NavLink>
          <NavLink
            to="/architecture"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            System
          </NavLink>
        </nav>

        <button
          type="button"
          className={`status-button status-${status.state}`}
          onClick={refreshHealth}
          title="Check backend model connection"
        >
          {status.state === 'online' && <Check size={13} strokeWidth={2.5} />}
          {status.state === 'offline' && <AlertCircle size={13} strokeWidth={2.2} />}
          {status.state === 'degraded' && <AlertCircle size={13} strokeWidth={2.2} />}
          {status.state === 'checking' && (
            <RefreshCw size={13} className="spin" strokeWidth={2.2} />
          )}
          <span>{status.label}</span>
        </button>
      </div>
    </header>
  )
}
