import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/',            label: 'Home' },
  { to: '/standings',   label: 'Standings' },
  { to: '/drivers',     label: 'Drivers' },
  { to: '/predictions', label: 'Predictions' },
  { to: '/analytics',   label: 'Simulation' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-[1400px] mx-auto px-6 h-14 flex items-center justify-between gap-8">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-3 shrink-0">
          <div className="w-7 h-7 bg-[#E10600] flex items-center justify-center" style={{ clipPath: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)' }}>
            <span className="text-white font-black text-[11px] italic tracking-tighter">PC</span>
          </div>
          <span className="font-extrabold text-[15px] italic tracking-tighter uppercase">
            Pit<span className="text-[#E10600]">Club</span>
          </span>
        </NavLink>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `text-[11px] font-black uppercase tracking-[0.2em] transition-all relative group ${
                  isActive ? 'text-white' : 'text-white/40 hover:text-white/80'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && (
                    <span className="absolute -bottom-[18px] left-0 right-0 h-[2px] bg-[#E10600]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.06] rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-[#E10600] animate-pulse" />
            <span className="text-[9px] font-black uppercase tracking-widest text-white/50">Live Engine</span>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-white/60 hover:text-white transition-colors"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-[#0B0B0B] border-t border-white/[0.06] px-6 py-4 space-y-3">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block text-[12px] font-black uppercase tracking-widest py-2 ${isActive ? 'text-[#E10600]' : 'text-white/50'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
