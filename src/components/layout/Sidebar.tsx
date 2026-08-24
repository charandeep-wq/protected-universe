'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Cloud,
  FileText,
  Image as ImageIcon,
  FileCode,
  Folder,
  Star,
  Trash2,
  Settings,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'All Files', href: '/files', icon: Cloud },
  { name: 'Notes', href: '/notes', icon: FileText },
  { name: 'Images', href: '/files?type=images', icon: ImageIcon },
  { name: 'PDFs & Docs', href: '/files?type=documents', icon: FileCode },
  { name: 'Folders', href: '/folders', icon: Folder },
  { name: 'Favorites', href: '/favorites', icon: Star },
  { name: 'Trash', href: '/trash', icon: Trash2 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 glass-panel border-r border-white/10 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* App Brand Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 group-hover:scale-105 transition-transform">
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-wide text-lg">Protected Universe</h1>
              <p className="text-[10px] text-gray-400 font-mono">PRIVATE PERSONAL STORAGE</p>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-white lg:hidden"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40 shadow-sm shadow-brand-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-brand-400' : 'text-gray-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Security badge footer */}
        <div className="p-4 m-4 rounded-xl bg-slate-900/60 border border-white/5 text-xs text-gray-400">
          <div className="flex items-center gap-2 mb-1 text-emerald-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            End-to-End Private
          </div>
          <p className="text-[11px] leading-relaxed text-gray-400">
            Metadata isolated in PostgreSQL. Objects secured in private storage.
          </p>
        </div>
      </aside>
    </>
  );
}
