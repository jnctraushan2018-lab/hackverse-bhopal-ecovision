import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Coins, ShieldAlert } from 'lucide-react';
import { useEcoRewards } from '../context/EcoRewardsContext';
import { ELIGIBLE_ACTIVITIES } from '../data/ecoData';
import type { TransactionType } from '../types';

export const EcoCoinsView: React.FC = () => {
  const {
    state,
    coinBalance,
    lifetimeEarned,
    lifetimeRedeemed,
    blockedAttemptsCount,
    submitActivityClaim,
  } = useEcoRewards();

  const [selectedActivityId, setSelectedActivityId] = useState(ELIGIBLE_ACTIVITIES[0].id);
  const [proofCode, setProofCode] = useState('');
  const [location, setLocation] = useState(ELIGIBLE_ACTIVITIES[0].locationLabel);
  const [notes, setNotes] = useState('');
  const [claimFeedback, setClaimFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [txFilter, setTxFilter] = useState<TransactionType | 'all'>('all');

  const selectedActivity =
    ELIGIBLE_ACTIVITIES.find((a) => a.id === selectedActivityId) ?? ELIGIBLE_ACTIVITIES[0];

  const handleSelectActivity = (id: string) => {
    setSelectedActivityId(id);
    const act = ELIGIBLE_ACTIVITIES.find((a) => a.id === id);
    if (act) {
      setLocation(act.locationLabel);
    }
    setClaimFeedback(null);
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitActivityClaim({
      activityId: selectedActivityId,
      proofCode,
      location,
      notes,
    });
    setClaimFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setProofCode('');
      setNotes('');
    }
  };

  const filteredTx = useMemo(() => {
    if (txFilter === 'all') return state.transactions;
    return state.transactions.filter((tx) => tx.type === txFilter);
  }, [state.transactions, txFilter]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#465e51]">
          EcoRewards · Demo Coin Wallet &amp; Anti-Fraud Ledger
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0f2419] mt-1">
          Eco Coins Wallet
        </h1>
      </div>

      {/* Explicit Demo Notice */}
      <div className="p-3.5 rounded-xl bg-[#edf4ef] border border-[#dbe6de] text-xs text-[#0f2419] flex items-start gap-2.5">
        <Coins className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
        <span>
          <strong>Demo Eco Coins Notice:</strong> Coins earned in this application are simulated
          learning and participation rewards stored locally in your browser. They have no monetary
          value and prevent duplicate rewards via reference-key &amp; proof-code checks.
        </span>
      </div>

      {/* Wallet KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Available Balance (Demo)</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#15803d] mt-2">
            {coinBalance}
          </p>
          <p className="text-xs text-[#465e51] mt-1">Ready for demo coupons</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Lifetime Earned</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {lifetimeEarned}
          </p>
          <p className="text-xs text-[#465e51] mt-1">Eligible actions only</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Lifetime Redeemed</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-[#0f2419] mt-2">
            {lifetimeRedeemed}
          </p>
          <p className="text-xs text-[#465e51] mt-1">{state.redeemedCoupons.length} demo vouchers</p>
        </div>
        <div className="bg-white border border-[#dbe6de] rounded-xl p-5">
          <p className="text-xs text-[#465e51]">Duplicate Claims Blocked</p>
          <p className="text-3xl font-mono font-semibold tabular-nums text-amber-700 mt-2">
            {blockedAttemptsCount}
          </p>
          <p className="text-xs text-[#465e51] mt-1">Anti-fraud protection</p>
        </div>
      </div>

      {/* Activity Submission & Anti-Fraud Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#dbe6de] rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-[#0f2419]">Eligible Environmental Activities</h2>
          <p className="text-xs text-[#465e51]">
            Select an activity to submit your verification proof code. Each activity can only be claimed once.
          </p>
          <div className="space-y-2 pt-1">
            {ELIGIBLE_ACTIVITIES.map((act) => {
              const claimed = state.claimedRewardKeys.includes(`activity:${act.id}`);
              const active = act.id === selectedActivityId;
              return (
                <button
                  key={act.id}
                  onClick={() => handleSelectActivity(act.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    active
                      ? 'bg-[#e6f4ea] border-[#15803d]/50'
                      : 'bg-white border-[#dbe6de] hover:bg-[#f6faf7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#465e51]">{act.category}</span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        claimed ? 'text-[#465e51]' : 'text-[#15803d]'
                      }`}
                    >
                      {claimed ? 'Already claimed' : `+${act.coinReward} coins`}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0f2419] mt-0.5">{act.title}</p>
                  <p className="text-[11px] text-[#465e51] mt-0.5">{act.verificationMethod}</p>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handleSubmitClaim}
          className="lg:col-span-7 bg-white border border-[#dbe6de] rounded-xl p-5 space-y-4 flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs text-[#465e51]">
                {selectedActivity.category} · Reward:{' '}
                <span className="font-mono font-semibold text-[#15803d]">
                  +{selectedActivity.coinReward} Demo Eco Coins
                </span>
              </p>
              <h2 className="text-lg font-semibold text-[#0f2419] mt-0.5">{selectedActivity.title}</h2>
              <p className="text-xs text-[#465e51] mt-1 leading-relaxed">
                {selectedActivity.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#0f2419]" htmlFor="proofCode">
                    Verification Proof Code
                  </label>
                  <button
                    type="button"
                    onClick={() => setProofCode(selectedActivity.sampleProofHint)}
                    className="text-[11px] font-medium text-[#15803d] hover:underline"
                  >
                    Use sample ({selectedActivity.sampleProofHint})
                  </button>
                </div>
                <input
                  id="proofCode"
                  type="text"
                  value={proofCode}
                  onChange={(e) => setProofCode(e.target.value)}
                  placeholder={selectedActivity.sampleProofHint}
                  className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#0f2419]" htmlFor="actLocation">
                  Location
                </label>
                <input
                  id="actLocation"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#0f2419]" htmlFor="actNotes">
                Participation Summary (min. 12 characters)
              </label>
              <textarea
                id="actNotes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe what you completed, estimated waste collected / leaks reported, or coordinator name..."
                className="w-full px-3 py-2 text-sm bg-[#f6faf7] border border-[#dbe6de] rounded-lg focus:outline-none focus:border-[#15803d]"
              />
            </div>

            {claimFeedback && (
              <div
                className={`p-3.5 rounded-lg border text-xs flex items-start gap-2 ${
                  claimFeedback.ok
                    ? 'bg-[#e6f4ea] border-[#15803d]/30 text-[#14532d]'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                {claimFeedback.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                )}
                <span>{claimFeedback.message}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#edf4ef] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-[11px] text-[#465e51] flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#465e51]" />
              Duplicate activity keys &amp; reused proof codes are automatically blocked.
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803d] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Verify &amp; Claim Coins
            </button>
          </div>
        </form>
      </div>

      {/* Transaction History Ledger */}
      <div className="bg-white border border-[#dbe6de] rounded-xl overflow-hidden">
        <div className="p-5 border-b border-[#edf4ef] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0f2419]">Transaction History</h2>
            <p className="text-xs text-[#465e51]">
              Immutable local ledger of earned coins, demo coupon redemptions, and blocked duplicates
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#edf4ef] rounded-lg border border-[#dbe6de]">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'earned', label: 'Earned' },
                { id: 'redeemed', label: 'Redeemed' },
                { id: 'blocked', label: 'Blocked' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setTxFilter(f.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  txFilter === f.id ? 'bg-white text-[#0f2419] shadow-sm' : 'text-[#465e51]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f6faf7] border-b border-[#dbe6de] text-[#465e51]">
              <tr>
                <th className="py-3 px-4 font-medium">Activity / Description</th>
                <th className="py-3 px-4 font-medium">Reference Key</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf4ef]">
              {filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-[#465e51]">
                    No transactions match this filter.
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#f6faf7]/70">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#0f2419]">{tx.title}</p>
                      <p className="text-[11px] text-[#465e51] mt-0.5">{tx.note}</p>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-[#465e51]">
                      {tx.referenceKey}
                    </td>
                    <td className="py-3 px-4 capitalize">
                      <span
                        className={
                          tx.type === 'earned'
                            ? 'text-[#15803d] font-medium'
                            : tx.type === 'redeemed'
                              ? 'text-[#0f2419] font-medium'
                              : 'text-amber-700 font-medium'
                        }
                      >
                        {tx.type === 'blocked' ? 'Blocked duplicate' : tx.type}
                      </span>
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                        tx.type === 'earned'
                          ? 'text-[#15803d]'
                          : tx.type === 'redeemed'
                            ? 'text-[#0f2419]'
                            : 'text-amber-700'
                      }`}
                    >
                      {tx.type === 'earned' ? `+${tx.amount}` : tx.type === 'redeemed' ? `${tx.amount}` : '0'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#465e51]">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
