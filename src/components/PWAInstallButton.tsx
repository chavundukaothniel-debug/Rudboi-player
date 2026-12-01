import React, { useState } from 'react';
import { Download, ExternalLink, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Suppress automatically when already running in standalone PWA mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'banner' ? (
        <div className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                Install Rudboi Player on Your Phone
              </div>
              <div className="text-xs opacity-75">
                Runs full-screen offline from your home screen — no laptop needed.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleClick()}
            className="h-10 px-4 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>{isInstallable ? 'Install App' : 'How to Install'}</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          title="Install Rudboi Player App on your device"
          className="h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black text-xs font-bold inline-flex items-center gap-1.5 hover:scale-[1.02] transition-transform whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#181818] border border-slate-200 dark:border-white/10 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Rudboi Player icon"
                  className="w-12 h-12 rounded-xl shrink-0"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {isIOS ? 'Install on iPhone / iPad' : 'Install Rudboi Player'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Add directly to your phone home screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open this app directly in <strong>Safari</strong> on your iPhone or iPad.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1">
                    Tap the <Share className="w-4 h-4 inline text-violet-500" />{' '}
                    <strong>Share</strong> button in the Safari toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then{' '}
                    <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-slate-700 dark:text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open your app link in <strong>Chrome</strong> on Android (if you are viewing inside an embedded frame, open the standalone app tab first).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Tap the <strong>⋮</strong> menu in Chrome at the top right.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to launch Rudboi Player like a native app offline.
                  </span>
                </li>
              </ol>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              {window.self !== window.top && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-full border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Tab</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="h-10 px-5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-bold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-36 md:bottom-24 left-4 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline Mode — Phone library ready</span>
    </div>
  );
};
