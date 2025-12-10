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
      enabled ? 'bg-purple-600' : 'bg-gray-200 dark:bg-gray-700'
    } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none`}
    onClick={() => onChange(!enabled)}
  >
    <span
      className={`${
        enabled ? 'translate-x-6' : 'translate-x-1'
      } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
    />
  </button>
);

const Section = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="mb-8">
    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 ml-2">{title}</h3>
    <GlassCard className="space-y-6">
      {children}
    </GlassCard>
  </div>
);

const Row = ({ label, children }: { label: string, children?: React.ReactNode }) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-700 dark:text-gray-200 font-medium">{label}</span>
    {children}
  </div>
);

export default function SettingsScreen({ settings, updateSetting }: SettingsScreenProps) {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Settings</h1>

      <Section title="Appearance">
        <Row label="Theme">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {(['light', 'dark', 'auto'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => updateSetting('theme', mode)}
                className={`
                  px-4 py-1 rounded-md text-sm capitalize transition-all
                  ${settings.theme === mode 
                    ? 'bg-white dark:bg-gray-700 shadow-sm text-purple-600 dark:text-white' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}
                `}
              >
                {mode}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <Section title="Translation">
        <Row label="Auto Detect Language">
          <Toggle enabled={settings.autoDetectLanguage} onChange={(v) => updateSetting('autoDetectLanguage', v)} />
        </Row>
        <Row label="Translation Speed">
          <select 
            value={settings.translationSpeed}
            onChange={(e) => updateSetting('translationSpeed', e.target.value as any)}
            className="bg-gray-50 dark:bg-gray-800 border-none rounded-lg text-sm p-2 focus:ring-2 focus:ring-purple-500 dark:text-white"
          >
            <option value="fast">Fast</option>
            <option value="balanced">Balanced</option>
            <option value="accurate">Accurate</option>
          </select>
        </Row>
      </Section>

      <Section title="Audio & Voice">
        <Row label="Auto-play Translation">
          <Toggle enabled={settings.autoPlayTranslation} onChange={(v) => updateSetting('autoPlayTranslation', v)} />
        </Row>
        <Row label="Show Pronunciation">
          <Toggle enabled={settings.showPronunciation} onChange={(v) => updateSetting('showPronunciation', v)} />
        </Row>
        <Row label="Voice Speed">
           <div className="flex items-center space-x-2">
             <span className="text-xs text-gray-400">Slow</span>
             <input 
               type="range" 
               min="0" max="2" step="1"
               value={settings.voiceSpeed === 'slow' ? 0 : settings.voiceSpeed === 'normal' ? 1 : 2}
               onChange={(e) => {
                 const v = parseInt(e.target.value);
                 updateSetting('voiceSpeed', v === 0 ? 'slow' : v === 1 ? 'normal' : 'fast');
               }}
               className="w-24 accent-purple-600"
             />
             <span className="text-xs text-gray-400">Fast</span>
           </div>
        </Row>
      </Section>

      <div className="text-center text-sm text-gray-400 mt-12">
        <p>TranslateAI Web v2.0</p>
        <p>Powered by Google Gemini</p>
      </div>
    </div>
  );
}