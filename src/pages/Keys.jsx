import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Key, Copy, RefreshCw, Check, AlertTriangle, X } from 'lucide-react'

export default function Keys() {
  const { profile } = useAuth()
  const apiKey = profile?.eternium_api_key || import.meta.env.VITE_ETERNIUM_API_KEY || ''
  const [copied, setCopied] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  function maskKey(key) {
    if (!key || key.length < 12) return '••••••••'
    return key.slice(0, 8) + '••••••••••••' + key.slice(-4)
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(apiKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-white">API Keys</h1>

      {/* Key display */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
            <Key className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h2 className="text-white font-semibold">Eternium API Key</h2>
            <p className="text-xs text-slate-500">Use this key to authenticate API requests</p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3">
          <code className="flex-1 text-sm text-slate-300 font-mono">{maskKey(apiKey)}</code>
          <button
            onClick={copyKey}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-md transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Key
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={() => setShowConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-sm rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Regenerate Key
          </button>
        </div>

        {/* Key details */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-slate-500">Tier</p>
            <p className="text-sm text-white mt-1 capitalize">{profile?.eternium_tier || 'free'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Rate Limit</p>
            <p className="text-sm text-white mt-1">10 req/min</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Created</p>
            <p className="text-sm text-white mt-1">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString()
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Usage tips */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Usage Examples</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-slate-400 mb-2">cURL</p>
            <pre className="bg-slate-800 border border-slate-700 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
{`curl https://api.eternium.ai/v1/usage \\
  -H "X-API-Key: YOUR_API_KEY"`}
            </pre>
          </div>
          <div>
            <p className="text-sm text-slate-400 mb-2">Generate an image</p>
            <pre className="bg-slate-800 border border-slate-700 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
{`curl -X POST https://api.eternium.ai/v1/generate \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -d '{"model": "nano-banana-pro", "prompt": "a sunset over mountains"}'`}
            </pre>
          </div>
        </div>
      </div>

      {/* Regenerate confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-white">Regenerate Key?</h3>
              </div>
              <button onClick={() => setShowConfirm(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-slate-400 text-sm">
              This will immediately revoke your current key. Any apps using it will stop working.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowConfirm(false)
                  // POST /auth/regenerate-key would go here
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Regenerate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
