interface ChatHeaderProps {
  alertCount: number;
  onOpenAlerts: () => void;
  onReset: () => void;
}

export function ChatHeader({ alertCount, onOpenAlerts, onReset }: ChatHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-light-primary-container text-light-on-primary px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm shadow-sm">
      <div className="flex items-center gap-gutter-sm min-w-0">
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-full bg-light-surface-container-lowest text-light-primary flex items-center justify-center font-headline text-headline-md">
            N
          </div>
          <span
            role="status"
            aria-label="Online"
            className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-whatsapp-accent border-2 border-light-primary-container"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-gutter-xs">
            <h1 className="font-title text-title-md text-light-on-primary truncate">
              Nandan Kirana Sahayak
            </h1>
            <span
              className="material-symbols-outlined text-whatsapp-accent text-body-md shrink-0"
              style={{ fontVariationSettings: "'FILL' 1" }}
              title="Verified NCPL Business Account"
            >
              verified
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-primary-container truncate">
            NCPL GT-Exclusive · 24h Distributor Delivery
          </p>
        </div>
      </div>

      <div className="flex items-center gap-gutter-xs shrink-0">
        <button
          type="button"
          onClick={onOpenAlerts}
          aria-label="View Distributor Alerts"
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-primary hover:bg-light-primary transition-colors duration-100 cursor-pointer"
          title="Distributor Alert Log"
        >
          <span className="material-symbols-outlined text-headline-md">
            notifications_active
          </span>
          {alertCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-gutter-xs rounded-full bg-rebate-gold text-light-on-primary font-label text-label-sm inline-flex items-center justify-center tabular-nums">
              {alertCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Restart chat"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-primary hover:bg-light-primary transition-colors duration-100 cursor-pointer"
          title="Restart Demo"
        >
          <span className="material-symbols-outlined text-headline-md">refresh</span>
        </button>
      </div>
    </header>
  );
}
