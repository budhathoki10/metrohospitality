"use client";

import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import { site } from "@/content/site";
import { telHref, venueWhatsappHref } from "@/lib/contact";
import { Icon } from "@/components/ui/Icon";

interface CallSheetContextValue {
  openCallSheet: () => void;
}

const CallSheetContext = createContext<CallSheetContextValue | null>(null);

export function useCallSheet(): CallSheetContextValue {
  const ctx = useContext(CallSheetContext);
  if (!ctx) throw new Error("useCallSheet must be used inside <CallSheetProvider>");
  return ctx;
}

/**
 * The venue lists six numbers, so a single "Call" tap opens this chooser:
 * a bottom sheet on phones, a centred dialog on larger screens.
 */
export function CallSheetProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openCallSheet = useCallback(() => dialogRef.current?.showModal(), []);
  const close = useCallback(() => dialogRef.current?.close(), []);

  return (
    <CallSheetContext.Provider value={{ openCallSheet }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="call-sheet-title"
        className="mx-0 mb-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-[12px] bg-white p-0 text-ink shadow-[0_8px_40px_rgb(6_21_53/0.18)] sm:m-auto sm:max-w-md sm:rounded-[12px]"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-6 sm:pt-5">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line-strong sm:hidden" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="call-sheet-title" className="text-xl tracking-[-0.015em]">
                Call Metro Hospitality
              </h2>
              <p className="mt-1 text-[0.9375rem] text-ink-2">Choose a number to call the team.</p>
            </div>
            <button
              type="button"
              onClick={close}
              className="-mr-2 -mt-1 inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] text-ink-2 transition-colors hover:bg-canvas hover:text-ink"
              aria-label="Close"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <ul className="mt-5 divide-y divide-line border-y border-line">
            {site.phones.map((p) => (
              <li key={p.digits}>
                <a
                  href={telHref(p.digits)}
                  className="group -mx-2 flex min-h-14 items-center justify-between gap-4 rounded-[4px] px-2 py-2.5 transition-colors duration-150 hover:bg-canvas"
                >
                  <span>
                    <span className="block text-[0.8125rem] text-ink-3">{p.label}</span>
                    <span className="block text-[1.0625rem] font-medium tabular-nums text-ink">{p.display}</span>
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-[4px] bg-navy-900 text-white transition-colors group-hover:bg-navy-800">
                    <Icon name="phone" size={16} />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <a
            href={venueWhatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex h-11 items-center justify-center gap-2 rounded-[4px] border border-line-strong font-medium text-ink transition-colors duration-150 hover:border-ink-3"
          >
            <Icon name="chat" size={18} />
            Message on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </dialog>
    </CallSheetContext.Provider>
  );
}
