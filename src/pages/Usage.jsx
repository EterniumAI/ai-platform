import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getUsage } from '../lib/eternium'
import { BarChart3, Wallet, Sparkles, Zap, Loader2 } from 'lucide-react'

export default function Usage() {
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getUsage()
      .then(setUsage)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">
        {error}
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-white">Usage History</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Wallet}
          label="Credits Used"
          value={usage?.credits_used?.toLocaleString() ?? '0'}
          color="violet"
        />
        <StatCard
          icon={BarChart3}
          label="Credits Remaining"
          value={usage?.credits_remaining?.toLocaleString() ?? '0'}
          color="emerald"
        />
        <StatCard
          icon={Sparkles}
          label="Total Generations"
          value={usage?.total_generations?.toLocaleString() ?? '0'}
          color="amber"
        />
        <StatCard
          icon={Zap}
          label="Cache Savings"
          value={usage?.cache_savings ? `${usage.cache_savings}` : '0'}
          color="cyan"
        />
      </div>

      {/* Usage table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">Recent Generations</h2>
        </div>

        {usage?.recent_tasks?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                    Date
                  </th>
                  <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                    Model
                  </th>
                  <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                    Credits Used
                  </th>
                  <th className="text-center text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">
                    Cached
                  </th>
                </tr>
              </thead>
              <tbody>
                {usage.recent_tasks.map((task, i) => (
                  <tr key={i} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-6 py-3 text-sm text-slate-400">
                      {task.created_at
                        ? new Date(task.created_at).toLocaleString()
                        : '—'}
                    </td>
                    <td className="px-6 py-3 text-sm text-white">
                      {task.model || '—'}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-400 text-right">
                      {task.credits_used ?? '—'}
                    </td>
                    <td className="px-6 py-3 text-sm text-center">
                      {task.cached ? (
                        <span className="text-emerald-400">Yes</span>
                      ) : (
                        <span className="text-slate-500">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-12 text-center">
            <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">
              No generations yet.{' '}
              <Link to="/generate" className="text-violet-400 hover:text-violet-300">
                Go to Generate
              </Link>{' '}
              to create your first one.
            </p>
          </div>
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
