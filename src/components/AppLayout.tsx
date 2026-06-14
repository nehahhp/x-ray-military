import { useState, type ReactNode } from 'react'

const navItems = [
  { id: 'overview', label: 'Overview', icon: '◉' },
  { id: 'setup', label: 'Setup', icon: '⚙' },
  { id: 'timeline', label: 'Timeline', icon: '↗' },
  { id: 'analysis', label: 'Analysis', icon: '◈' },
  { id: 'scenarios', label: 'Scenarios', icon: '▣' },
  { id: 'resources', label: 'Resources', icon: '?' },
]

interface AppLayoutProps {
  children: ReactNode
  onPrint: () => void
}

export function AppLayout({ children, onPrint }: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setMobileOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">X</div>
          <div>
            <p className="brand-title">Financial X-Ray</p>
            <p className="brand-sub">Military readiness</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="nav-item"
              onClick={() => scrollTo(item.id)}
            >
              <span className="nav-icon" aria-hidden>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="btn-secondary w-full" onClick={onPrint}>
            Generate report
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="main-column">
        <Header onMenuClick={() => setMobileOpen(true)} onPrint={onPrint} />
        <main className="main-content">{children}</main>
      </div>

      <nav className="mobile-bottom-nav lg:hidden" aria-label="Quick navigation">
        {navItems.slice(0, 4).map((item) => (
          <button
            key={item.id}
            type="button"
            className="bottom-nav-item"
            onClick={() => scrollTo(item.id)}
          >
            <span aria-hidden>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

function Header({
  onMenuClick,
  onPrint,
}: {
  onMenuClick: () => void
  onPrint: () => void
}) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-btn lg:hidden"
          aria-label="Open navigation"
          onClick={onMenuClick}
        >
          ☰
        </button>
        <div>
          <p className="header-eyebrow">Life path simulator</p>
          <h1 className="header-title">Financial X-Ray Dashboard</h1>
        </div>
      </div>

      <div className="header-actions">
        <button type="button" className="btn-ghost hidden sm:inline-flex" onClick={onPrint}>
          Print summary
        </button>
      </div>
    </header>
  )
}
