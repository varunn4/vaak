import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Settings as SettingsIcon,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { getTranslations } from '../services/i18n';

export const Settings: React.FC = () => {
  const { profile, updateProfile, resetDemoData, setActiveTab } = useFinancial();
  const tr = getTranslations(profile.preferredLanguage);

  const [name, setName] = useState(profile.name);
  const [tradeName, setTradeName] = useState(profile.tradeName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [category, setCategory] = useState(profile.category);
  const [address, setAddress] = useState(profile.address);
  const [city, setCity] = useState(profile.city);
  const [gstin, setGstin] = useState(profile.gstin);
  const [preferredLanguage, setPreferredLanguage] = useState(profile.preferredLanguage);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [confirmReset, setConfirmReset] = useState(false);

  const handleConfirmReset = () => {
    resetDemoData();
    setName('Srinivas Textiles');
    setTradeName('Srinivas Textiles — Cotton, Silk & Garments');
    setOwnerName('Meenakshi Sundaram');
    setCategory('Cotton, Silk & Garments Wholesale');
    setAddress('No. 42, Godown Street, Sowcarpet');
    setCity('Chennai');
    setGstin('33AAACM1234F1Z5');
    setPreferredLanguage('tanglish');
    setConfirmReset(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      tradeName,
      ownerName,
      category,
      address,
      city,
      gstin,
      preferredLanguage,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-ivory-border shadow-sm">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <SettingsIcon className="w-5 h-5 text-indigo-royal" />
            <h1 className="text-xl sm:text-2xl font-black text-indigo-deep">
              {tr.settingsPageTitle}
            </h1>
          </div>
          <p className="text-xs text-indigo-deep/60">
            {tr.settingsPageSubtitle}
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 transition-all self-start sm:self-auto"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{tr.resetDemoDataBtn}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="px-3.5 py-2 rounded-xl bg-[#D97706] hover:bg-amber-700 text-white text-xs font-bold transition-colors"
            >
              {tr.confirmResetMeenaBtn}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 rounded-xl bg-ivory-warm border border-ivory-border text-xs font-semibold text-indigo-deep"
            >
              {tr.cancel}
            </button>
          </div>
        )}
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Business settings successfully updated and saved locally!</span>
        </div>
      )}

      {/* Profile Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm">
        {/* Wispr Flow Direct Dictation Status */}
        <div className="p-3.5 mb-5 rounded-2xl bg-lavender-soft/40 border border-indigo-royal/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 text-indigo-deep">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="font-bold">Wispr Flow Desktop Dictation Enabled:</span>
            <span className="text-indigo-deep/70 text-[11px]">Focus any profile field below to dictate directly in Tamil, Tanglish, or English.</span>
          </div>
          <span className="text-[10px] uppercase font-bold text-indigo-royal px-2.5 py-0.5 rounded-full bg-white border border-indigo-royal/20 self-start sm:self-auto shrink-0">
            Wispr Flow Ready
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-5 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Business Legal Name
              </label>
              <input
                type="text"
                placeholder="Dictate or type business name (Wispr Flow ready)"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs font-bold rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>

            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Trade Name / Shop Signboard
              </label>
              <input
                type="text"
                placeholder="Dictate or type trade name (Wispr Flow ready)"
                value={tradeName}
                onChange={e => setTradeName(e.target.value)}
                className="w-full text-xs font-medium rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Proprietor / Managing Partner
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={e => setOwnerName(e.target.value)}
                className="w-full text-xs font-medium rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>

            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Business Category
              </label>
              <input
                type="text"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full text-xs font-medium rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Street Address & Locality
              </label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full text-xs font-medium rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>

            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                City / Hub
              </label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full text-xs font-medium rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                GSTIN (Goods and Services Tax Number)
              </label>
              <input
                type="text"
                value={gstin}
                onChange={e => setGstin(e.target.value)}
                className="w-full text-xs font-mono font-semibold rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              />
            </div>

            <div>
              <label className="font-bold uppercase tracking-wider text-indigo-deep/60 block mb-1">
                Default Conversation & Audio Dialect
              </label>
              <select
                value={preferredLanguage}
                onChange={e => setPreferredLanguage(e.target.value as 'ta' | 'en' | 'tanglish')}
                className="w-full text-xs font-bold rounded-xl border border-ivory-border px-3.5 py-2.5 bg-ivory-warm focus:outline-none focus:ring-2 focus:ring-indigo-royal/40"
              >
                <option value="tanglish">Tanglish (Tamil-English Code Switch - Recommended)</option>
                <option value="ta">தமிழ் (Pure Tamil)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-ivory-border flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-royal hover:bg-indigo-deep text-white font-bold text-xs shadow-md transition-all"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Audit Log Quick Access */}
      <div className="p-4 rounded-2xl bg-white border border-ivory-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-bold text-indigo-deep">MSME Audit Trail & Event Log</h3>
          <p className="text-[11px] text-indigo-deep/60">Inspect all cryptographic system state transitions, intent parsing, and double-entry postings.</p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('accounting')}
          className="px-4 py-2 rounded-xl bg-ivory-warm hover:bg-ivory border border-ivory-border text-xs font-bold text-indigo-royal transition-colors self-start sm:self-auto shrink-0"
        >
          View Audit Trail
        </button>
      </div>

      {/* Trust & Safety notice */}
      <div className="p-4 rounded-2xl bg-ivory-warm border border-ivory-border text-xs text-indigo-deep/70 flex items-start space-x-3">
        <ShieldCheck className="w-5 h-5 text-indigo-royal shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-indigo-deep">MSME Trust and Safety Boundary:</span>
          <p className="mt-0.5 text-[11px] leading-relaxed">
            VAAK does not claim live bank sync or direct GST portal filing. All numbers represent your shop's internal validated double-entry books and local digital twin simulations.
          </p>
        </div>
      </div>

    </div>
  );
};
