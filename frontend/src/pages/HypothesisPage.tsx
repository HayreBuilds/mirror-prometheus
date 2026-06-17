import { useState, useEffect } from 'react'
import axios from 'axios'
import { Lightbulb, Loader } from 'lucide-react'

const DOMAINS = ['biology', 'chemistry', 'physics', 'medicine', 'materials', 'environmental', 'computer science']

export default function HypothesisPage() {
  const [hypotheses, setHypotheses] = useState<any[]>([])
  const [domain, setDomain] = useState('biology')
  const [question, setQuestion] = useState('')
  const [gaps, setGaps] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => { axios.get('/api/hypotheses').then(r => setHypotheses(r.data.hypotheses ?? [])) }, [])

  const generate = async () => {
    if (!question.trim()) return
    setLoading(true)
    try {
      const res = await axios.post('/api/hypotheses/generate', { domain, question, knowledgeGaps: gaps || undefined })
      setHypotheses(h => [res.data, ...h])
      setSelected(res.data)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const loadHyp = async (id: string) => {
    const r = await axios.get(`/api/hypotheses/${id}`)
    setSelected(r.data)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Hypothesis Generation</h1>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="card space-y-3">
            <div>
              <label className="label">Domain</label>
              <select className="input" value={domain} onChange={e => setDomain(e.target.value)}>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div><label className="label">Research Question</label><textarea className="input resize-none h-20" placeholder="What causes treatment resistance in..." value={question} onChange={e => setQuestion(e.target.value)} /></div>
            <div><label className="label">Known Knowledge Gaps (optional)</label><textarea className="input resize-none h-16 text-xs" placeholder="Current studies don't explain why..." value={gaps} onChange={e => setGaps(e.target.value)} /></div>
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={generate} disabled={loading || !question.trim()}>
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
              Generate Hypotheses
            </button>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Past Hypotheses</h3>
            <div className="space-y-2 max-h-64 overflow-auto">
              {hypotheses.length === 0 && <div className="text-gray-500 text-xs text-center py-4">None yet</div>}
              {hypotheses.map(h => (
                <div key={h.id} className={`cursor-pointer rounded-lg px-3 py-2 text-xs transition-colors ${selected?.id === h.id ? 'bg-amber-900/30 border border-amber-800' : 'bg-gray-800 hover:bg-gray-700'}`} onClick={() => loadHyp(h.id)}>
                  <div className="text-amber-400 font-medium capitalize">{h.domain}</div>
                  <div className="text-gray-300 mt-0.5 truncate">{h.question}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-3">
          {loading && <div className="card flex flex-col items-center justify-center py-16"><Loader className="w-10 h-10 text-amber-400 animate-spin mb-4" /><div className="text-gray-400">Generating novel hypotheses...</div></div>}
          {selected && !loading && (
            <div className="card space-y-4">
              <div className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-amber-400" /><h3 className="font-semibold text-white capitalize">{selected.domain} Hypotheses</h3></div>
              <div className="text-sm text-gray-400 italic">{selected.question}</div>
              <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap leading-relaxed max-h-96 overflow-auto">{selected.hypotheses}</div>
            </div>
          )}
          {!selected && !loading && <div className="card flex items-center justify-center py-20 text-gray-500">Generate hypotheses to see them here</div>}
        </div>
      </div>
    </div>
  )
}
