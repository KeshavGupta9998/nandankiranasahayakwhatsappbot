import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CatalogSheet } from './components/CatalogSheet';
import { ChatComposer } from './components/ChatComposer';
import { ChatHeader } from './components/ChatHeader';
import { ChatStream } from './components/ChatStream';
import { ContextStrip } from './components/ContextStrip';
import { DistributorAlertModal } from './components/DistributorAlertModal';
import {
  DISTRIBUTOR_MAP,
  INITIAL_ORDERS,
  SKUS,
  formatINR,
  nowTime,
  type ChatButton,
  type ChatMessage,
  type ConversationStep,
  type Distributor,
  type DistributorAlert,
  type Language,
  type OrderItem,
  type OrderRecord,
  type QuickChip,
} from './data/ncplData';

interface AppState {
  lang: Language;
  step: ConversationStep;
  shopName: string;
  pinCode: string;
  distributor: Distributor | null;
  cart: Record<string, number>;
  lastOrder: OrderItem[];
  usedQrCodes: Set<string>;
  accruedRebate: number;
  cashbackTotal: number;
  orders: OrderRecord[];
  alerts: DistributorAlert[];
}

function createInitialState(): AppState {
  return {
    lang: 'en',
    step: 'lang_select',
    shopName: '',
    pinCode: '',
    distributor: null,
    cart: {},
    lastOrder: [
      { skuId: 'chivda45', qty: 2 },
      { skuId: 'namkeen20', qty: 1 },
    ],
    usedQrCodes: new Set(['NCPL0001']),
    accruedRebate: 142.5,
    cashbackTotal: 0,
    orders: [...INITIAL_ORDERS],
    alerts: [],
  };
}

export default function App() {
  const [appState, setAppState] = useState<AppState>(createInitialState);
  const stateRef = useRef<AppState>(appState);
  stateRef.current = appState;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickChips, setQuickChips] = useState<QuickChip[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);

  const msgCounterRef = useRef(0);
  const typingTimerRef = useRef<number | null>(null);

  const nextMsgId = () => {
    msgCounterRef.current += 1;
    return `msg-${msgCounterRef.current}`;
  };

  const tFor = (lang: Language, en: string, hi: string) =>
    lang === 'hi' ? hi : en;

  const addUserBubble = useCallback((text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: nextMsgId(),
        sender: 'user',
        time: nowTime(),
        text,
      },
    ]);
  }, []);

  const showBotReply = useCallback(
    (content: ReactNode, buttons: ChatButton[] = [], chips: QuickChip[] = []) => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
      setIsTyping(true);
      typingTimerRef.current = window.setTimeout(() => {
        typingTimerRef.current = null;
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId(),
            sender: 'bot',
            time: nowTime(),
            content,
            buttons,
          },
        ]);
        setQuickChips(chips);
      }, 320);
    },
    []
  );

  const actionsRef = useRef<{
    selectLanguage: (lang: Language) => void;
    submitOnboarding: (shopName: string, pinCode: string) => void;
    openCatalogSheet: () => void;
    handleRepeatOrder: () => void;
    confirmRepeatOrder: () => void;
    startQrCashback: () => void;
    verifyQrCode: (code: string) => void;
    handleTrackOrder: () => void;
    contactDistributor: () => void;
    showMainMenuAgain: () => void;
    resetConversation: () => void;
  }>({
    selectLanguage: () => {},
    submitOnboarding: () => {},
    openCatalogSheet: () => {},
    handleRepeatOrder: () => {},
    confirmRepeatOrder: () => {},
    startQrCashback: () => {},
    verifyQrCode: () => {},
    handleTrackOrder: () => {},
    contactDistributor: () => {},
    showMainMenuAgain: () => {},
    resetConversation: () => {},
  });

  const getMainMenuButtons = useCallback((lang: Language): ChatButton[] => {
    return [
      {
        label: tFor(
          lang,
          '1. Order GT Packs (5 Exclusive SKUs)',
          '1. GT पैक ऑर्डर करें (5 एक्सक्लूसिव पैक)'
        ),
        icon: 'inventory_2',
        onClick: () => actionsRef.current.openCatalogSheet(),
      },
      {
        label: tFor(
          lang,
          '2. Repeat Last Order (1-Tap)',
          '2. पिछला ऑर्डर दोहराएं (1-टैप)'
        ),
        icon: 'replay',
        onClick: () => actionsRef.current.handleRepeatOrder(),
      },
      {
        label: tFor(
          lang,
          '3. Kirana QR Cashback (₹5–₹7 UPI)',
          '3. किराना QR कैशबैक (₹5–₹7 UPI)'
        ),
        icon: 'qr_code_scanner',
        onClick: () => actionsRef.current.startQrCashback(),
      },
      {
        label: tFor(
          lang,
          '4. Track Order & Rebates',
          '4. ऑर्डर और रिबेट ट्रैक करें'
        ),
        icon: 'local_shipping',
        onClick: () => actionsRef.current.handleTrackOrder(),
      },
    ];
  }, []);

  const getMainMenuChips = useCallback((lang: Language): QuickChip[] => {
    return [
      {
        label: tFor(lang, 'Order GT Packs', 'GT पैक ऑर्डर'),
        onClick: () => actionsRef.current.openCatalogSheet(),
      },
      {
        label: tFor(lang, 'Repeat Order', 'पिछला ऑर्डर'),
        onClick: () => actionsRef.current.handleRepeatOrder(),
      },
      {
        label: tFor(lang, 'QR Cashback', 'QR कैशबैक'),
        onClick: () => actionsRef.current.startQrCashback(),
      },
      {
        label: tFor(lang, 'Track & Rebates', 'ऑर्डर ट्रैक'),
        onClick: () => actionsRef.current.handleTrackOrder(),
      },
    ];
  }, []);

  const initConversation = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setIsTyping(false);

    const welcomeBotContent = (
      <>
        <p>
          <strong>Namaste! 🙏 Welcome to Nandan Kirana Sahayak</strong> (Nandan
          Consumer Products Limited).
        </p>
        <p>
          Order <strong>Kirana-Exclusive (GT) packs</strong> directly on WhatsApp—fulfilled
          within <strong>24 hours by your authorized local NCPL distributor</strong>,
          with an automatic <strong>+1.5% Velocity Rebate</strong>.
        </p>
        <p>Please choose your preferred language / कृपया अपनी भाषा चुनें:</p>
      </>
    );

    const time = nowTime();
    setMessages([
      {
        id: nextMsgId(),
        sender: 'user',
        time,
        text: 'Hi',
      },
      {
        id: nextMsgId(),
        sender: 'bot',
        time,
        content: welcomeBotContent,
        buttons: [
          {
            label: 'English',
            icon: 'translate',
            onClick: () => actionsRef.current.selectLanguage('en'),
          },
          {
            label: 'हिन्दी (Hindi)',
            icon: 'translate',
            onClick: () => actionsRef.current.selectLanguage('hi'),
          },
        ],
      },
    ]);

    setQuickChips([
      {
        label: 'English',
        onClick: () => actionsRef.current.selectLanguage('en'),
      },
      {
        label: 'हिन्दी (Hindi)',
        onClick: () => actionsRef.current.selectLanguage('hi'),
      },
    ]);
  }, []);

  const resetConversation = useCallback(() => {
    setAppState((prev) => ({
      ...prev,
      lang: 'en',
      step: 'lang_select',
      shopName: '',
      pinCode: '',
      distributor: null,
      cart: {},
    }));
    setIsCatalogOpen(false);
    initConversation();
  }, [initConversation]);

  const selectLanguage = useCallback(
    (lang: Language) => {
      stateRef.current = { ...stateRef.current, lang, step: 'onboarding_shop' };
      setAppState((prev) => ({ ...prev, lang, step: 'onboarding_shop' }));
      addUserBubble(lang === 'hi' ? 'हिन्दी (Hindi)' : 'English');

      const body =
        lang === 'hi' ? (
          <>
            <p>बढ़िया! आइए आपकी दुकान को आपके नज़दीकी NCPL डिस्ट्रीब्यूटर से जोड़ते हैं।</p>
            <p>
              कृपया अपनी <strong>दुकान का नाम</strong> और{' '}
              <strong>6-अंकों का पिन कोड</strong> लिखें (जैसे{' '}
              <em>लक्ष्मी किराना, 411001</em>), या नीचे दिए उदाहरण चुनें:
            </p>
          </>
        ) : (
          <>
            <p>Great! Let&apos;s link your store to your local NCPL distributor.</p>
            <p>
              Please enter your <strong>Shop Name</strong> and{' '}
              <strong>6-digit Pin Code</strong> (e.g. <em>Laxmi Kirana, 411001</em>),
              or tap a sample store below to test:
            </p>
          </>
        );

      showBotReply(body, [], [
        {
          label: tFor(
            lang,
            'Laxmi Kirana, 411001 (Pune)',
            'लक्ष्मी किराना, 411001 (पुणे)'
          ),
          onClick: () => actionsRef.current.submitOnboarding('Laxmi Kirana', '411001'),
        },
        {
          label: tFor(
            lang,
            'Balaji Mart, 302001 (Jaipur)',
            'बालाजी मार्ट, 302001 (जयपुर)'
          ),
          onClick: () => actionsRef.current.submitOnboarding('Balaji Mart', '302001'),
        },
        {
          label: tFor(
            lang,
            'Om General Store, 452001',
            'ओम जनरल स्टोर, 452001'
          ),
          onClick: () =>
            actionsRef.current.submitOnboarding('Om General Store', '452001'),
        },
      ]);
    },
    [addUserBubble, showBotReply]
  );

  const submitOnboarding = useCallback(
    (shopName: string, pinCode: string) => {
      const lang = stateRef.current.lang;
      const distributor: Distributor = DISTRIBUTOR_MAP[pinCode] || {
        name: 'Nearest Regional Sub-Stockist',
        phone: '+91 98100 00000',
        eta: 'Within 24 hrs',
      };

      stateRef.current = {
        ...stateRef.current,
        shopName,
        pinCode,
        distributor,
        step: 'main_menu',
      };
      setAppState((prev) => ({
        ...prev,
        shopName,
        pinCode,
        distributor,
        step: 'main_menu',
      }));

      addUserBubble(`${shopName}, ${pinCode}`);

      const body =
        lang === 'hi' ? (
          <>
            <p>
              ✅ <strong>दुकान सत्यापित हो गई!</strong>
            </p>
            <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
              <div>
                <strong>दुकान:</strong> {shopName} (
                <span className="font-mono">{pinCode}</span>)
              </div>
              <div>
                <strong>डिस्ट्रीब्यूटर:</strong> {distributor.name}
              </div>
              <div>
                <strong>डिलीवरी:</strong> 24 घंटे के भीतर
              </div>
              <div className="text-light-primary font-semibold">
                ✨ सक्रिय लाभ: +1.5% मासिक वेलोसिटी और फ्रेशनेस रिबेट
              </div>
            </div>
            <p>आज हम आपकी क्या मदद कर सकते हैं?</p>
          </>
        ) : (
          <>
            <p>
              ✅ <strong>Store Verified!</strong>
            </p>
            <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
              <div>
                <strong>Shop:</strong> {shopName} (
                <span className="font-mono">{pinCode}</span>)
              </div>
              <div>
                <strong>Mapped Distributor:</strong> {distributor.name}
              </div>
              <div>
                <strong>Delivery SLA:</strong> {distributor.eta}
              </div>
              <div className="text-light-primary font-semibold">
                ✨ Active Benefit: +1.5% Monthly Velocity &amp; Freshness Rebate
              </div>
            </div>
            <p>How can I help your store today?</p>
          </>
        );

      showBotReply(body, getMainMenuButtons(lang), getMainMenuChips(lang));
    },
    [addUserBubble, getMainMenuButtons, getMainMenuChips, showBotReply]
  );

  const showMainMenuAgain = useCallback(() => {
    const lang = stateRef.current.lang;
    showBotReply(
      lang === 'hi' ? (
        <>
          <strong>मुख्य मेनू</strong> — नीचे से एक विकल्प चुनें:
        </>
      ) : (
        <>
          <strong>Main Menu</strong> — Tap an option below:
        </>
      ),
      getMainMenuButtons(lang),
      getMainMenuChips(lang)
    );
  }, [getMainMenuButtons, getMainMenuChips, showBotReply]);

  const openCatalogSheet = useCallback(() => {
    const { step } = stateRef.current;
    if (step !== 'main_menu' && step !== 'qr_cashback') {
      submitOnboarding('Laxmi Kirana', '411001');
    }
    setIsCatalogOpen(true);
  }, [submitOnboarding]);

  const placeOrder = useCallback(
    (items: OrderItem[], isRepeat: boolean) => {
      const current = stateRef.current;
      const lang = current.lang;
      const distributor = current.distributor || {
        name: 'Shree Ganesh Agencies, Pune',
        phone: '+91 98220 41101',
        eta: 'Within 18 hrs',
      };
      const shopName = current.shopName || 'Laxmi Kirana';
      const pinCode = current.pinCode || '411001';

      let total = 0;
      const summaryLines = items.map((item) => {
        const sku = SKUS.find((s) => s.id === item.skuId);
        if (!sku) return '';
        total += sku.price * item.qty;
        return `${item.qty}× ${sku.nameEn}`;
      }).filter(Boolean);

      const rebate = total * 0.015;
      const orderId = 'NCPL-' + Math.floor(1000 + Math.random() * 9000);

      const newOrder: OrderRecord = {
        id: orderId,
        items,
        total,
        rebate,
        statusEn: `Confirmed · Assigned to ${distributor.name}`,
        statusHi: `कन्फर्म · ${distributor.name} को भेजा गया`,
      };

      const alertObj: DistributorAlert = {
        orderId,
        shopName,
        pinCode,
        distributor: distributor.name,
        items: summaryLines,
        total,
        rebate,
        time: nowTime(),
      };

      stateRef.current = {
        ...current,
        lastOrder: items,
        accruedRebate: current.accruedRebate + rebate,
        orders: [newOrder, ...current.orders],
        alerts: [alertObj, ...current.alerts],
      };

      setAppState((prev) => ({
        ...prev,
        lastOrder: items,
        accruedRebate: prev.accruedRebate + rebate,
        orders: [newOrder, ...prev.orders],
        alerts: [alertObj, ...prev.alerts],
      }));

      addUserBubble(
        isRepeat
          ? tFor(lang, 'Confirm Repeat Order', 'रिपीट ऑर्डर कन्फर्म करें')
          : tFor(
              lang,
              `Confirm Order (${formatINR(total)})`,
              `ऑर्डर कन्फर्म (${formatINR(total)})`
            )
      );

      const body =
        lang === 'hi' ? (
          <>
            <p>
              🎉 <strong>ऑर्डर कन्फर्म हो गया! (#{orderId})</strong>
            </p>
            <p>
              आपका <strong>{formatINR(total)}</strong> का ऑर्डर{' '}
              <strong>{distributor.name}</strong> को{' '}
              <strong>24 घंटे की डिलीवरी</strong> के लिए भेज दिया गया है।
            </p>
            <p className="text-light-primary font-semibold">
              +{formatINR(rebate)} आपके मासिक वेलोसिटी रिबेट में जोड़ा गया!
            </p>
            <div className="mt-gutter-sm p-gutter-sm rounded-sm bg-light-tertiary-container text-light-on-tertiary-container text-body-sm space-y-gutter-xs">
              <div className="font-semibold flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-body-md">
                  notifications_active
                </span>
                डिस्ट्रीब्यूटर को तुरंत अलर्ट भेजा गया
              </div>
              <div>
                <strong>डिस्ट्रीब्यूटर:</strong> {distributor.name}
              </div>
              <div>
                <strong>दुकान:</strong> {shopName} ({pinCode})
              </div>
              <div>
                <strong>आइटम:</strong> {summaryLines.join(', ')}
              </div>
              <div>
                <strong>बिल राशि:</strong> {formatINR(total)} · 24 घंटे में डिस्पैच
              </div>
            </div>
          </>
        ) : (
          <>
            <p>
              🎉 <strong>Order Confirmed! (#{orderId})</strong>
            </p>
            <p>
              Your order of <strong>{formatINR(total)}</strong> has been routed to{' '}
              <strong>{distributor.name}</strong> for{' '}
              <strong>24-hour delivery</strong>.
            </p>
            <p className="text-light-primary font-semibold">
              +{formatINR(rebate)} added to your Monthly Velocity Rebate!
            </p>
            <div className="mt-gutter-sm p-gutter-sm rounded-sm bg-light-tertiary-container text-light-on-tertiary-container text-body-sm space-y-gutter-xs">
              <div className="font-semibold flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-body-md">
                  notifications_active
                </span>
                Instant Distributor Alert Sent
              </div>
              <div>
                <strong>To:</strong> {distributor.name}
              </div>
              <div>
                <strong>Shop:</strong> {shopName} ({pinCode})
              </div>
              <div>
                <strong>Items:</strong> {summaryLines.join(', ')}
              </div>
              <div>
                <strong>Invoice:</strong> {formatINR(total)} · Dispatch within 24h
              </div>
            </div>
          </>
        );

      showBotReply(
        body,
        [
          {
            label: tFor(lang, 'Back to Main Menu', 'मुख्य मेनू पर जाएं'),
            icon: 'menu',
            onClick: () => actionsRef.current.showMainMenuAgain(),
          },
        ],
        getMainMenuChips(lang)
      );
    },
    [addUserBubble, getMainMenuChips, showBotReply]
  );

  const handleRepeatOrder = useCallback(() => {
    const current = stateRef.current;
    const lang = current.lang;
    const distributorName = current.distributor?.name || 'Shree Ganesh Agencies, Pune';

    addUserBubble(tFor(lang, 'Repeat Last Order', 'पिछला ऑर्डर दोहराएं'));

    let total = 0;
    const lines = current.lastOrder.map((item) => {
      const sku = SKUS.find((s) => s.id === item.skuId);
      if (!sku) return '';
      total += sku.price * item.qty;
      return `• ${item.qty}× ${tFor(lang, sku.nameEn, sku.nameHi)} (${formatINR(
        sku.price * item.qty
      )})`;
    });
    const rebate = total * 0.015;

    const body =
      lang === 'hi' ? (
        <>
          <p>
            <strong>आपका पिछला ऑर्डर:</strong>
          </p>
          <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
            <div>
              {lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant font-semibold">
              कुल: {formatINR(total)} (+{formatINR(rebate)} वेलोसिटी रिबेट)
            </div>
          </div>
          <p>
            क्या इसे तुरंत <strong>{distributorName}</strong> को भेजें?
          </p>
        </>
      ) : (
        <>
          <p>
            <strong>Your Previous Basket:</strong>
          </p>
          <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
            <div>
              {lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant font-semibold">
              Total: {formatINR(total)} (+{formatINR(rebate)} Velocity Rebate)
            </div>
          </div>
          <p>
            Confirm to route immediately to <strong>{distributorName}</strong>?
          </p>
        </>
      );

    showBotReply(
      body,
      [
        {
          label: tFor(lang, 'Confirm Repeat Order', 'रिपीट ऑर्डर कन्फर्म करें'),
          icon: 'check_circle',
          onClick: () => actionsRef.current.confirmRepeatOrder(),
        },
        {
          label: tFor(lang, 'Modify in Catalog', 'कैटलॉग में बदलें'),
          icon: 'edit',
          onClick: () => actionsRef.current.openCatalogSheet(),
        },
      ],
      getMainMenuChips(lang)
    );
  }, [addUserBubble, getMainMenuChips, showBotReply]);

  const confirmRepeatOrder = useCallback(() => {
    placeOrder(stateRef.current.lastOrder, true);
  }, [placeOrder]);

  const startQrCashback = useCallback(() => {
    const lang = stateRef.current.lang;
    stateRef.current = { ...stateRef.current, step: 'qr_cashback' };
    setAppState((prev) => ({ ...prev, step: 'qr_cashback' }));
    addUserBubble(tFor(lang, 'Kirana QR Cashback', 'किराना QR कैशबैक'));

    const body =
      lang === 'hi' ? (
        <>
          <p>
            💸 <strong>किराना QR कैशबैक (₹5–₹7 तुरंत UPI)</strong>
          </p>
          <p>
            GT-एक्सक्लूसिव <strong>₹45 मसाला चिवड़ा</strong> पैक के अंदर छपा{' '}
            <strong>8-अंकों का कोड</strong> दर्ज करें (उदा.{' '}
            <span className="font-mono">NCPL4582</span>):
          </p>
        </>
      ) : (
        <>
          <p>
            💸 <strong>Kirana QR Cashback (₹5–₹7 Instant UPI)</strong>
          </p>
          <p>
            Enter the <strong>8-digit code</strong> printed inside any GT-exclusive{' '}
            <strong>₹45 Masala Chivda</strong> pack (e.g.{' '}
            <span className="font-mono">NCPL4582</span>):
          </p>
        </>
      );

    showBotReply(body, [], [
      {
        label: 'NCPL4582 (Valid)',
        onClick: () => actionsRef.current.verifyQrCode('NCPL4582'),
      },
      {
        label: 'NCPL7719 (Valid)',
        onClick: () => actionsRef.current.verifyQrCode('NCPL7719'),
      },
      {
        label: 'NCPL0001 (Already Used)',
        onClick: () => actionsRef.current.verifyQrCode('NCPL0001'),
      },
    ]);
  }, [addUserBubble, showBotReply]);

  const verifyQrCode = useCallback(
    (code: string) => {
      const current = stateRef.current;
      const lang = current.lang;
      const clean = code.trim().toUpperCase();
      addUserBubble(clean);

      if (!/^[A-Z0-9]{8}$/.test(clean)) {
        stateRef.current = { ...current, step: 'qr_cashback' };
        setAppState((prev) => ({ ...prev, step: 'qr_cashback' }));
        showBotReply(
          lang === 'hi' ? (
            <p>
              ⚠️ कृपया सही <strong>8-अंकों का कोड</strong> दर्ज करें (जैसे{' '}
              <span className="font-mono">NCPL4582</span>)।
            </p>
          ) : (
            <p>
              ⚠️ Please enter a valid <strong>8-character code</strong> (letters &amp;
              numbers, like <span className="font-mono">NCPL4582</span>).
            </p>
          ),
          [],
          [
            {
              label: 'NCPL4582 (Valid)',
              onClick: () => actionsRef.current.verifyQrCode('NCPL4582'),
            },
          ]
        );
        return;
      }

      if (current.usedQrCodes.has(clean)) {
        stateRef.current = { ...current, step: 'main_menu' };
        setAppState((prev) => ({ ...prev, step: 'main_menu' }));
        showBotReply(
          lang === 'hi' ? (
            <p>
              ❌ कोड <span className="font-mono font-semibold">{clean}</span> का{' '}
              <strong>पहले ही उपयोग हो चुका है</strong>। कृपया दूसरे ₹45 मसाला चिवड़ा पैक
              का नया कोड डालें।
            </p>
          ) : (
            <p>
              ❌ Code <span className="font-mono font-semibold">{clean}</span> has{' '}
              <strong>already been redeemed</strong>. Please try a fresh code from
              another ₹45 Masala Chivda pack.
            </p>
          ),
          [
            {
              label: tFor(lang, 'Try Another Code', 'दूसरा कोड डालें'),
              icon: 'qr_code_scanner',
              onClick: () => actionsRef.current.startQrCashback(),
            },
            {
              label: tFor(lang, 'Back to Main Menu', 'मुख्य मेनू'),
              icon: 'menu',
              onClick: () => actionsRef.current.showMainMenuAgain(),
            },
          ],
          getMainMenuChips(lang)
        );
        return;
      }

      const nextUsed = new Set(current.usedQrCodes);
      nextUsed.add(clean);
      const nextCashback = current.cashbackTotal + 6;

      stateRef.current = {
        ...current,
        step: 'main_menu',
        usedQrCodes: nextUsed,
        cashbackTotal: nextCashback,
      };
      setAppState((prev) => {
        const updatedUsed = new Set(prev.usedQrCodes);
        updatedUsed.add(clean);
        return {
          ...prev,
          step: 'main_menu',
          usedQrCodes: updatedUsed,
          cashbackTotal: prev.cashbackTotal + 6,
        };
      });

      showBotReply(
        lang === 'hi' ? (
          <>
            <p>
              ✅ <strong>₹6 तुरंत UPI कैशबैक मिल गया!</strong>
            </p>
            <p>
              कोड <span className="font-mono font-semibold">{clean}</span> (₹45 मसाला
              चिवड़ा) सत्यापित हो गया है। आपके UPI खाते में ₹6 भेज दिए गए हैं।
            </p>
            <p className="text-light-primary font-semibold">
              आज का कुल QR कैशबैक: {formatINR(nextCashback)}
            </p>
          </>
        ) : (
          <>
            <p>
              ✅ <strong>₹6 Instant UPI Cashback Credited!</strong>
            </p>
            <p>
              Code <span className="font-mono font-semibold">{clean}</span> verified for{' '}
              <strong>₹45 Masala Chivda</strong>. ₹6 has been sent to your registered
              UPI ID.
            </p>
            <p className="text-light-primary font-semibold">
              Total QR Cashback Earned Today: {formatINR(nextCashback)}
            </p>
          </>
        ),
        [
          {
            label: tFor(lang, 'Scan Another QR Code', 'एक और कोड डालें'),
            icon: 'qr_code_scanner',
            onClick: () => actionsRef.current.startQrCashback(),
          },
          {
            label: tFor(lang, 'Back to Main Menu', 'मुख्य मेनू'),
            icon: 'menu',
            onClick: () => actionsRef.current.showMainMenuAgain(),
          },
        ],
        getMainMenuChips(lang)
      );
    },
    [addUserBubble, getMainMenuChips, showBotReply]
  );

  const handleTrackOrder = useCallback(() => {
    const current = stateRef.current;
    const lang = current.lang;
    const latest = current.orders[0];
    const distributor = current.distributor || {
      name: 'Shree Ganesh Agencies, Pune',
      phone: '+91 98220 41101',
      eta: 'Within 18 hrs',
    };

    addUserBubble(
      tFor(lang, 'Track Order & Rebates', 'ऑर्डर और रिबेट ट्रैक करें')
    );

    const body =
      lang === 'hi' ? (
        <>
          <p>
            📦 <strong>लाइव ऑर्डर और रिबेट विवरण</strong>
          </p>
          <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
            <div>
              <strong>नवीनतम ऑर्डर:</strong> #{latest.id} ({formatINR(latest.total)})
            </div>
            <div>
              <strong>स्थिति:</strong> {latest.statusHi}
            </div>
            <div>
              <strong>डिस्ट्रीब्यूटर:</strong> {distributor.name}
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant text-light-primary font-semibold">
              💰 कुल मासिक 1.5% रिबेट: {formatINR(current.accruedRebate)}
            </div>
          </div>
        </>
      ) : (
        <>
          <p>
            📦 <strong>Live Order &amp; Rebate Summary</strong>
          </p>
          <div className="bg-light-surface-container-low p-gutter-sm rounded-sm border border-light-outline-variant text-body-sm space-y-gutter-xs">
            <div>
              <strong>Latest Order:</strong> #{latest.id} ({formatINR(latest.total)})
            </div>
            <div>
              <strong>Status:</strong> {latest.statusEn}
            </div>
            <div>
              <strong>Distributor:</strong> {distributor.name}
            </div>
            <div className="pt-gutter-xs border-t border-light-outline-variant text-light-primary font-semibold">
              💰 Accrued Monthly 1.5% Rebate: {formatINR(current.accruedRebate)}
            </div>
          </div>
        </>
      );

    showBotReply(
      body,
      [
        {
          label: tFor(
            lang,
            `Contact ${distributor.name}`,
            `संपर्क करें: ${distributor.name}`
          ),
          icon: 'call',
          onClick: () => actionsRef.current.contactDistributor(),
        },
        {
          label: tFor(lang, 'Back to Main Menu', 'मुख्य मेनू'),
          icon: 'menu',
          onClick: () => actionsRef.current.showMainMenuAgain(),
        },
      ],
      getMainMenuChips(lang)
    );
  }, [addUserBubble, getMainMenuChips, showBotReply]);

  const contactDistributor = useCallback(() => {
    const current = stateRef.current;
    const lang = current.lang;
    const distributor = current.distributor || {
      name: 'Shree Ganesh Agencies, Pune',
      phone: '+91 98220 41101',
      eta: 'Within 18 hrs',
    };
    const pinCode = current.pinCode || '411001';

    addUserBubble(tFor(lang, 'Contact Distributor', 'डिस्ट्रीब्यूटर से संपर्क करें'));

    const body =
      lang === 'hi' ? (
        <>
          <p>
            📞 <strong>{distributor.name}</strong>
          </p>
          <p>
            डिस्पैच हेल्पलाइन:{' '}
            <span className="font-mono font-semibold">{distributor.phone}</span>
          </p>
          <p>
            आपका पिन कोड (<span className="font-mono">{pinCode}</span>) 24-घंटे की
            डिलीवरी के लिए सक्रिय है।
          </p>
        </>
      ) : (
        <>
          <p>
            📞 <strong>{distributor.name}</strong>
          </p>
          <p>
            Direct Dispatch Desk:{' '}
            <span className="font-mono font-semibold">{distributor.phone}</span>
          </p>
          <p>
            Your Pin Code (<span className="font-mono">{pinCode}</span>) is prioritized
            for 24-hour delivery.
          </p>
        </>
      );

    showBotReply(
      body,
      [
        {
          label: tFor(lang, 'Back to Main Menu', 'मुख्य मेनू'),
          icon: 'menu',
          onClick: () => actionsRef.current.showMainMenuAgain(),
        },
      ],
      getMainMenuChips(lang)
    );
  }, [addUserBubble, getMainMenuChips, showBotReply]);

  actionsRef.current = {
    selectLanguage,
    submitOnboarding,
    openCatalogSheet,
    handleRepeatOrder,
    confirmRepeatOrder,
    startQrCashback,
    verifyQrCode,
    handleTrackOrder,
    contactDistributor,
    showMainMenuAgain,
    resetConversation,
  };

  useEffect(() => {
    initConversation();
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, [initConversation]);

  const handleAdjustCart = (skuId: string, delta: number) => {
    setAppState((prev) => {
      const nextQty = (prev.cart[skuId] || 0) + delta;
      const nextCart = { ...prev.cart };
      if (nextQty <= 0) {
        delete nextCart[skuId];
      } else {
        nextCart[skuId] = nextQty;
      }
      return { ...prev, cart: nextCart };
    });
  };

  const handleConfirmCatalogOrder = () => {
    const items: OrderItem[] = Object.entries(appState.cart)
      .filter(([, qty]) => qty > 0)
      .map(([skuId, qty]) => ({ skuId, qty }));
    if (items.length === 0) return;

    setIsCatalogOpen(false);
    setAppState((prev) => ({ ...prev, cart: {} }));
    placeOrder(items, false);
  };

  const handleFreeTextSubmit = (val: string) => {
    const lower = val.toLowerCase();
    if (lower === 'hi' || lower === 'hello' || lower === 'namaste') {
      resetConversation();
      return;
    }

    const currentStep = stateRef.current.step;

    if (currentStep === 'lang_select') {
      if (lower.includes('hi') || val.includes('हि')) {
        selectLanguage('hi');
      } else {
        selectLanguage('en');
      }
      return;
    }

    if (currentStep === 'onboarding_shop') {
      const pinMatch = val.match(/\b(\d{6})\b/);
      const pin = pinMatch ? pinMatch[1] : '411001';
      const shop =
        val
          .replace(/\b\d{6}\b/, '')
          .replace(/[,|-]/g, '')
          .trim() || 'Shree Kirana Store';
      submitOnboarding(shop, pin);
      return;
    }

    if (currentStep === 'qr_cashback') {
      verifyQrCode(val);
      return;
    }

    addUserBubble(val);
    if (
      lower.includes('order') ||
      lower.includes('pack') ||
      lower.includes('catalog')
    ) {
      openCatalogSheet();
    } else if (lower.includes('repeat')) {
      handleRepeatOrder();
    } else if (lower.includes('qr') || lower.includes('cashback')) {
      startQrCashback();
    } else if (lower.includes('track') || lower.includes('rebate')) {
      handleTrackOrder();
    } else {
      showMainMenuAgain();
    }
  };

  return (
    <div className="w-full max-w-[390px] mx-auto h-dvh overflow-hidden flex flex-col bg-whatsapp-wallpaper wa-bg-pattern relative shadow-md">
      <ChatHeader
        alertCount={appState.alerts.length}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        onReset={resetConversation}
      />

      {appState.distributor && appState.shopName && (
        <ContextStrip
          shopName={appState.shopName}
          distributorName={appState.distributor.name}
        />
      )}

      <ChatStream messages={messages} isTyping={isTyping} />

      <ChatComposer chips={quickChips} onSubmitText={handleFreeTextSubmit} />

      <CatalogSheet
        isOpen={isCatalogOpen}
        lang={appState.lang}
        cart={appState.cart}
        onAdjustCart={handleAdjustCart}
        onClose={() => setIsCatalogOpen(false)}
        onConfirmOrder={handleConfirmCatalogOrder}
      />

      <DistributorAlertModal
        isOpen={isAlertsOpen}
        alerts={appState.alerts}
        onClose={() => setIsAlertsOpen(false)}
      />
    </div>
  );
}
