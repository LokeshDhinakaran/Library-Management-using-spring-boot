import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';

const PUBLIC_NAV = [
  { to: '/books', label: 'Catalogue' },
  { to: '/authors', label: 'Authors' },
  { to: '/genres', label: 'Genres' },
  { to: '/publishers', label: 'Publishers' },
  { to: '/my-borrowings', label: 'My Borrowings' },
];

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Flexbox top navbar with 1px hairline bottom border */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 md:gap-8">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-[var(--ink-primary)] no-underline"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent-forest)]" strokeWidth={1.75} />
              <span className="font-editorial text-xl font-semibold tracking-tight">
                Aldine Library
              </span>
            </Link>

            <nav aria-label="Public navigation" className="flex flex-wrap items-center gap-5">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `text-sm transition-colors pb-0.5 border-b ${
                      isActive
                        ? 'text-[var(--accent-forest)] border-[var(--accent-forest)] font-medium'
                        : 'text-[var(--ink-secondary)] border-transparent hover:text-[var(--ink-primary)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/admin" className="btn-outline !py-1.5 !px-3 text-xs">
              <span>Librarian Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 md:px-8 py-8 md:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
          <span>Aldine Library · Curated Holdings &amp; Patron Catalogue</span>
          <div className="flex items-center gap-5">
            <Link to="/books" className="hover:text-[var(--ink-primary)]">
              Catalogue
            </Link>
            <Link to="/my-borrowings" className="hover:text-[var(--ink-primary)]">
              My Borrowings
            </Link>
            <Link to="/admin" className="hover:text-[var(--ink-primary)]">
              Librarian Desk
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
