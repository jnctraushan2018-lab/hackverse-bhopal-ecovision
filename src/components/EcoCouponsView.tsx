import React, { useMemo, useState } from 'react';
import { Check, Copy, Info, Search, TicketPercent } from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import type { CouponCategory } from '../types';

const CATEGORIES: Array<CouponCategory | 'All'> = [
  'All',
  'Sustainable Living',
  'Local Transit',
  'Organic Food',
  'Eco Gear',
  'Campus Perks',
];

export const EcoCouponsView: React.FC = () => {
  const { state, coinBalance, userLevel, passedQuizCount, redeemCoupon } = useEcoRewards();
  const [tab, setTab] = useState<'marketplace' | 'redeemed'>('marketplace');
  const [category, setCategory] = useState<CouponCategory | 'All'>('All');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.coupons.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.partnerName.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.coupons, category, search]);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#465e51]">
            EcoRewards · Rewards Marketplace · Balance:{' '}
            <span className="font-mono font-semibold text-[#15803d] tabular-nums">
              {coinBalance} Demo Coins
            </span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
            Eco Coupons Store
          </h1>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de] self-start sm:self-auto">
          <button
            onClick={() => setTab('marketplace')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'marketplace' ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
            }`}
          >
            Demo Offers ({state.coupons.length})
          </button>
          <button
            onClick={() => setTab('redeemed')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              tab === 'redeemed' ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
            }`}
          >
            My Vouchers ({state.redeemedCoupons.length})
          </button>
        </div>
      </div>

      {/* Mandatory Demo vs Real Offer Transparency Banner */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Demo Rewards Disclosure:</strong> All offers displayed below are{' '}
          <strong>sample demo rewards</strong> created to showcase coin redemption, eligibility
          gating, and expiry tracking. Real commercial partner offers are not currently active.
        </span>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            notice.ok
              ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)} className="font-semibold hover:underline ml-4">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'marketplace' ? (
        <>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de] overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-white text-[#0f2419] shadow-sm'
                      : 'text-[#465e51] hover:text-[#0f2419]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="w-4 h-4 text-[#465e51] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search demo coupons..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCoupons.map((cpn) => {
              const isExpired = cpn.expiryDate < todayStr;
              const isRedeemed = state.redeemedCoupons.some((r) => r.couponId === cpn.id);
              const meetsLevel = userLevel >= cpn.minLevel;
              const meetsQuiz = passedQuizCount >= cpn.minQuizzesPassed;
              const hasCoins = coinBalance >= cpn.coinCost;
              const outOfStock = cpn.stockRemaining <= 0;
              const canRedeem = !isExpired && !isRedeemed && meetsLevel && meetsQuiz && hasCoins && !outOfStock;

              let statusText = 'Eligible to redeem';
              let statusClass = 'text-[#15803d]';
              if (isExpired) {
                statusText = 'Expired';
                statusClass = 'text-red-700';
              } else if (isRedeemed) {
                statusText = 'Redeemed';
                statusClass = 'text-[#15803d]';
              } else if (outOfStock) {
                statusText = 'Out of stock';
                statusClass = 'text-[#465e51]';
              } else if (!meetsLevel || !meetsQuiz) {
                statusText = `Requires Lv.${cpn.minLevel} & ${cpn.minQuizzesPassed} passed quiz${cpn.minQuizzesPassed > 1 ? 'zes' : ''}`;
                statusClass = 'text-amber-700';
              } else if (!hasCoins) {
                statusText = `Need ${cpn.coinCost - coinBalance} more coins`;
                statusClass = 'text-amber-700';
              }

              return (
                <div
                  key={cpn.id}
                  className={`bg-white border rounded-xl p-5 flex flex-col justify-between space-y-5 ${
                    isExpired ? 'border-[#e5ede7] opacity-75' : 'border-[#dbe6de]'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#465e51]">
                        {cpn.offerType === 'partner-demo' ? 'Partner Demo Offer' : 'Demo Reward'} · {cpn.category}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[#15803d]">
                        {cpn.discountLabel}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#0f2419] leading-snug">
                        {cpn.title}
                      </h3>
                      <p className="text-xs text-[#465e51] mt-0.5">{cpn.partnerName}</p>
                    </div>
                    <p className="text-xs text-[#465e51] leading-relaxed">{cpn.description}</p>
                  </div>

                  <div className="pt-4 border-t border-[#edf4ef] space-y-3">
                    <div className="space-y-1 text-[11px] text-[#465e51]">
                      <div className="flex justify-between">
                        <span>Expires</span>
                        <span className="font-mono tabular-nums text-[#0f2419]">{cpn.expiryDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Eligibility</span>
                        <span className="font-mono tabular-nums text-[#0f2419]">
                          Lv.{cpn.minLevel}+ · {cpn.minQuizzesPassed}+ quizzes
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sample stock</span>
                        <span className="font-mono tabular-nums text-[#0f2419]">{cpn.stockRemaining} left</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status</span>
                        <span className={`font-medium ${statusClass}`}>{statusText}</span>
                      </div>
                    </div>

                    <button
                      disabled={!canRedeem}
                      onClick={() => {
                        const res = redeemCoupon(cpn.id);
                        setNotice({ ok: res.ok, message: res.message });
                      }}
                      className={`w-full py-2.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                        canRedeem
                          ? 'bg-[#15803d] text-white hover:bg-[#166534]'
                          : 'bg-[#edf4ef] text-[#465e51] cursor-not-allowed'
                      }`}
                    >
                      <TicketPercent className="w-3.5 h-3.5" />
                      <span>
                        {isRedeemed
                          ? 'Already Redeemed'
                          : isExpired
                            ? 'Offer Expired'
                            : `Redeem for ${cpn.coinCost} Demo Coins`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : state.redeemedCoupons.length === 0 ? (
        <div className="bg-white border border-[#dbe6de] rounded-xl p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#0f2419]">No demo coupons redeemed yet.</p>
          <button
            onClick={() => setTab('marketplace')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#15803d] rounded-lg"
          >
            Browse Demo Offers
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.redeemedCoupons.map((rc) => (
            <div key={rc.id} className="bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#465e51]">
                    {rc.status} · {rc.partnerName}
                  </p>
                  <h3 className="text-base font-semibold text-[#0f2419] mt-0.5">{rc.title}</h3>
                </div>
                <span className="font-mono text-sm font-semibold text-[#15803d]">
                  {rc.discountLabel}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-[#f6faf7] border border-dashed border-[#15803d]/40 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] text-[#465e51]">Sample Demo Voucher Code</p>
                  <p className="font-mono text-sm font-semibold tracking-wider text-[#0f2419]">
                    {rc.voucherCode}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(rc.voucherCode)}
                  className="px-3 py-1.5 text-xs font-medium bg-white border border-[#dbe6de] rounded-md hover:bg-[#edf4ef] flex items-center gap-1.5"
                >
                  {copiedCode === rc.voucherCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803d]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#465e51] font-mono tabular-nums">
                <span>Cost: {rc.coinCost} coins</span>
                <span>Valid thru {rc.expiryDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
