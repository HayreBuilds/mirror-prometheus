import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { BookOpen, Upload, Plus, Loader, CheckCircle, Flame } from 'lucide-react'

const DOMAINS = ['biology', 'chemistry', 'physics', 'medicine', 'materials', 'environmental', 'computer science', 'economics', 'social science']

export default function IngestPage() {
  const [papers, setPapers] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [domain, setDomain] = useState('biology')
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { axios.get('/api/ingest/papers').then(r => setPapers(r.data.papers ?? [])) }, [done])

  const ingest = async () => {
    setLoading(true); setDone(false)
    try {
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('title', title || file.name)
        fd.append('domain', domain)
        await axios.post('/api/ingest/paper', fd)
      } else {
        if (!content.trim()) return alert('Content or file required')
        await axios.post('/api/ingest/paper', { title, domain, content })
      }
      setDone(true); setTitle(''); setContent(''); setFile(null)
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  const SAMPLE_PAPERS = [
    { title: 'mRNA Vaccine Mechanism', domain: 'medicine', content: 'mRNA vaccines work by introducing genetic instructions into cells to produce a target protein, triggering an immune response. The lipid nanoparticle delivery system protects the fragile mRNA until it reaches the ribosome. Key advantages include rapid production, no live pathogen needed, and strong T-cell responses. Challenges include cold chain requirements and potential off-target immune activation.' },
    { title: 'Graphene Battery Research', domain: 'materials', content: 'Graphene-based anodes demonstrate 10x higher energy density than conventional lithium-ion batteries. The hexagonal carbon lattice structure allows rapid lithium-ion intercalation. Recent studies show graphene composites achieve 450 Wh/kg vs 250 Wh/kg for traditional cells. Challenges include synthesis scalability and cost reduction below $100/kWh.' },
    { title: 'CRISPR-Cas9 Off-Target Effects', domain: 'biology', content: 'CRISPR-Cas9 gene editing can cause off-target DNA breaks at sequences similar to the intended target. Studies identify approximately 1-10 off-target sites per 1000 guide RNAs. High-fidelity Cas9 variants reduce off-targets 1000-fold. Base editing and prime editing approaches further minimize collateral damage. Critical for clinical applications targeting germline cells.' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-900 rounded-xl flex items-center justify-center"><Flame className="w-6 h-6 text-amber-400" /></div>
        <div>
          <h1 className="text-3xl font-bold text-white">Knowledge Ingestion</h1>
          <p className="text-gray-400">Feed PROMETHEUS scientific papers across all domains</p>
        </div>
      </div>
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 card space-y-4">
          <div><label className="label">Title</label><input className="input" placeholder="Protein folding mechanisms in Alzheimer's" value={title} onChange={e => setTitle(e.target.value)} /></div>
          <div>
            <label className="label">Domain</label>
            <select className="input" value={domain} onChange={e => setDomain(e.target.value)}>
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div
            className="border-2 border-dashed border-gray-700 hover:border-amber-500 rounded-xl p-6 text-center cursor-pointer transition-colors"
            onClick={() => inputRef.current?.click()}
          >
            {file ? <div className="text-amber-400 text-sm font-medium">{file.name}</div> : <div><Upload className="w-8 h-8 text-gray-600 mx-auto mb-2" /><div className="text-xs text-gray-400">Upload PDF or text file</div></div>}
          </div>
          <input ref={inputRef} type="file" accept=".pdf,.txt,.md" className="hidden" onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
          <div><label className="label">Or Paste Content</label><textarea className="input resize-none h-28 text-xs" placeholder="Paste abstract or full text..." value={content} onChange={e => setContent(e.target.value)} /></div>
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={ingest} disabled={loading || (!content.trim() && !file)}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
            Ingest Paper
          </button>
          {done && <div className="flex items-center gap-2 text-green-400 text-sm"><CheckCircle className="w-4 h-4" />Paper ingested and embedded!</div>}
          <div>
            <div className="label">Sample Papers</div>
            <div className="space-y-1.5">
              {SAMPLE_PAPERS.map(p => (
                <button key={p.title} onClick={() => { setTitle(p.title); setDomain(p.domain); setContent(p.content) }}
                  className="w-full text-left text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded px-3 py-2 transition-colors">
                  <span className="text-amber-400">[{p.domain}]</span> {p.title}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-3 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Knowledge Base</h3>
            <span className="badge badge-blue">{papers.length} papers</span>
          </div>
          {papers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <BookOpen className="w-12 h-12 mb-3 text-gray-700" />
              <div>Start ingesting papers to build the knowledge base</div>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-auto">
              {papers.map(p => (
                <div key={p.id} className="flex items-center gap-3 bg-gray-800 rounded-lg px-4 py-3">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${p.domain === 'biology' ? 'bg-green-400' : p.domain === 'chemistry' ? 'bg-blue-400' : p.domain === 'medicine' ? 'bg-red-400' : p.domain === 'physics' ? 'bg-yellow-400' : 'bg-gray-400'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{p.title}</div>
                    <div className="text-xs text-gray-500">{p.domain} · {new Date(p.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-gray-800">
            <div className="grid grid-cols-3 gap-4 text-center">
              {Object.entries(papers.reduce((acc: any, p) => { acc[p.domain] = (acc[p.domain] ?? 0) + 1; return acc }, {})).slice(0, 3).map(([domain, count]) => (
                <div key={domain}>
                  <div className="text-lg font-bold text-white">{count as number}</div>
                  <div className="text-xs text-gray-400 capitalize">{domain}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
