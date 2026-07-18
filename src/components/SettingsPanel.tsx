/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BusinessSettings, UserSession } from '../types';
import { 
  Building, 
  Coins, 
  BellRing, 
  SunMoon, 
  Save, 
  AlertCircle, 
  UserSquare, 
  Sparkles, 
  Upload, 
  FileImage,
  Lock
} from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsPanelProps {
  settings: BusinessSettings;
  currentUser: UserSession | null;
  onSaveSettings: (newSettings: BusinessSettings) => void;
}

export default function SettingsPanel({
  settings,
  currentUser,
  onSaveSettings
}: SettingsPanelProps) {
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl || '');
  const [currency, setCurrency] = useState(settings.currency);
  const [reminderDays, setReminderDays] = useState(settings.reminderDays);
  const [theme, setTheme] = useState(settings.theme);
  const [logoFile, setLogoFile] = useState<string | null>(null);
  
  // Update local states if settings props change
  useEffect(() => {
    setBusinessName(settings.businessName);
    setLogoUrl(settings.logoUrl || '');
    setCurrency(settings.currency);
    setReminderDays(settings.reminderDays);
    setTheme(settings.theme);
  }, [settings]);

  const isAdmin = currentUser?.role === 'Administrator';

  // Simulated drag-and-drop or file upload handler
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLogoFile(result);
        setLogoUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    onSaveSettings({
      businessName,
      logoUrl,
      currency,
      reminderDays: Number(reminderDays),
      theme
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-white tracking-tight">System Configuration</h2>
        <p className="text-xs text-gray-400">Configure global billing settings, currency metrics, and automated alert parameters.</p>
      </div>

      {!isAdmin && (
        <div className="p-3.5 bg-red-950/20 border border-red-500/10 text-red-300 text-xs rounded-2xl flex items-center gap-2 font-mono">
          <Lock className="w-4 h-4 shrink-0 text-red-400" />
          <span>RBAC RESTRICTION: Only <b>Administrators</b> are authorized to modify global business parameters. Your access level is restricted.</span>
        </div>
      )}

      <div className="bg-[#101014] border border-gray-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Business details */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center gap-2">
              <Building className="w-4 h-4 text-amber-500" /> Academy Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Business Name */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Academy Branding Name</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 px-3.5 text-sm text-white focus:outline-none focus:border-amber-500/40 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                  placeholder="e.g. Alpha Trading Academy"
                />
              </div>

              {/* Currency configuration */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Active Currency Metric</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 pointer-events-none">
                    <Coins className="w-4 h-4 text-gray-500" />
                  </span>
                  <select
                    disabled={!isAdmin}
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 pl-9 pr-3.5 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                  >
                    <option value="$">USD Dollar ($)</option>
                    <option value="€">Euro (€)</option>
                    <option value="£">British Pound (£)</option>
                    <option value="₹">Indian Rupee (₹)</option>
                    <option value="¥">Japanese Yen (¥)</option>
                    <option value="₮">Tether (USDT)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Logo asset upload simulator */}
          <div className="space-y-4 border-t border-gray-800/60 pt-6">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center gap-2">
              <FileImage className="w-4 h-4 text-amber-500" /> Academy Logo Asset
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#16161c] border border-gray-800 flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl ? (
                  <img src={logoUrl} alt="Academy Logo Preview" className="w-full h-full object-cover" />
                ) : (
                  <Building className="w-8 h-8 text-gray-600" />
                )}
              </div>

              <div className="flex-1 w-full">
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Upload Logo Mark</label>
                <div className="relative w-full">
                  <input
                    type="file"
                    accept="image/*"
                    disabled={!isAdmin}
                    onChange={handleLogoUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    id="logo-upload-input"
                  />
                  <div className="w-full bg-[#16161c] border border-gray-800 hover:border-gray-700 rounded-xl py-2.5 px-4 text-xs text-gray-400 flex items-center gap-2 font-mono justify-center border-dashed">
                    <Upload className="w-4 h-4" />
                    <span>Click to upload image file (JPG, PNG, SVG)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Billing parameters */}
          <div className="space-y-4 border-t border-gray-800/60 pt-6">
            <h3 className="text-xs font-semibold text-amber-500 uppercase tracking-wider flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-500" /> Billing Reminders
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Reminder days threshold */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Expiring Soon Threshold</label>
                <select
                  disabled={!isAdmin}
                  value={reminderDays}
                  onChange={(e) => setReminderDays(Number(e.target.value))}
                  className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 px-3.5 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40 disabled:opacity-40 disabled:cursor-not-allowed font-mono"
                >
                  <option value={3}>3 Days notice</option>
                  <option value={5}>5 Days notice</option>
                  <option value={7}>7 Days notice (Default)</option>
                  <option value={10}>10 Days notice</option>
                  <option value={14}>14 Days notice</option>
                </select>
              </div>

              {/* Theme Settings (Dark/Light mode selector) */}
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1.5">Visual Palette Theme</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500 pointer-events-none">
                    <SunMoon className="w-4 h-4" />
                  </span>
                  <select
                    disabled={!isAdmin}
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
                    className="w-full bg-[#16161c] border border-gray-800 rounded-xl py-2.5 pl-9 pr-3.5 text-sm text-gray-300 focus:outline-none focus:border-amber-500/40 disabled:opacity-40 disabled:cursor-not-allowed font-medium"
                  >
                    <option value="dark">Immersive Charcoal & Gold (Default)</option>
                    <option value="light">Classic Clean Amber (Light mode previewed in container)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Action button */}
          {isAdmin && (
            <div className="flex justify-end pt-4 border-t border-gray-800/60">
              <button
                type="submit"
                className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-black font-extrabold rounded-xl py-3 px-6 shadow-lg shadow-amber-500/10 transition-all flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save Configuration
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
