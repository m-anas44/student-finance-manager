
import React, { useState } from 'react';
import { User, Mail, Globe, Save, LogOut, Shield, Bell } from 'lucide-react';
import { User as UserType } from '../types';

interface SettingsProps {
  user: UserType;
  onUpdateUser: (userData: Partial<UserType>) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    currency: user.currency
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">Account Settings</h2>
        <p className="text-slate-500">Manage your profile and application preferences.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <h3 className="text-lg font-bold text-slate-800">Personal Information</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <User size={14} /> Full Name
              </label>
              <input 
                type="text" required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Mail size={14} /> Email Address
              </label>
              <input 
                type="email" required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Globe size={14} /> Preferred Currency
              </label>
              <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.currency}
                onChange={e => setFormData({...formData, currency: e.target.value})}
              >
                <option value="PKR">PKR (Rs.)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <h3 className="text-lg font-bold text-slate-800">Preferences</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg"><Bell size={18} className="text-slate-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Budget Alerts</p>
                  <p className="text-xs text-slate-500">Get notified when you exceed 80% of budget.</p>
                </div>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 accent-emerald-600 cursor-pointer" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 rounded-lg"><Shield size={18} className="text-slate-600" /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Biometric Login</p>
                  <p className="text-xs text-slate-500">Extra security for your financial data.</p>
                </div>
              </div>
              <input type="checkbox" className="w-5 h-5 accent-emerald-600 cursor-pointer" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <button type="button" className="flex items-center gap-2 text-rose-500 font-semibold text-sm hover:underline">
            <LogOut size={18} /> Sign Out
          </button>
          <button 
            type="submit"
            className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
          >
            <Save size={20} />
            {saved ? 'Settings Saved!' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
