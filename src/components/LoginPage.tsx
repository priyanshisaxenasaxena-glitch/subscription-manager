/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { dbService } from '../lib/dbService';
import { UserSession } from '../types';
import { Shield, Key, Mail, Lock, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginPageProps {
  onLoginSuccess: (user: UserSession) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('admin@trading.com');
  const [password, setPassword] = useState('admin123');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRoleSelect = (role: 'admin' | 'editor' | 'viewer') => {
    if (role === 'admin') {
      setEmail('admin@trading.com');
      setPassword('admin123');
    } else if (role === 'editor') {
      setEmail('editor@trading.com');
      setPassword('editor123');
    } else {
      setEmail('viewer@trading.com');
      setPassword('viewer123');
    }
    setError(null);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Give it a tiny delay for high-fidelity feel
    setTimeout(() => {
      try {
        const user = dbService.login(email, password);
        onLoginSuccess(user);
      } catch (err: any) {
        setError(err.message || 'Invalid credentials');
      } finally {
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#060608] text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Absolute decorative gradient glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-yellow-600/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-yellow-900/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-amber-600/5 blur-[100px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full max-w-md z-10"
      >
        {/* Trading Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 mb-4 shadow-xl shadow-amber-500/10 border border-amber-400/20">
            <Sparkles className="w-8 h-8 text-[#0c0c0e]" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-sans text-transparent bg-clip-text bg-gradient-to-r from-yellow-100 via-amber-300 to-yellow-500">
            ALPHA EDGE
          </h1>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-500 mt-1 font-medium">
            TRADING ACADEMY
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Subscription Management & Role-Based Access Control
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-[#101014]/80 backdrop-blur-md rounded-3xl p-8 border border-yellow-600/15 shadow-2xl shadow-yellow-500/5">
          <h2 className="text-xl font-medium mb-6 text-yellow-100/90 flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-500" /> Secure Portal Sign In
          </h2>

          {error && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-sm flex gap-2 items-start"
            >
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-sans"
                  placeholder="name@trading.com"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-500">
                  <Key className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all font-mono"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-gray-200 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-gray-800 bg-[#16161c] text-amber-500 focus:ring-amber-500/40 w-4 h-4"
                />
                Remember this device
              </label>
              <span className="text-amber-500 hover:underline cursor-pointer">Forgot password?</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-semibold rounded-xl py-3.5 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Shield className="w-4 h-4" /> Sign In securely
                </>
              )}
            </button>
          </form>

          {/* Quick RBAC Role Presets Selector */}
          <div className="mt-8 border-t border-gray-800/60 pt-6">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider mb-3 text-center">
              Quick Role Test Selector
            </h3>
            <p className="text-[11px] text-gray-400 mb-4 text-center">
              Instantly seed fields with correct passwords to explore role limitations.
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleSelect('admin')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  email === 'admin@trading.com'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                    : 'bg-[#14141a] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-300'
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-amber-500">ADMIN</span>
                <span className="text-[9px] text-gray-400 opacity-80">Full Control</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('editor')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  email === 'editor@trading.com'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                    : 'bg-[#14141a] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-300'
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-amber-500">EDITOR</span>
                <span className="text-[9px] text-gray-400 opacity-80">Add/Edit Only</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('viewer')}
                className={`py-2 px-1 rounded-lg border text-xs font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  email === 'viewer@trading.com'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                    : 'bg-[#14141a] border-gray-800 text-gray-400 hover:border-gray-700 hover:text-gray-300'
                }`}
              >
                <span className="text-[10px] font-mono font-bold text-amber-500">VIEWER</span>
                <span className="text-[9px] text-gray-400 opacity-80">Read-Only</span>
              </button>
            </div>
            
            {/* Legend detailing features */}
            <div className="mt-4 bg-[#14141a]/60 p-3 rounded-xl border border-gray-800/40">
              <span className="text-[10px] text-gray-500 block mb-1 font-mono uppercase tracking-wider">Access privileges</span>
              <ul className="text-[10px] text-gray-400 space-y-1 list-disc list-inside">
                <li><b className="text-amber-500/90">Viewer:</b> Read logs, view reports, look up profiles.</li>
                <li><b className="text-amber-500/90">Editor:</b> All Viewer + Register & Edit + Renew subscribers.</li>
                <li><b className="text-amber-500/90">Admin:</b> Full Control + Delete records + Save Business settings.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-gray-600 mt-8 font-mono">
          © 2026 Alpha Edge Academy Ltd. All connections are encrypted.
        </p>
      </motion.div>
    </div>
  );
}
