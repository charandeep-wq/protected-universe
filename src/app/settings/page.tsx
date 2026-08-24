'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { ShieldCheck } from 'lucide-react';

export default function SettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<{ email: string; displayName?: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => setUser(data.user));
  }, []);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenUpload={() => {}}
          onOpenNewNote={() => {}}
        />

        <main className="flex-1 p-4 lg:p-8 space-y-6 max-w-4xl mx-auto w-full">
          <div className="border-b border-white/10 pb-4">
            <h1 className="text-2xl font-black text-white">Account Settings</h1>
            <p className="text-xs text-gray-400">Manage security settings and account details.</p>
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/10 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-500/20 text-brand-300 border border-brand-500/30 flex items-center justify-center font-bold text-xl">
                {user?.displayName?.[0] || 'U'}
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">{user?.displayName || 'User'}</h3>
                <p className="text-xs text-gray-400 font-mono">{user?.email}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-4">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Security Specifications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-300">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="font-bold text-white">Password Encryption</span>
                  <p className="text-gray-400">Argon2id cryptographic hash with unique salt</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="font-bold text-white">Session Security</span>
                  <p className="text-gray-400">HttpOnly SameSite secure cookie JWTs</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="font-bold text-white">Data Storage</span>
                  <p className="text-gray-400">Metadata in PostgreSQL, Binary payload in Private S3</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
                  <span className="font-bold text-white">Multi-Tenant Isolation</span>
                  <p className="text-gray-400">Enforced database ownership scopes (`userId` validation)</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
