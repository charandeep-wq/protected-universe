'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, Search, Upload, Plus, LogOut, User } from 'lucide-react';

interface NavbarProps {
  onOpenSidebar: () => void;
  onOpenUpload: () => void;
  onOpenNewNote: () => void;
  userEmail?: string;
  displayName?: string;
}

export function Navbar({
  onOpenSidebar,
  onOpenUpload,
  onOpenNewNote,
  userEmail,
  displayName,
}: NavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 h-16 glass-panel border-b border-white/10 px-4 lg:px-8 flex items-center justify-between gap-4">
      {/* Mobile Toggle & Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={onOpenSidebar}
          className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 lg:hidden"
          aria-label="Open Sidebar Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files, notes, folders..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/60 border border-white/10 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 transition-all"
          />
        </form>
      </div>

      {/* Quick Action Buttons & Profile Menu */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenNewNote}
          className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium border border-white/10 transition-all shadow-sm"
        >
          <Plus className="w-4 h-4 text-brand-400" />
          <span>New Note</span>
        </button>

        <button
          onClick={onOpenUpload}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shadow-lg shadow-brand-600/30 transition-all"
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 border border-brand-500/40 hover:bg-brand-500/30 transition-all"
            aria-label="User Profile Menu"
          >
            <User className="w-5 h-5" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl glass-panel border border-white/10 shadow-2xl p-2 z-50 animate-fade-in">
              <div className="px-3 py-2 border-b border-white/10">
                <p className="text-sm font-medium text-white truncate">
                  {displayName || 'User'}
                </p>
                <p className="text-xs text-gray-400 truncate">{userEmail || 'user@cloudstorage.private'}</p>
              </div>

              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  router.push('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all text-left mt-1"
              >
                <User className="w-4 h-4 text-gray-400" />
                <span>Account Settings</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all text-left mt-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
