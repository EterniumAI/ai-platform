import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getModels, generate, getTask, getTaskDownload } from '../lib/eternium'
import {
  Sparkles,
  Image as ImageIcon,
  Video,
  Loader2,
  Download,
  AlertCircle,
  Clock,
} from 'lucide-react'

export default function Generate() {
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState('image')
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [prompt, setPrompt] = useState(searchParams.get('prompt') || '')
  const [settings, setSettings] = useState({
    aspect_ratio: '1:1',
    resolution: '1024',
    duration: '5',
    mode: 'standard',
  })
  const [loadingModels, setLoadingModels] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    getModels()
      .then((data) => {
        const list = data.models || data
        setModels(Array.isArray(list) ? list : [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingModels(false))
  }, [])

  const filtered = models.filter((m) => {
    const type = (m.type || m.category || '').toLowerCase()
    return tab === 'image' ? type.includes('image') : type.includes('video')
  })

  useEffect(() => {
    if (!selectedModel && filtered.length > 0) {
      const defaultImg = filtered.find((m) => m.id?.includes('nano-banana'))
      const defaultVid = filtered.find((m) => m.id?.includes('kling'))
      setSelectedModel(tab === 'image' ? (defaultImg || filtered[0]) : (defaultVid || filtered[0]))
    }
  }, [filtered, tab])

  useEffect(() => {
    if (!generating) return
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(interval)
  }, [generating])

  async function handleGenerate() {
    if (!selectedModel || !prompt.trim()) return
    setGenerating(true)
    setError('')
    setResult(null)
    setElapsed(0)

    try {
      const body = {
        model: selectedModel.id,
        prompt: prompt.trim(),
      }
      if (tab === 'image') {
        body.aspect_ratio = settings.aspect_ratio
        body.resolution = settings.resolution
      } else {
        body.duration = settings.duration
        body.mode = settings.mode
        body.aspect_ratio = settings.aspect_ratio
      }

      const { taskId, task_id } = await generate(body)
      const id = taskId || task_id

      // Poll for completion
      let task
      while (true) {
        await new Promise((r) => setTimeout(r, 3000))
        task = await getTask(id)
        if (task.status === 'completed' || task.status === 'failed') break
      }

      if (task.status === 'failed') {
        throw new Error(task.error || 'Generation failed')
      }

      const download = await getTaskDownload(id)
      const resultData = {
        url: download.url || download.download_url,
        model: selectedModel.name || selectedModel.id,
        type: tab,
        credits: task.credits_used || selectedModel.cost,
        timestamp: new Date().toISOString(),
      }
      setResult(resultData)
      setHistory((prev) => [resultData, ...prev])
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-white">Generate</h1>

      {/* Tabs */}
      <div className="flex gap-2">
        <TabButton active={tab === 'image'} onClick={() => { setTab('image'); setSelectedModel(null) }}>
          <ImageIcon className="w-4 h-4" /> Image
        </TabButton>
        <TabButton active={tab === 'video'} onClick={() => { setTab('video'); setSelectedModel(null) }}>
          <Video className="w-4 h-4" /> Video
        </TabButton>
      </div>

      {/* Model grid */}
      {loadingModels ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedModel(model)}
              className={`text-left p-4 rounded-xl border transition-all ${
                selectedModel?.id === model.id
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-slate-800 bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-white truncate">{model.name || model.id}</p>
                {model.featured && (
                  <span className="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{model.provider || '—'}</p>
              <p className="text-xs text-violet-400 mt-1">{model.cost ?? '?'} credits</p>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-slate-500 text-sm col-span-full">No models available for this category.</p>
          )}
        </div>
      )}

      {/* Prompt + Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what you want to create..."
          rows={4}
          className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors resize-none"
        />

        <div className="flex flex-wrap gap-3">
          <SettingSelect
            label="Aspect Ratio"
            value={settings.aspect_ratio}
            onChange={(v) => setSettings({ ...settings, aspect_ratio: v })}
            options={['1:1', '16:9', '9:16', '4:3']}
          />
          {tab === 'image' ? (
            <SettingSelect
              label="Resolution"
              value={settings.resolution}
              onChange={(v) => setSettings({ ...settings, resolution: v })}
              options={['1024', '2048', '4096']}
              labels={['1K', '2K', '4K']}
            />
          ) : (
            <>
              <SettingSelect
                label="Duration"
                value={settings.duration}
                onChange={(v) => setSettings({ ...settings, duration: v })}
                options={['5', '10']}
                labels={['5s', '10s']}
              />
              <SettingSelect
                label="Mode"
                value={settings.mode}
                onChange={(v) => setSettings({ ...settings, mode: v })}
                options={['standard', 'pro']}
                labels={['Standard', 'Pro']}
              />
            </>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || !prompt.trim() || !selectedModel}
          className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating... ({elapsed}s)
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate ({selectedModel?.cost ?? '?'} credits)
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={handleGenerate}
              className="text-red-300 hover:text-red-200 text-sm mt-2 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Result</h2>
            <a
              href={result.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" /> Download
            </a>
          </div>
          {result.type === 'image' ? (
            <img
              src={result.url}
              alt="Generated"
              className="w-full max-w-2xl rounded-lg mx-auto"
            />
          ) : (
            <video
              src={result.url}
              controls
              className="w-full max-w-2xl rounded-lg mx-auto"
            />
          )}
          <p className="text-sm text-slate-400 mt-3 text-center">
            {result.model} &middot; {result.credits} credits used
          </p>
        </div>
      )}

      {/* Session history */}
      {history.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Session History</h2>
          <div className="space-y-3">
            {history.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div className="flex items-center gap-3">
                  {item.type === 'image' ? (
                    <ImageIcon className="w-4 h-4 text-violet-400" />
                  ) : (
                    <Video className="w-4 h-4 text-violet-400" />
                  )}
                  <span className="text-sm text-white">{item.model}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-400">{item.credits} credits</span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-400 hover:text-violet-300"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-violet-600 text-white'
          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
      }`}
    >
      {children}
    </button>
  )
}

function SettingSelect({ label, value, onChange, options, labels }) {
  return (
    <div>
      <label className="block text-xs text-slate-500 mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-violet-500"
      >
        {options.map((opt, i) => (
          <option key={opt} value={opt}>
            {labels ? labels[i] : opt}
          </option>
        ))}
      </select>
    </div>
  )
}
