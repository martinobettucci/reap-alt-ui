import React from 'react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { navRoutes } from '../../routes/config';

interface SidebarNavProps {
  isOpen: boolean;
  onClose: () => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ isOpen, onClose }) => {
  return (
    <>
      <div
        className={clsx(
          'fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-950/95 backdrop-blur transition-transform duration-200 ease-in-out md:static md:z-auto md:translate-x-0',
          {
            '-translate-x-full md:translate-x-0': !isOpen,
            'translate-x-0': isOpen
          }
        )}
      >
        <div className="flex h-full flex-col border-r border-slate-800/60 bg-slate-950/90">
          <div className="flex items-center gap-2 px-6 py-5 text-lg font-semibold text-brand-200">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300">
              RA
            </span>
            Reap Automation
          </div>
          <nav className="flex-1 space-y-1 px-4">
            {navRoutes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                end={route.path === '/'}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand-500/20 text-brand-100'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  )
                }
                onClick={onClose}
              >
                {route.label}
              </NavLink>
            ))}
          </nav>
          <div className="px-6 py-4 text-xs text-slate-500">
            v0.1.0 &bull; Node 22 runtime
          </div>
        </div>
      </div>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}
    </>
  );
};

export default SidebarNav;
