import { formatINR, type DistributorAlert } from '../data/ncplData';

interface DistributorAlertModalProps {
  isOpen: boolean;
  alerts: DistributorAlert[];
  onClose: () => void;
}

export function DistributorAlertModal({
  isOpen,
  alerts,
  onClose,
}: DistributorAlertModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-light-scrim/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[390px] bg-light-surface-container-lowest rounded-t-lg shadow-lg flex flex-col max-h-[80vh] animate-bubble">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm bg-light-tertiary-container text-light-on-tertiary-container rounded-t-lg">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-headline-md">
              local_shipping
            </span>
            <div>
              <h2 className="font-headline text-headline-md">
                Distributor Dispatch Alerts
              </h2>
              <p className="font-body text-body-sm">
                Instant WhatsApp alerts routed to local stockist
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-tertiary cursor-pointer"
          >
            <span className="material-symbols-outlined text-headline-md">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-gutter-md">
          {alerts.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-xl">
              No orders confirmed yet. Place an order to trigger an instant distributor
              dispatch alert.
            </p>
          ) : (
            alerts.map((alert) => (
              <article
                key={alert.orderId}
                className="bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant space-y-gutter-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm text-light-primary font-semibold">
                    #{alert.orderId}
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    {alert.time}
                  </span>
                </div>
                <div className="font-title text-title-md text-light-on-surface">
                  To: {alert.distributor}
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  Shop: {alert.shopName} · Pin {alert.pinCode}
                </div>
                <div className="font-body text-body-sm text-light-on-surface">
                  Items: {alert.items.join(', ')}
                </div>
                <div className="pt-gutter-xs border-t border-light-outline-variant flex items-center justify-between font-label text-label-sm">
                  <span>
                    Invoice:{' '}
                    <strong className="font-mono tabular-nums">
                      {formatINR(alert.total)}
                    </strong>
                  </span>
                  <span className="text-light-primary">24h Dispatch SLA</span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
