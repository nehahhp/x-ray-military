import { useState, type ReactNode } from 'react'

const navItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'setup', label: 'Setup' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'scenarios', label: 'Scenarios' },
  { id: 'resources', label: 'Resources' },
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

        <nav className="mobile-top-nav lg:hidden" aria-label="Section navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="mobile-top-nav-item"
              onClick={() => scrollTo(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="main-content">{children}</main>
      </div>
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
