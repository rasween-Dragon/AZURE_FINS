import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Delete } from 'lucide-react';
import { verifyAdminPasscode } from '../adminAuth';

interface AdminLockScreenProps {
  onUnlock: (verifiedPasscode: string) => void;
  onExit: () => void;
}

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function AdminLockScreen({ onUnlock, onExit }: AdminLockScreenProps) {
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shaking, setShaking] = useState(false);
  const [checking, setChecking] = useState(false);

  const triggerShake = useCallback((msg: string) => {
    setErrorMsg(msg);
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      setDigits('');
    }, 450);
  }, []);

  const submitPin = useCallback(
    async (completedPin: string) => {
      setChecking(true);
      setErrorMsg('');
      const ok = await verifyAdminPasscode(completedPin);
      setChecking(false);
      if (ok) {
        onUnlock(completedPin);
      } else {
        triggerShake('Incorrect passcode.');
      }
    },
    [onUnlock, triggerShake]
  );

  const handlePressDigit = useCallback(
    (d: string) => {
      if (shaking || checking || digits.length >= 4) return;
      setErrorMsg('');
      const next = digits + d;
      setDigits(next);
      if (next.length === 4) {
        window.setTimeout(() => {
          void submitPin(next);
        }, 120);
      }
    },
    [digits, shaking, checking, submitPin]
  );

  const handleBackspace = useCallback(() => {
    if (shaking || checking || digits.length === 0) return;
    setErrorMsg('');
    setDigits((prev) => prev.slice(0, -1));
  }, [digits, shaking, checking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handlePressDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePressDigit, handleBackspace, onExit]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black overflow-hidden select-none">
      {/* Background Skull Wallpaper */}
      <img
        src="/assets/aistudio/image_4290802d.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
      />

      {/* Dark Radial Scrim */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.54) 55%, rgba(0, 0, 0, 0.88) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top Back Button */}
      <button
        type="button"
        onClick={onExit}
        className="fixed top-5 left-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/55 hover:bg-black/80 border border-[#FFA500]/40 text-[#FFBE47] text-xs font-medium backdrop-blur-sm transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Store
      </button>

      {/* Foreground Golden-Amber Passcode Keypad */}
      <div className="relative z-10 flex flex-col items-center px-6 py-8">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-wide text-[#FFA500] drop-shadow-[0_0_16px_rgba(255,165,0,0.45)]">
          Enter Passcode
        </h1>

        {/* 4 Hollow / Filled Amber Indicator Circles */}
        <div
          className={`mt-5 flex items-center gap-4 ${shaking ? 'animate-lock-shake' : ''}`}
          aria-label={`${digits.length} of 4 digits entered`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <span
                key={idx}
                className={`w-4 h-4 rounded-full border-2 border-[#FFA500] transition-all duration-150 ${
                  filled
                    ? 'bg-[#FFA500] shadow-[0_0_12px_rgba(255,165,0,0.85)] scale-105'
                    : 'bg-black/35'
                }`}
              />
            );
          })}
        </div>

        {/* Status / Error Message */}
        <div className="h-6 mt-3 flex items-center justify-center">
          {checking ? (
            <p className="text-xs font-medium text-[#FFCF70]">Checking passcode...</p>
          ) : errorMsg ? (
            <p className="text-xs font-medium text-amber-300">{errorMsg}</p>
          ) : null}
        </div>

        {/* Circular Amber Numeric Keypad */}
        <div className="mt-4 flex flex-col items-center gap-4 sm:gap-5">
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex items-center gap-5 sm:gap-6">
              {row.map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={checking}
                  onClick={() => handlePressDigit(num)}
                  className="w-[74px] h-[74px] sm:w-20 sm:h-20 rounded-full border-2 border-[#FFA500] bg-black/55 hover:bg-[#FFA500]/20 active:bg-[#FFA500] active:text-black disabled:opacity-60 text-[#FFA500] font-display text-3xl sm:text-[34px] font-medium flex items-center justify-center backdrop-blur-[2px] shadow-[0_0_18px_-6px_rgba(255,165,0,0.5)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCF70]"
                >
                  {num}
                </button>
              ))}
            </div>
          ))}

          {/* Bottom Row: 0 Centered + Delete Action */}
          <div className="relative flex items-center justify-center w-full mt-0.5">
            <button
              type="button"
              disabled={checking}
              onClick={() => handlePressDigit('0')}
              className="w-[74px] h-[74px] sm:w-20 sm:h-20 rounded-full border-2 border-[#FFA500] bg-black/55 hover:bg-[#FFA500]/20 active:bg-[#FFA500] active:text-black disabled:opacity-60 text-[#FFA500] font-display text-3xl sm:text-[34px] font-medium flex items-center justify-center backdrop-blur-[2px] shadow-[0_0_18px_-6px_rgba(255,165,0,0.5)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCF70]"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Delete last digit"
              className="absolute right-1 sm:right-2 p-3 rounded-full text-[#FFBE47] hover:text-white hover:bg-[#FFA500]/15 transition-colors disabled:opacity-30"
              disabled={digits.length === 0 || checking}
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
