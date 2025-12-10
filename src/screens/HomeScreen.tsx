
import React, { useState, useRef, useEffect } from 'react';
import { GlassCard } from '../components/GlassCard';
import { LanguageSelector } from '../components/LanguageSelector';
import { translateText } from '../services/geminiService';
import { SUPPORTED_LANGUAGES, SYSTEM_PROMPT } from '../constants';
import { TranslationResult, IWindow } from '../types';
import { 
  SpeakerWaveIcon, 
  ClipboardDocumentCheckIcon, 
  MicrophoneIcon,
  PhotoIcon,
  ArrowPathIcon,
  XMarkIcon,
  SparklesIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathRoundedSquareIcon
} from '@heroicons/react/24/outline';
import { AppSettings } from '../types';

interface HomeScreenProps {
  settings: AppSettings;
}

export default function HomeScreen({ settings }: HomeScreenProps) {
  const [text, setText] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // Feedback Modal State
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackStep, setFeedbackStep] = useState<'question' | 'options'>('question');

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranslate = async () => {
    if ((!text && !image) || loading) return;
    
    setLoading(true);
    setResult(null);
    setShowFeedbackModal(false); // Reset modal on new translation
    setFeedbackStep('question');
    
    try {
      const data = await translateText(text, targetLang, image || undefined);
      setResult(data);
      
      if (settings.autoPlayTranslation && data.translations.primary) {
        speak(data.translations.primary);
      }

      // Show feedback modal if it was an image translation
      if (image) {
        setTimeout(() => setShowFeedbackModal(true), 1000);
      }

    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        // Reset feedback state on new image
        setShowFeedbackModal(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFeedback = (success: boolean) => {
    if (success) {
      setShowFeedbackModal(false);
      // Ideally show a small toast here
      alert("Thanks for your feedback! We've marked this as successful.");
    } else {
      setFeedbackStep('options');
    }
  };

  const handleRetry = () => {
    setShowFeedbackModal(false);
    handleTranslate();
  };

  const speak = (txt: string) => {
    const utterance = new SpeechSynthesisUtterance(txt);
    utterance.lang = targetLang;
    utterance.rate = settings.voiceSpeed === 'slow' ? 0.8 : settings.voiceSpeed === 'fast' ? 1.2 : 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
  };

  const toggleVoiceInput = () => {
    const Win = window as unknown as IWindow;
    const SpeechRecognition = Win.SpeechRecognition || Win.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Voice input not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => prev + ' ' + transcript);
    };

    recognition.start();
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 relative">
      
      {/* Feedback Modal Overlay */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <GlassCard intensity="high" className="max-w-md w-full text-center space-y-6 p-8 relative shadow-2xl border-white/40">
            <button 
              onClick={() => setShowFeedbackModal(false)}
              className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>

            {feedbackStep === 'question' ? (
              <div className="space-y-6">
                <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <PhotoIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">Did the image translation succeed?</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">Help us improve accuracy by rating this result.</p>
                
                <div className="flex justify-center gap-4 mt-6">
                  <button 
                    onClick={() => handleFeedback(true)} 
                    className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-xl font-medium transition-all shadow-lg hover:shadow-green-500/30"
                  >
                    <CheckCircleIcon className="w-5 h-5" />
                    Yes, it's good
                  </button>
                  <button 
                    onClick={() => handleFeedback(false)} 
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-3 px-6 rounded-xl font-medium transition-all"
                  >
                    <XCircleIcon className="w-5 h-5" />
                    No, bad result
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="mx-auto w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400">
                  <ArrowPathRoundedSquareIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">Sorry about that!</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">Would you like to try running the translation again?</p>
                
                <div className="flex flex-col gap-3 mt-6">
                  <button 
                    onClick={handleRetry} 
                    className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-3 px-6 rounded-xl font-medium transition-all shadow-lg hover:shadow-violet-500/30"
                  >
                    <ArrowPathIcon className="w-5 h-5" />
                    Re-translate Image
                  </button>
                  <button 
                    onClick={() => { setShowFeedbackModal(false); alert("Thanks! We've noted this for improvement."); }} 
                    className="w-full py-3 px-6 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium"
                  >
                    Skip & Provide Feedback
                  </button>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Translation</h1>
          <p className="text-gray-500 dark:text-gray-400">AI-powered multilingual assistant</p>
        </div>
        
        {/* Language Controls */}
        <GlassCard className="flex items-center space-x-2 p-2 w-full md:w-auto">
          <LanguageSelector selected={sourceLang} onChange={setSourceLang} label="From" />
          <button 
            onClick={() => { const t = sourceLang; setSourceLang(targetLang); setTargetLang(t); }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5 text-gray-500 dark:text-gray-300" />
          </button>
          <LanguageSelector selected={targetLang} onChange={setTargetLang} label="To" />
        </GlassCard>
      </div>

      {/* Input Area */}
      <GlassCard className="relative overflow-hidden group">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to translate..."
          className="w-full h-32 md:h-40 bg-transparent border-none focus:ring-0 text-xl text-gray-800 dark:text-white placeholder-gray-400 resize-none"
        />
        
        {image && (
          <div className="relative inline-block mt-4 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 group/img">
            <img src={image} alt="Upload" className="h-32 w-auto object-cover" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-1 right-1 bg-black/50 hover:bg-red-500 text-white p-1 rounded-full transition-colors opacity-0 group-hover/img:opacity-100"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200 dark:border-white/10">
          <div className="flex space-x-2">
            <button 
              onClick={toggleVoiceInput}
              className={`p-2 rounded-lg transition-all ${listening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
            >
              <MicrophoneIcon className="w-6 h-6" />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
            >
              <PhotoIcon className="w-6 h-6" />
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </button>
          </div>

          <button
            onClick={handleTranslate}
            disabled={loading || (!text && !image)}
            className={`
              px-6 py-2 rounded-xl font-semibold text-white transition-all
              ${loading || (!text && !image) 
                ? 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed' 
                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-lg hover:scale-105 active:scale-95'}
            `}
          >
            {loading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </GlassCard>

      {/* Results Area */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Result */}
          <GlassCard intensity="high" className="border-l-4 border-purple-500">
            <div className="flex justify-between items-start mb-4">
              <span className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                {result.target_language_name}
              </span>
              <div className="flex space-x-2">
                <button onClick={() => speak(result.translations.primary)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg transition-colors">
                  <SpeakerWaveIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
                <button onClick={() => copy(result.translations.primary)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg transition-colors">
                  <ClipboardDocumentCheckIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
            </div>
            
            <div className="text-2xl md:text-4xl font-light text-gray-900 dark:text-white leading-relaxed mb-6">
              {result.translations.primary}
            </div>

            {/* Alternatives */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.translations.formal_version && (
                <div className="bg-white/50 dark:bg-black/20 p-3 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 mb-1 block">FORMAL</span>
                  <p className="text-gray-800 dark:text-gray-200">{result.translations.formal_version}</p>
                </div>
              )}
              {result.translations.casual_version && (
                <div className="bg-white/50 dark:bg-black/20 p-3 rounded-xl">
                  <span className="text-xs font-semibold text-gray-500 mb-1 block">CASUAL</span>
                  <p className="text-gray-800 dark:text-gray-200">{result.translations.casual_version}</p>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Detailed Analysis Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Synonyms */}
            {result.synonyms && result.synonyms.length > 0 && (
              <GlassCard intensity="low">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                  <SparklesIcon className="w-5 h-5 mr-2 text-yellow-500" />
                  Synonyms
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.synonyms.map((syn, i) => (
                    <span key={i} className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-sm">
                      {syn.word}
                    </span>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Definitions */}
            {result.definitions && result.definitions.length > 0 && (
              <GlassCard intensity="low">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Definitions</h3>
                <ul className="space-y-3">
                  {result.definitions.slice(0, 2).map((def, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-bold text-gray-800 dark:text-white">{def.word}</span> 
                      <span className="italic opacity-70"> ({def.part_of_speech})</span>: {def.meanings[0]}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
