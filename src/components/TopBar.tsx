import React, { useState, useRef, useEffect } from 'react';
import { Globe, Settings, ChevronDown, Home, RotateCcw, Database } from 'lucide-react';
import type { ActivePage, SchoolSettings } from '../types';
import type { Lang } from '../i18n';
import { TRANSLATIONS } from '../i18n';
import { VigoLogoMark } from './VigoIcons';

interface TopBarProps {
  activePage: ActivePage;
  pageBreadcrumb?: string;
  lang: Lang;
  onToggleLang: () => void;
  onNavigate: (page: ActivePage) => void;
  onBackupNow: () => void;
  onResetDemo: () => void;
  settings: SchoolSettings;
}

export function TopBar({
  activePage,
  pageBreadcrumb,
  lang,
  onToggleLang,
  onNavigate,
  onBackupNow,
  onResetDemo,
  settings,
}: TopBarProps) {
  const t = TRANSLATIONS[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 no-print">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 overflow-hidden">
        {activePage === 'dashboard' ? (
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-start group cursor-pointer min-w-0 max-w-full"
          >
            <VigoLogoMark className="w-8 h-8 shrink-0" />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="text-[13.5px] sm:text-[14px] font-bold text-slate-900 truncate">
                {settings.schoolNameFr}
              </div>
              <div className="text-[11px] font-medium text-slate-500 truncate">
                {settings.schoolNameAr}
              </div>
            </div>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2 text-slate-600 hover:text-[#1877F2] transition-colors text-[13px] font-semibold cursor-pointer px-2 py-1 rounded-md hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <Home className="w-4 h-4" />
              <span>{t.home}</span>
            </button>
            <span className="text-slate-300 select-none">|</span>
            <span className="text-[14px] font-bold text-slate-900 truncate">
              {pageBreadcrumb}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label={lang === 'fr' ? 'Passer en arabe' : 'Passer en français'}
        >
          <Globe className="w-4 h-4 text-slate-500" />
          <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activePage === 'settings'
              ? 'bg-blue-50 text-[#1877F2]'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">{t.settings}</span>
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 ps-1.5 pe-2 py-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            aria-expanded={menuOpen}
          >
            <span className="w-7 h-7 rounded-full bg-[#1877F2] text-white text-xs font-bold flex items-center justify-center shrink-0">
              A
            </span>
            <div className="hidden md:block text-start leading-tight">
              <div className="text-[12.5px] font-semibold text-slate-800">{t.admin}</div>
              <div className="text-[10.5px] text-slate-500">{t.admin}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute end-0 mt-1.5 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5 z-50">
              <div className="px-3 py-2 border-b border-slate-100">
                <div className="text-xs font-bold text-slate-800">
                  {settings.schoolNameFr}
                </div>
                <div className="text-[11px] text-slate-500">{settings.agrement}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate('settings');
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.settings}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onBackupNow();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-slate-400" />
                <span>{t.backupNow}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onResetDemo();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ar' ? 'إعادة ضبط البيانات التجريبية' : 'Réinitialiser la démo'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
