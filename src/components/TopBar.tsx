import type {User} from 'firebase/auth';
import {LogOut, Menu, X} from 'lucide-react';
import {useState} from 'react';

export type NavSection = 'catalog' | 'genres' | 'direct' | 'epic-steam' | 'saved';

interface TopBarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  user: User | null;
  authReady: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  savedCount: number;
}

export function TopBar({
  activeSection,
  onNavigate,
  user,
  authReady,
  onSignIn,
  onSignOut,
  savedCount,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{id: NavSection; label: string}> = [
    {id: 'catalog', label: 'All Games'},
    {id: 'genres', label: 'Genres'},
    {id: 'direct', label: 'Direct Downloads'},
    {id: 'epic-steam', label: 'Epic & Steam'},
    {id: 'saved', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved'},
  ];

  const handleNavClick = (section: NavSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0A0B0E]/95 backdrop-blur-sm border-b border-[#262A34]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('catalog');
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
          className="font-display text-xl font-bold tracking-tight text-[#F3F4F6] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626]"
        >
          LibrePlay
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DC2626] ${
                  isActive
                    ? 'text-[#F3F4F6] border-[#DC2626]'
                    : 'border-transparent hover:text-[#F3F4F6] hover:border-[#3F4656]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {!authReady ? (
            <span className="text-xs text-[#9CA3AF] whitespace-nowrap shrink-0">Loading</span>
          ) : user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Signed in as ${user.displayName || 'Player'} — Click to sign out`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#F3F4F6] bg-[#1A1D24] border border-[#262A34] hover:border-[#DC2626] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
            >
              <span className="max-w-[120px] truncate">{user.displayName || 'Account'}</span>
              <LogOut className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 text-[#F3F4F6] hover:bg-[#1A1D24] rounded-sm transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#262A34] bg-[#13151B] px-4 py-3 flex flex-wrap gap-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`px-3 py-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                activeSection === item.id
                  ? 'text-[#DC2626] underline underline-offset-4'
                  : 'text-[#9CA3AF]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
