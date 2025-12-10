
import React, { useState, useEffect } from 'react';
import HomeScreen from './src/screens/HomeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { DEFAULT_SETTINGS } from './src/constants/index'; 
import { AppSettings } from './src/types/index';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { 
  HomeIcon, 
  Cog6ToothIcon as SettingsIcon,
  ClockIcon,
  MoonIcon,
  SunIcon
} from '@heroicons/react/24/outline';

function MainApp() {
  const [currentView, setCurrentView] = useState<'home' | 'settings' | 'history'>('home');
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    // Load settings from local storage
    const storedSettings = localStorage.getItem('app_settings');
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      } catch(e) {}
    }
  }, []);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('app_settings', JSON.stringify(newSettings));
  };

  const NavItem = ({ view, icon: Icon, label }: { view: string, icon: any, label: string }) => (
    <button
      onClick={() => setCurrentView(view as any)}
      className={`
        flex items-center space-x-3 w-full p-3 rounded-xl transition-all mb-1
        ${currentView === view 
          ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/30' 
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}
      `}
    >
      <Icon className="w-6 h-6" />
      <span className="font-medium hidden md:block">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
      
      {/* Sidebar */}
      <aside className="w-20 md:w-64 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl flex flex-col justify-between p-4 z-20">
        <div>
          <div className="flex items-center justify-center md:justify-start space-x-3 mb-10 px-2 mt-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-3">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600 hidden md:block tracking-tight">
              TranslateAI
            </span>
          </div>
          
          <nav>
            <NavItem view="home" icon={HomeIcon} label="Translate" />
            <NavItem view="history" icon={ClockIcon} label="History" />
            <NavItem view="settings" icon={SettingsIcon} label="Settings" />
          </nav>
        </div>

        <button
          onClick={toggleTheme}
          className="flex items-center justify-center p-3 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-all"
        >
          {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-500/10 rounded-full blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]" />
        </div>

        <div className="h-full overflow-y-auto scroll-smooth">
          {currentView === 'home' && <HomeScreen settings={settings} />}
          {currentView === 'settings' && <SettingsScreen settings={settings} updateSetting={updateSetting} />}
          {currentView === 'history' && (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center animate-fadeIn">
              <ClockIcon className="w-16 h-16 mb-4 opacity-20" />
              <h3 className="text-xl font-semibold mb-2">History</h3>
              <p>Your recent translations will appear here soon.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}
