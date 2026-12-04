interface ContextStripProps {
  shopName: string;
  distributorName: string;
}

export function ContextStrip({ shopName, distributorName }: ContextStripProps) {
  return (
    <div className="sticky top-[56px] z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
      <div className="flex items-center gap-gutter-xs min-w-0">
        <span className="material-symbols-outlined text-light-primary text-body-md shrink-0">
          storefront
        </span>
        <span className="font-body text-body-sm text-light-on-surface truncate">
          {shopName} → {distributorName}
        </span>
      </div>
      <span className="shrink-0 inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums whitespace-nowrap">
        +1.5% Rebate
      </span>
    </div>
  );
}
