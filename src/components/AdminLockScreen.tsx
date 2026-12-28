import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Delete, ShieldCheck } from 'lucide-react';

export const ADMIN_PIN_STORAGE_KEY = 'azure_fins_admin_pin_hash';

async function hashPasscode(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`azure_fins_salt_v1:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface AdminLockScreenProps {
  onUnlock: () => void;
  onExit: () => void;
  onForgotBypassWithGoogle: () => void;
  forceSetupMode?: boolean;
}

type LockMode = 'enter' | 'create' | 'confirm';

const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export function AdminLockScreen({
  onUnlock,
  onExit,
  onForgotBypassWithGoogle,
  forceSetupMode = false,
}: AdminLockScreenProps) {
  const [storedHash, setStoredHash] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [mode, setMode] = useState<LockMode>(() => {
    if (forceSetupMode) return 'create';
    try {
      return window.localStorage.getItem(ADMIN_PIN_STORAGE_KEY) ? 'enter' : 'create';
    } catch {
      return 'create';
    }
  });

  const [digits, setDigits] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shaking, setShaking] = useState(false);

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
      if (mode === 'create') {
        setFirstPin(completedPin);
        setDigits('');
        setErrorMsg('');
        setMode('confirm');
        return;
      }

      if (mode === 'confirm') {
        if (completedPin !== firstPin) {
          setFirstPin('');
          setMode('create');
          triggerShake('Passcodes did not match. Try again.');
          return;
        }
        const newHash = await hashPasscode(completedPin);
        try {
          window.localStorage.setItem(ADMIN_PIN_STORAGE_KEY, newHash);
        } catch {
          // Ignore storage error
        }
        setStoredHash(newHash);
        setDigits('');
        setErrorMsg('');
        onUnlock();
        return;
      }

      // mode === 'enter'
      if (!storedHash) {
        setMode('create');
        setDigits('');
        return;
      }
      const enteredHash = await hashPasscode(completedPin);
      if (enteredHash === storedHash) {
        setErrorMsg('');
        onUnlock();
      } else {
        triggerShake('Incorrect passcode.');
      }
    },
    [mode, firstPin, storedHash, onUnlock, triggerShake]
  );

  const handlePressDigit = useCallback(
    (d: string) => {
      if (shaking || digits.length >= 4) return;
      setErrorMsg('');
      const next = digits + d;
      setDigits(next);
      if (next.length === 4) {
        window.setTimeout(() => {
          void submitPin(next);
        }, 120);
      }
    },
    [digits, shaking, submitPin]
  );

  const handleBackspace = useCallback(() => {
    if (shaking || digits.length === 0) return;
    setErrorMsg('');
    setDigits((prev) => prev.slice(0, -1));
  }, [digits, shaking]);

  // Support physical keyboard input on desktop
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

  const titleText =
    mode === 'enter'
      ? 'Enter Passcode'
      : mode === 'create'
      ? 'Set 4-Digit Passcode'
      : 'Confirm Passcode';

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black overflow-hidden select-none">
      {/* Background Skull Wallpaper */}
      <img
        src="/assets/aistudio/image_4290802d.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
      />

      {/* Dark Radial Scrim so the golden keypad reads with crisp contrast */}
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
          {titleText}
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
          {errorMsg ? (
            <p className="text-xs font-medium text-amber-300">{errorMsg}</p>
          ) : mode === 'create' ? (
            <p className="text-xs text-[#FFCF70]/85">
              Choose a PIN to lock your /admin panel on this browser
            </p>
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
                  onClick={() => handlePressDigit(num)}
                  className="w-[74px] h-[74px] sm:w-20 sm:h-20 rounded-full border-2 border-[#FFA500] bg-black/55 hover:bg-[#FFA500]/20 active:bg-[#FFA500] active:text-black text-[#FFA500] font-display text-3xl sm:text-[34px] font-medium flex items-center justify-center backdrop-blur-[2px] shadow-[0_0_18px_-6px_rgba(255,165,0,0.5)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCF70]"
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
              onClick={() => handlePressDigit('0')}
              className="w-[74px] h-[74px] sm:w-20 sm:h-20 rounded-full border-2 border-[#FFA500] bg-black/55 hover:bg-[#FFA500]/20 active:bg-[#FFA500] active:text-black text-[#FFA500] font-display text-3xl sm:text-[34px] font-medium flex items-center justify-center backdrop-blur-[2px] shadow-[0_0_18px_-6px_rgba(255,165,0,0.5)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCF70]"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Delete last digit"
              className="absolute right-1 sm:right-2 p-3 rounded-full text-[#FFBE47] hover:text-white hover:bg-[#FFA500]/15 transition-colors disabled:opacity-30"
              disabled={digits.length === 0}
            >
              <Delete className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Recovery / Verified Google Auth Path */}
        <button
          type="button"
          onClick={onForgotBypassWithGoogle}
          className="mt-8 inline-flex items-center gap-1.5 text-xs text-[#FFCF70]/80 hover:text-[#FFA500] underline underline-offset-4 transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {mode === 'enter'
            ? 'Forgot passcode? Verify with Google'
            : 'Skip to Google Sign-In'}
        </button>
      </div>
    </div>
  );
}
