import { useEffect, useState } from 'react'
import { getUsage, getTiers } from '../lib/eternium'
import { Wallet, Check, Loader2, X } from 'lucide-react'

export default function Credits() {
  const [usage, setUsage] = useState(null)
  const [tiers, setTiers] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    Promise.all([getUsage(), getTiers().catch(() => null)])
      .then(([usageData, tiersData]) => {
        setUsage(usageData)
        setTiers(tiersData?.tiers || tiersData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const defaultTiers = [
    { name: 'Free', price: 0, credits: 400, rate_limit: '10 req/min', features: ['400 credits', '10 requests/min', '25+ AI models'] },
    { name: 'Starter', price: 29, credits: 4400, rate_limit: '30 req/min', features: ['4,400 credits', '30 requests/min', '25+ AI models', 'Priority support'] },
    { name: 'Builder', price: 79, credits: 12400, rate_limit: '45 req/min', features: ['12,400 credits', '45 requests/min', '25+ AI models', 'Priority support', 'Advanced analytics'] },
    { name: 'Scale', price: 199, credits: 33000, rate_limit: '60 req/min', features: ['33,000 credits', '60 requests/min', '25+ AI models', 'Dedicated support', 'Advanced analytics', 'Custom models'] },
  ]

  const tierList = tiers && Array.isArray(tiers) && tiers.length > 0 ? tiers : defaultTiers
  const currentTier = usage?.tier || 'free'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-white">Credits</h1>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Current balance */}
      <div className="bg-gradient-to-r from-violet-500/20 to-violet-600/10 border border-violet-500/20 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-2">
          <Wallet className="w-6 h-6 text-violet-400" />
          <span className="text-sm text-violet-300">Current Balance</span>
        </div>
        <p className="text-4xl font-bold text-white">
          {usage?.credits_remaining?.toLocaleString() ?? '0'}
          <span className="text-lg text-slate-400 ml-2">credits</span>
        </p>
        <p className="text-sm text-slate-400 mt-2">
          Current tier: <span className="text-white font-medium capitalize">{currentTier}</span>
        </p>
      </div>

      {/* Tier cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierList.map((tier) => {
          const tierName = (tier.name || tier.id || '').toLowerCase()
          const isCurrent = tierName === currentTier.toLowerCase()

          return (
            <div
              key={tier.name || tier.id}
              className={`bg-slate-900 border rounded-xl p-6 flex flex-col ${
                isCurrent ? 'border-violet-500' : 'border-slate-800'
              }`}
            >
              {isCurrent && (
                <span className="text-xs bg-violet-500/10 text-violet-400 px-3 py-1 rounded-full self-start mb-3">
                  Current Plan
                </span>
              )}
              <h3 className="text-lg font-bold text-white">{tier.name || tier.id}</h3>
              <p className="text-3xl font-bold text-white mt-2">
                {tier.price === 0 ? 'Free' : `$${tier.price}`}
                {tier.price > 0 && <span className="text-sm text-slate-400 font-normal">/mo</span>}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                {(tier.credits || 0).toLocaleString()} credits
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {tier.rate_limit || '—'}
              </p>

              <ul className="mt-4 space-y-2 flex-1">
                {(tier.features || []).map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => !isCurrent && setShowModal(true)}
                disabled={isCurrent}
                className={`mt-6 w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isCurrent
                    ? 'bg-slate-800 text-slate-500 cursor-default'
                    : 'bg-violet-600 hover:bg-violet-500 text-white'
                }`}
              >
                {isCurrent ? 'Current Plan' : 'Select Plan'}
              </button>
            </div>
          )
        })}
      </div>

      {/* Upgrade modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Upgrade Available</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-slate-400 text-sm">
              To upgrade your plan, visit{' '}
              <a
                href="https://eternium.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300"
              >
                eternium.ai
              </a>{' '}
              or contact support. Stripe checkout integration coming soon.
            </p>
            <button
              onClick={() => setShowModal(false)}
              className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
