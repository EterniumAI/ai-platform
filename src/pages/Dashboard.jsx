import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getUsage } from '../lib/eternium'
import { Wallet, Sparkles, BarChart3, Zap, ArrowRight, Loader2 } from 'lucide-react'

export default function Dashboard() {
  const { profile, user } = useAuth()
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [prompt, setPrompt] = useState('')

  useEffect(() => {
    getUsage()
      .then(setUsage)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const displayName = profile?.display_name || user?.email || 'User'

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {displayName}</h1>
        <p className="text-slate-400 mt-1">Here's what's happening with your platform.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Wallet}
          label="Credit Balance"
          value={usage?.credits_remaining?.toLocaleString() ?? '—'}
          color="violet"
        />
        <StatCard
          icon={Sparkles}
          label="Total Generations"
          value={usage?.total_generations?.toLocaleString() ?? '0'}
          color="emerald"
        />
        <StatCard
          icon={BarChart3}
          label="Current Tier"
          value={usage?.tier ? usage.tier.charAt(0).toUpperCase() + usage.tier.slice(1) : 'Free'}
          color="amber"
        />
        <StatCard
          icon={Zap}
          label="Cache Savings"
          value={usage?.cache_savings ? `${usage.cache_savings} credits` : '0 credits'}
          color="cyan"
        />
      </div>

      {/* Quick Generate */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Generate</h2>
        <div className="flex gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to create..."
            className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
          />
          <Link
            to={`/generate${prompt ? `?prompt=${encodeURIComponent(prompt)}` : ''}`}
            className="flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-medium rounded-lg transition-colors"
          >
            Generate
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
        {usage?.recent_tasks?.length > 0 ? (
          <div className="space-y-3">
            {usage.recent_tasks.slice(0, 5).map((task, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <div>
                    <p className="text-sm text-white">{task.model || 'Generation'}</p>
                    <p className="text-xs text-slate-500">
                      {task.created_at
                        ? new Date(task.created_at).toLocaleDateString()
                        : ''}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-slate-400">
                  {task.credits_used ?? '—'} credits
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-sm">
            No generations yet.{' '}
            <Link to="/generate" className="text-violet-400 hover:text-violet-300">
              Create your first one
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    violet: 'text-violet-400 bg-violet-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    cyan: 'text-cyan-400 bg-cyan-500/10',
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  )
}
