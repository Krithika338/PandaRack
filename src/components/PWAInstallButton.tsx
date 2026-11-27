import React, { useState } from 'react';
import { Check, Copy, Download, Laptop, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  iconOnly?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ iconOnly = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      // Clipboard fallback not needed
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handlePrimaryClick}
        aria-label={isInstallable ? 'Install widget' : isIOS ? 'Add to home screen' : 'Add to desktop'}
        title={isInstallable ? 'Install widget' : 'Add to desktop or phone'}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
          iconOnly ? 'min-h-[40px] min-w-[40px] p-2' : 'min-h-[44px] md:min-h-[40px] px-3.5 py-2'
        } ${
          isInstallable
            ? 'bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950'
            : 'text-slate-600 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800'
        }`}
      >
        <Download className={`w-4 h-4 shrink-0 ${isInstallable ? '' : 'text-sky-600 dark:text-sky-400'}`} />
        {!iconOnly && (
          <span className={isInstallable ? '' : 'text-slate-800 dark:text-slate-100'}>
            {isInstallable ? 'Install Widget' : isIOS ? 'Add to Home' : 'Add to Desktop'}
          </span>
        )}
      </button>

      {showGuide && (
        <div
          className="electron-no-drag fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm sm:p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Add PandaRack to Desktop or Phone"
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-teal-100 dark:border-slate-800 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                Add PandaRack to Desktop or Phone
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="rounded-2xl bg-teal-50/70 dark:bg-slate-800/70 border border-teal-100 dark:border-slate-700 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <Laptop className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>Laptop Desktop (Chrome / Edge)</span>
                </div>
                <ol className="space-y-1.5 text-xs leading-relaxed pl-1">
                  <li>1. Open this app in its own browser tab (not inside the editor preview frame).</li>
                  <li>2. Click the <strong>Install icon</strong> in the right side of the address bar, or open <strong>⋮ Menu → Cast, save, and share → Install PandaRack</strong>.</li>
                  <li>3. Pin it to your Dock/Taskbar and click <strong>Compact</strong> in PandaRack to keep it as a cozy corner widget.</li>
                </ol>
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                  On macOS Safari: click <strong>File → Add to Dock</strong>.
                </p>
              </div>

              <div className="rounded-2xl bg-sky-50/70 dark:bg-slate-800/70 border border-sky-100 dark:border-slate-700 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Mobile Front Screen (iOS & Android)</span>
                </div>
                <p className="text-xs leading-relaxed">
                  {isIOS ? (
                    <>
                      Tap <strong className="inline-flex items-center gap-1 text-slate-900 dark:text-white"><Share className="w-3.5 h-3.5" /> Share</strong> in Safari, then tap <strong>Add to Home Screen</strong>.
                    </>
                  ) : (
                    <>
                      In Android Chrome, tap <strong>⋮ Menu → Add to Home screen / Install app</strong>. On iPhone Safari, tap <strong>Share → Add to Home Screen</strong>.
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-teal-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedUrl ? 'App Link Copied!' : 'Copy App Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
