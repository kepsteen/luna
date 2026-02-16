import { NavLink, Outlet } from 'react-router';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Home', emoji: '🏠' },
  { to: '/sounds', label: 'Sounds', emoji: '🔊' },
  { to: '/progress', label: 'Progress', emoji: '📊' },
];

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-[var(--paws-bg-primary)] to-[var(--paws-bg-secondary)]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b-2 border-[var(--paws-border)] px-4 py-3">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--paws-text-primary)]">
            🐾 PawsCalm
          </h1>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 py-6">
        <div className="mx-auto max-w-lg">
          <Outlet />
        </div>
      </main>

      {/* Bottom tab navigation */}
      <nav className="sticky bottom-0 z-30 bg-white/90 backdrop-blur-md border-t-2 border-[var(--paws-border)] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-lg items-center justify-around py-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all duration-200 min-w-[64px]',
                  isActive
                    ? 'text-[var(--paws-purple)] bg-[var(--paws-purple-light)]/40'
                    : 'text-[var(--paws-text-secondary)] hover:text-[var(--paws-purple)]'
                )
              }
            >
              <span className="text-xl">{item.emoji}</span>
              <span className="text-xs font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
