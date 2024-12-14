import { useState } from 'react'
import axios from 'axios'
import { Network, Loader, Flame, Brain } from 'lucide-react'

const DOMAINS_OPTIONS = ['biology', 'chemistry', 'physics', 'medicine', 'materials', 'environmental', 'computer science', 'economics']

const SAMPLE_QUESTIONS = [
  "What cross-domain mechanisms could explain why cancer cells avoid programmed death?",
  "How could quantum mechanics principles apply to drug-receptor binding?",
  "What connections exist between gut microbiome composition and neurological disorders?",
  "How can materials science advances accelerate renewable energy storage?",
]

export default function SynthesisPage() {
  const [question, setQuestion] = useState('')
  const [selectedDomains, setSelectedDomains] = useState<string[]>(['biology', 'chemistry', 'medicine'])
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const toggleDomain = (d: string) => setSelectedDomains(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d])

  const synthesize = async () => {
    if (!question.trim()) return
    setLoading(true); setResult(null)
    try {
      const res = await axios.post('/api/query/synthesize', { question, domains: selectedDomains })
      setResult(res.data)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-900 rounded-xl flex items-center justify-center"><Network className="w-6 h-6 text-amber-400" /></div>
        <div>
          <h1 className="text-3xl font-bold text-white">Cross-Domain Synthesis</h1>
          <p className="text-gray-400">Nemotron-Ultra 550B — discover connections no human specialist has seen</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="card">
            <label className="label">Scientific Question</label>
            <textarea className="input resize-none h-28" placeholder="What cross-domain mechanisms could explain..." value={question} onChange={e => setQuestion(e.target.value)} />
            <div className="flex flex-wrap gap-2 mt-3">
              {SAMPLE_QUESTIONS.map(q => (
                <button key={q} onClick={() => setQuestion(q)} className="text-xs text-amber-400 bg-amber-900/20 hover:bg-amber-900/40 border border-amber-900 rounded-full px-3 py-1 transition-colors">{q.slice(0, 60)}...</button>
              ))}
            </div>
          </div>
          <div className="card">
            <label className="label">Domains to Synthesize Across</label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS_OPTIONS.map(d => (
                <button key={d} onClick={() => toggleDomain(d)}
                  className={`capitalize text-sm font-medium px-3 py-1.5 rounded-full border transition-colors ${selectedDomains.includes(d) ? 'bg-amber-600 border-amber-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary w-full py-3 flex items-center justify-center gap-2" style={{ backgroundColor: '#D97706' }} onClick={synthesize} disabled={loading || !question.trim() || selectedDomains.length === 0}>
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : <Flame className="w-5 h-5" />}
            {loading ? 'Synthesizing across domains...' : 'Run Cross-Domain Synthesis'}
          </button>
        </div>
        <div className="card">
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><Brain className="w-4 h-4 text-amber-400" />Model Details</h3>
          <div className="space-y-3 text-sm">
            {[
              { label: 'Synthesis Model', value: 'Nemotron-Ultra 550B-A55B' },
              { label: 'Context Window', value: '1,000,000 tokens' },
              { label: 'Retrieval', value: 'nv-embedqa-e5-v5' },
              { label: 'Reranking', value: 'rerank-qa-mistral-4b' },
              { label: 'Hypothesis Gen', value: 'Nemotron-Super 49B' },
              { label: 'Parsing', value: 'NemoRetriever-Parse' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between"><span className="text-gray-500">{label}</span><span className="text-amber-400 text-right text-xs">{value}</span></div>
            ))}
          </div>
        </div>
      </div>
      {loading && (
        <div className="card flex flex-col items-center justify-center py-12">
          <Loader className="w-12 h-12 text-amber-400 animate-spin mb-4" />
          <div className="text-white font-medium">PROMETHEUS is synthesizing across {selectedDomains.length} domains...</div>
          <div className="text-gray-400 text-sm mt-1">Nemotron-Ultra analyzing {selectedDomains.join(', ')}</div>
        </div>
      )}
      {result && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-white">Cross-Domain Synthesis</h2>
            <span className="badge badge-yellow ml-auto">{result.model}</span>
            <span className="text-xs text-gray-500">{result.papersUsed} papers analyzed</span>
          </div>
          <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{result.synthesis}</div>
        </div>
      )}
    </div>
  )
}
