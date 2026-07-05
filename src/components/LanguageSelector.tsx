import React from 'react';
import { Language } from '../types';
import { Globe2 } from 'lucide-react';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function LanguageSelector({ currentLanguage, onLanguageChange }: LanguageSelectorProps) {
  const languages: { code: Language; name: string; native: string }[] = [
    { code: 'en', name: 'English', native: 'English' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
    { code: 'te', name: 'Telugu', native: 'తెలుగు' },
    { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' }
  ];

  return (
    <div id="language-selector" className="flex items-center gap-2 bg-slate-100 rounded-xl p-1 border border-slate-200">
      <div className="flex items-center text-slate-600 px-2 py-1">
        <Globe2 id="lang-globe-icon" className="w-4 h-4 mr-1 text-indigo-600" />
        <span className="text-xs font-semibold hidden md:inline">Language / భాష / भाषा</span>
      </div>
      <div id="lang-options" className="flex gap-1">
        {languages.map((lang) => (
          <button
            key={lang.code}
            id={`lang-btn-${lang.code}`}
            onClick={() => onLanguageChange(lang.code)}
            className={`px-3 py-1 text-xs font-medium rounded-lg transition-all duration-150 ${
              currentLanguage === lang.code
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-slate-700 hover:bg-slate-200'
            }`}
          >
            <span className="font-semibold block">{lang.native}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
