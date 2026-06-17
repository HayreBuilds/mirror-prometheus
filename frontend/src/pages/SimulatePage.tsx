import { useState } from 'react'
import axios from 'axios'
import { FlaskConical, Loader, Dna, Atom } from 'lucide-react'

export default function SimulatePage() {
  const [tab, setTab] = useState<'protein' | 'molecule'>('protein')
  const [sequence, setSequence] = useState('')
  const [smiles, setSmiles] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const run = async () => {
    setLoading(true); setResult(null)
    try {
      if (tab === 'protein') {
        const res = await axios.post('/api/simulate/protein', { sequence })
        setResult(res.data)
      } else {
        const res = await axios.post('/api/simulate/molecule', { smiles })
        setResult(res.data)
      }
    } catch (e: any) { alert(e.response?.data?.error ?? e.message) }
    setLoading(false)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Molecular Simulation</h1>
      <div className="flex gap-2">
        {[{ id: 'protein', label: 'Protein Folding (ESMFold)', icon: Dna }, { id: 'molecule', label: 'Molecule Generation (GenMol)', icon: Atom }].map(t => (
          <button key={t.id} onClick={() => { setTab(t.id as any); setResult(null) }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${tab === t.id ? 'bg-amber-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
            <t.icon className="w-4 h-4" />{t.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="card space-y-4">
          {tab === 'protein' ? (
            <>
              <label className="label">Amino Acid Sequence</label>
              <textarea className="input resize-none h-32 font-mono text-xs" placeholder="MKTIIALSYIFCLVFAQKIPGQHSQ..." value={sequence} onChange={e => setSequence(e.target.value)} />
              <button className="btn-secondary text-xs" onClick={() => setSequence('MKTIIALSYIFCLVFA')}>Use Sample Sequence</button>
            </>
          ) : (
            <>
              <label className="label">Lead Molecule SMILES</label>
              <input className="input font-mono" placeholder="CC1=CC=CC=C1" value={smiles} onChange={e => setSmiles(e.target.value)} />
              <button className="btn-secondary text-xs" onClick={() => setSmiles('CC(=O)OC1=CC=CC=C1C(=O)O')}>Use Aspirin</button>
            </>
          )}
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={run} disabled={loading || (tab === 'protein' ? !sequence : !smiles)}>
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
            Run Simulation
          </button>
        </div>
        <div className="card">
          <h3 className="font-semibold text-white mb-4">Results</h3>
          {loading && <div className="flex items-center gap-3 text-gray-400"><Loader className="w-5 h-5 animate-spin text-amber-400" /><span>Running {tab === 'protein' ? 'ESMFold' : 'GenMol'}...</span></div>}
          {result && !loading && (
            <div className="space-y-3">
              <div className="text-sm font-medium text-amber-400">✓ {result.type === 'protein_fold' ? 'Structure predicted' : `${result.count} molecules generated`}</div>
              {result.type === 'protein_fold' && result.pdbPreview && (
                <pre className="text-xs font-mono text-gray-400 bg-gray-800 rounded p-3 overflow-auto max-h-48">{result.pdbPreview}</pre>
              )}
              {result.type === 'molecule_generation' && result.molecules && (
                <div className="space-y-1">{result.molecules.map((m: string, i: number) => <div key={i} className="text-xs font-mono text-gray-300 bg-gray-800 rounded px-2 py-1">{m}</div>)}</div>
              )}
              <div className="text-xs text-gray-500">Model: {result.model}</div>
            </div>
          )}
          {!loading && !result && <p className="text-gray-500 text-sm">Results appear here</p>}
        </div>
      </div>
    </div>
  )
}
