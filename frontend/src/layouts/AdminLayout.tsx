import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  BookCopy,
  BookOpen,
  Building2,
  Feather,
  LayoutDashboard,
  Menu,
  Tags,
  TerminalSquare,
  Users,
  X,
} from 'lucide-react';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/books', label: 'Books', icon: BookOpen, end: false },
  { to: '/admin/authors', label: 'Authors', icon: Feather, end: false },
  { to: '/admin/publishers', label: 'Publishers', icon: Building2, end: false },
  { to: '/admin/genres', label: 'Genres', icon: Tags, end: false },
  { to: '/admin/members', label: 'Members', icon: Users, end: false },
  { to: '/admin/borrowings', label: 'Borrowings', icon: BookCopy, end: false },
  { to: '/admin/routes', label: 'API Route Inspector', icon: TerminalSquare, end: false },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const closeOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <div
      className={`admin-shell-grid bg-[var(--bg-canvas)] text-[var(--ink-primary)] ${
        sidebarOpen ? '' : 'admin-shell-grid--collapsed'
      }`}
    >
      {/* Left 240px Editorial Sidebar */}
      {sidebarOpen && (
        <aside className="border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] flex flex-col">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <div>
              <Link to="/admin" className="font-editorial text-xl font-semibold tracking-tight">
                Aldine Library
              </Link>
              <p className="font-mono-code text-[10px] uppercase tracking-[0.12em] text-[var(--ink-muted)] mt-0.5">
                Librarian Desk
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="btn-outline !p-1.5"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Librarian navigation" className="flex-1 py-4 px-3 space-y-0.5">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeOnMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 text-sm rounded-[2px] border transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-forest-tint)] border-[var(--accent-forest)] text-[var(--accent-forest)] font-medium'
                        : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--ink-primary)]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[var(--border-hairline)] text-[11px] text-[var(--ink-muted)] space-y-2.5">
            <p className="leading-relaxed">
              Editorial workspace for catalogue, patron, and circulation records.
            </p>
            <Link to="/" className="btn-outline w-full !py-1.5 text-xs">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Catalogue</span>
            </Link>
          </div>
        </aside>
      )}

      {/* Main Content Column */}
      <div className="min-w-0 flex flex-col">
        {/* Flexbox Top Utility Bar */}
        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 md:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="btn-outline !py-1.5 !px-2.5 text-xs"
                aria-label="Open sidebar"
              >
                <Menu className="w-3.5 h-3.5" />
                <span>Menu</span>
              </button>
            )}
            <span className="font-mono-code text-xs text-[var(--ink-muted)]">
              Aldine Library · Circulation &amp; Catalogue Desk
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/admin/borrowings/new" className="btn-forest !py-1.5 !px-3 text-xs">
              Issue Book
            </Link>
            {!sidebarOpen && (
              <Link to="/" className="btn-outline !py-1.5 !px-3 text-xs hidden sm:inline-flex">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Public Catalogue</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-5 md:px-10 py-8 max-w-[1200px] w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
