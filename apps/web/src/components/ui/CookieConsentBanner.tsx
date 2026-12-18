import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, ShieldCheck } from 'lucide-react';
import type { ScreenView } from '../../types';
import { getCookieConsent, saveCookieConsent } from '../../utils/analytics';
import { NeoButton } from '../NeoButton';

interface CookieConsentBannerProps {
  onNavigate: (screen: ScreenView) => void;
  forceOpen?: boolean;
  onDismissForce?: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onNavigate,
  forceOpen = false,
  onDismissForce,
}) => {
  const [hasDecision, setHasDecision] = useState<boolean>(() => getCookieConsent() !== null);
  const visible = forceOpen || !hasDecision;

  const handleChoose = (analyticsEnabled: boolean) => {
    saveCookieConsent(analyticsEnabled);
    setHasDecision(true);
    onDismissForce?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="dialog"
          aria-label="Cookie Consent"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl bg-[#0E1019]/95 backdrop-blur-xl border border-slate-700/80 shadow-[0_12px_40px_rgba(0,0,0,0.7)] p-4 text-left"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
              <Cookie className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <h2 className="text-xs font-bold text-white">Cookie &amp; Privacy Preferences</h2>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Essential storage powers your isolated employee session and theme. Analytics runs only with your consent. Read our{' '}
                <a
                  href="/privacy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('privacy');
                  }}
                  className="text-amber-300 underline font-semibold"
                >
                  Privacy Policy
                </a>
                .
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <NeoButton
                  variant="primary"
                  type="button"
                  onClick={() => handleChoose(true)}
                  className="px-3.5 py-1.5 text-[11px]"
                >
                  Accept All
                </NeoButton>
                <NeoButton
                  variant="secondary"
                  type="button"
                  onClick={() => handleChoose(false)}
                  className="px-3.5 py-1.5 text-[11px]"
                >
                  Essential Only
                </NeoButton>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
