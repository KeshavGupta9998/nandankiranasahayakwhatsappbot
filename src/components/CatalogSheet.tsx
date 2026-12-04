import { SKUS, formatINR, type Language } from '../data/ncplData';

interface CatalogSheetProps {
  isOpen: boolean;
  lang: Language;
  cart: Record<string, number>;
  onAdjustCart: (skuId: string, delta: number) => void;
  onClose: () => void;
  onConfirmOrder: () => void;
}

export function CatalogSheet({
  isOpen,
  lang,
  cart,
  onAdjustCart,
  onClose,
  onConfirmOrder,
}: CatalogSheetProps) {
  if (!isOpen) return null;

  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en);

  let total = 0;
  let count = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const sku = SKUS.find((s) => s.id === id);
    if (sku && qty > 0) {
      total += sku.price * qty;
      count += qty;
    }
  }
  const rebate = total * 0.015;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-light-scrim/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[390px] bg-light-surface-container-lowest rounded-t-lg shadow-lg flex flex-col max-h-[85vh] animate-bubble">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm bg-light-primary-container text-light-on-primary rounded-t-lg">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-primary">
              {t('GT-Exclusive Catalog', 'GT-एक्सक्लूसिव कैटलॉग')}
            </h2>
            <p className="font-body text-body-sm text-light-on-primary-container">
              {t(
                'Kirana-only packs · Barred from Quick Commerce',
                'केवल किराना स्टोर के लिए · क्विक कॉमर्स से बाहर'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close catalog"
            className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary hover:bg-light-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-headline-md">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-gutter-md">
          {SKUS.map((sku) => {
            const qty = cart[sku.id] || 0;
            return (
              <article
                key={sku.id}
                className="bg-light-surface-container-lowest rounded-md p-gutter-md border border-light-outline-variant flex flex-col gap-gutter-xs"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {t(sku.nameEn, sku.nameHi)}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {t(sku.packEn, sku.packHi)}
                    </p>
                  </div>
                  <span className="shrink-0 px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm whitespace-nowrap">
                    GT-Only
                  </span>
                </div>

                <div className="flex items-center justify-between pt-gutter-xs">
                  <div>
                    <span className="font-mono text-title-md text-light-on-surface tabular-nums">
                      {formatINR(sku.price)}
                    </span>
                    <span className="font-body text-body-sm text-light-primary font-semibold ml-gutter-xs">
                      {t(`Margin: ${sku.margin} + 1.5%`, `मार्जिन: ${sku.margin} + 1.5%`)}
                    </span>
                  </div>

                  <div className="flex items-center gap-gutter-xs">
                    {qty > 0 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onAdjustCart(sku.id, -1)}
                          aria-label={`Decrease quantity of ${sku.nameEn}`}
                          className="w-8 h-8 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-mono text-mono-sm tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustCart(sku.id, 1)}
                          aria-label={`Increase quantity of ${sku.nameEn}`}
                          className="w-8 h-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAdjustCart(sku.id, 1)}
                        className="px-gutter-md py-gutter-xs rounded-sm bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer"
                      >
                        + {t('Add', 'जोड़ें')}
                      </button>
                    )}
                  </div>
                </div>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  {t(sku.highlightEn, sku.highlightHi)}
                </p>
              </article>
            );
          })}
        </div>

        <div className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Invoice Subtotal
            </span>
            <span className="font-mono text-title-md text-light-on-surface tabular-nums">
              {formatINR(total)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-body text-body-sm text-light-secondary">
              +1.5% Velocity &amp; Freshness Rebate
            </span>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {formatINR(rebate)}
            </span>
          </div>
          <button
            type="button"
            disabled={count === 0}
            onClick={onConfirmOrder}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-100 hover:bg-light-primary-container disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <span>
              {count > 0
                ? t(
                    `Confirm Order (${count} items · ${formatINR(total)})`,
                    `ऑर्डर कन्फर्म करें (${count} आइटम · ${formatINR(total)})`
                  )
                : t('Select packs to order', 'ऑर्डर के लिए पैक चुनें')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
