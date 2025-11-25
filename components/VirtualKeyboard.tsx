
import React from 'react';
import { KEYBOARD_LAYOUT, CHAR_TO_KEY_MAP } from '../utils/constants';

interface VirtualKeyboardProps {
  activeChar: string;
  language: 'th' | 'en';
}

const FINGER_COLORS: Record<string, string> = {
  'lp': 'bg-pink-400 dark:bg-pink-600',
  'lr': 'bg-orange-400 dark:bg-orange-600',
  'lm': 'bg-yellow-400 dark:bg-yellow-600',
  'li': 'bg-green-400 dark:bg-green-600',
  't': 'bg-blue-400 dark:bg-blue-600', // Changed from slate to blue for better visibility
  'ri': 'bg-green-400 dark:bg-green-600',
  'rm': 'bg-yellow-400 dark:bg-yellow-600',
  'rr': 'bg-orange-400 dark:bg-orange-600',
  'rp': 'bg-pink-400 dark:bg-pink-600',
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ activeChar, language }) => {
  const targetKeyConfig = CHAR_TO_KEY_MAP[activeChar];

  // Determine if Shift is needed
  const needsShift = targetKeyConfig ? (language === 'th' ? targetKeyConfig.shiftTh === activeChar : targetKeyConfig.shiftEn === activeChar) : false;

  return (
    <div className="w-full max-w-5xl mx-auto p-6 bg-slate-200/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-3xl shadow-inner mt-6 select-none transition-colors border border-white/20 dark:border-slate-700/50">
      <div className="flex flex-col gap-2">
        {KEYBOARD_LAYOUT.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-2">
            {row.map((keyCfg) => {
              const isActive = targetKeyConfig && targetKeyConfig.code === keyCfg.code;

              // Highlight Logic: Active Key OR Shift Key if needed
              const isShiftKey = (keyCfg.code === 'ShiftLeft' || keyCfg.code === 'ShiftRight');
              const isHighlight = isActive || (needsShift && isShiftKey);

              const fingerColor = isHighlight ? FINGER_COLORS[targetKeyConfig?.finger || ''] || 'bg-blue-500' : 'bg-white dark:bg-slate-700';

              let widthClass = "w-12";
              if (keyCfg.code === 'Space') widthClass = "w-64";
              if (['Backspace', 'Tab', 'CapsLock', 'Enter', 'ShiftLeft', 'ShiftRight'].includes(keyCfg.code)) widthClass = "w-24 px-2";

              return (
                <div
                  key={keyCfg.code}
                  className={`
                    ${widthClass} h-12 rounded-xl shadow-[0_4px_0_0_rgba(0,0,0,0.1)] dark:shadow-[0_4px_0_0_rgba(0,0,0,0.3)]
                    flex flex-col items-center justify-center text-xs relative transition-all duration-150 border-t border-l border-r
                    ${isHighlight
                      ? `${fingerColor} border-white/20 text-white scale-105 z-10 shadow-[0_0_20px_rgba(59,130,246,0.4)] translate-y-[-2px]`
                      : 'bg-slate-100 dark:bg-slate-700 border-white/50 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-600'}
                  `}
                >
                  <span className={`absolute top-1 left-2 font-bold ${language === 'en' ? 'text-sm' : 'opacity-40 scale-75'}`}>
                    {keyCfg.shiftEn}
                  </span>
                  <span className={`absolute bottom-1 left-2 font-bold ${language === 'en' ? 'text-base' : 'opacity-40 scale-75'}`}>
                    {keyCfg.labelEn}
                  </span>

                  <span className={`absolute top-1 right-2 font-thai ${language === 'th' ? 'text-sm font-bold' : 'opacity-40 scale-75'}`}>
                    {keyCfg.shiftTh}
                  </span>
                  <span className={`absolute bottom-1 right-2 font-thai ${language === 'th' ? 'text-base font-bold' : 'opacity-40 scale-75'}`}>
                    {keyCfg.labelTh}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Hand Position Guide */}
      <div className="mt-8 flex justify-center gap-12 text-xs font-medium text-slate-500 dark:text-slate-400">
        <div className="flex gap-3 items-center bg-white/50 dark:bg-slate-900/50 px-4 py-2 rounded-full border border-white/20 dark:border-slate-700">
          <span className="uppercase tracking-wider text-[10px] opacity-70">Left Hand</span>
          <div className="flex gap-1">
            <span className="w-3 h-3 rounded-full bg-pink-400" title="Pinky"></span>
            <span className="w-3 h-3 rounded-full bg-orange-400" title="Ring"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-400" title="Middle"></span>
            <span className="w-3 h-3 rounded-full bg-green-400" title="Index"></span>
            <span className="w-3 h-3 rounded-full bg-blue-400" title="Thumb"></span>
          </div>
        </div>
        <div className="flex gap-3 items-center bg-white/50 dark:bg-slate-900/50 px-4 py-2 rounded-full border border-white/20 dark:border-slate-700">
          <div className="flex gap-1">
            <span className="w-3 h-3 rounded-full bg-blue-400" title="Thumb"></span>
            <span className="w-3 h-3 rounded-full bg-green-400" title="Index"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-400" title="Middle"></span>
            <span className="w-3 h-3 rounded-full bg-orange-400" title="Ring"></span>
            <span className="w-3 h-3 rounded-full bg-pink-400" title="Pinky"></span>
          </div>
          <span className="uppercase tracking-wider text-[10px] opacity-70">Right Hand</span>
        </div>
      </div>
    </div>
  );
};
