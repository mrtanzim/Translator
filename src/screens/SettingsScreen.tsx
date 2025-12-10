
import React from 'react';
import { GlassCard } from '../components/GlassCard';
import { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
}

const Toggle = ({ enabled, onChange }: { enabled: boolean, onChange: (v: boolean) => void }) => (
  <button
    className={`${
      enabled ? 'bg-violet-600' : 'bg-gray-300 dark:bg-gray-700'
    } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2`}
    onClick={() => onChange(!enabled)}
  >
    <span
      className={`${
        enabled ? 'translate-x-6' : 'translate-x-1'
      } inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm`}
    />
  </button>
);

const Section = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="mb-8">
    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4 ml-1">{title}</h3>
    <GlassCard className="space-y-1 bg-white/40 dark:bg-black/40" noPadding>
      {children}
    </GlassCard>
  </div>
);

const Row = ({ label, children, border = true }: { label: string, children?: React.ReactNode, border?: boolean }) => (
  <div className={`flex items-center justify-between p-4 ${border ? 'border-b border-gray-200/50 dark:border-white/5' : ''}`}>
    <span className="text-gray-700 dark:text-gray-200 font-medium">{label}</span>
    {children}
  </div>
);

export default function SettingsScreen({ settings, updateSetting }: SettingsScreenProps) {
  return (
    <div className="p-4 md:p-12 max-w-3xl mx-auto pb-24">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Settings</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Customize your translation experience</p>

      <Section title="Appearance">
        <Row label="Theme">
          <div className="flex bg-gray-200 dark:bg-black/40 rounded-lg p-1">
            {(['light', 'dark', 'auto'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => updateSetting('theme', mode)}
                className={`
                  px-4 py-1.5 rounded-md text-sm capitalize transition-all font-medium
                  ${settings.theme === mode 
                    ? 'bg-white dark:bg-gray-700 shadow-sm text-violet-600 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}
                `}
              >
                {mode}
              </button>
            ))}
          </div>
        </Row>
        <Row label="Glassmorphism Level" border={false}>
          <select 
            value={settings.glassmorphismLevel}
            onChange={(e) => updateSetting('glassmorphismLevel', e.target.value as any)}
            className="bg-transparent text-right font-medium text-gray-600 dark:text-gray-300 focus:outline-none cursor-pointer hover:text-violet-500"
          >
            <option className="bg-white dark:bg-gray-800" value="low">Low</option>
            <option className="bg-white dark:bg-gray-800" value="medium">Medium</option>
            <option className="bg-white dark:bg-gray-800" value="high">High</option>
          </select>
        </Row>
      </Section>

      <Section title="Translation & AI">
        <Row label="Auto Detect Language">
          <Toggle enabled={settings.autoDetectLanguage} onChange={(v) => updateSetting('autoDetectLanguage', v)} />
        </Row>
        <Row label="Translation Speed" border={false}>
          <select 
            value={settings.translationSpeed}
            onChange={(e) => updateSetting('translationSpeed', e.target.value as any)}
            className="bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm px-3 py-1.5 focus:ring-2 focus:ring-violet-500 dark:text-white outline-none"
          >
            <option className="bg-white dark:bg-gray-800" value="fast">Fast</option>
            <option className="bg-white dark:bg-gray-800" value="balanced">Balanced</option>
            <option className="bg-white dark:bg-gray-800" value="accurate">Accurate</option>
          </select>
        </Row>
      </Section>

      <Section title="Voice & Audio">
        <Row label="Auto-play Translation">
          <Toggle enabled={settings.autoPlayTranslation} onChange={(v) => updateSetting('autoPlayTranslation', v)} />
        </Row>
        <Row label="Show Pronunciation">
          <Toggle enabled={settings.showPronunciation} onChange={(v) => updateSetting('showPronunciation', v)} />
        </Row>
        <Row label="Voice Speed" border={false}>
           <div className="flex items-center space-x-3 bg-gray-100 dark:bg-black/30 px-3 py-1 rounded-full">
             <span className="text-xs text-gray-500 font-bold uppercase">Slow</span>
             <input 
               type="range" 
               min="0" max="2" step="1"
               value={settings.voiceSpeed === 'slow' ? 0 : settings.voiceSpeed === 'normal' ? 1 : 2}
               onChange={(e) => {
                 const v = parseInt(e.target.value);
                 updateSetting('voiceSpeed', v === 0 ? 'slow' : v === 1 ? 'normal' : 'fast');
               }}
               className="w-20 accent-violet-600 h-1"
             />
             <span className="text-xs text-gray-500 font-bold uppercase">Fast</span>
           </div>
        </Row>
      </Section>

      <div className="text-center text-xs text-gray-400 mt-12 mb-8">
        <p className="mb-1">TranslateAI Web Edition v2.1.0</p>
        <p>Built with React, TypeScript & Tailwind CSS</p>
      </div>
    </div>
  );
}
