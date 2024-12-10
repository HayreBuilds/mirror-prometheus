import fetch from "node-fetch";

const BASE_URL = "https://integrate.api.nvidia.com/v1";
const BIOLOGY_BASE = "https://health.api.nvidia.com/v1";

function getKey(): string {
  const k = process.env.NVIDIA_API_KEY;
  if (!k) throw new Error("NVIDIA_API_KEY not set");
  return k;
}

async function chat(model: string, messages: { role: string; content: string }[], maxTokens = 8192): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens }),
  });
  if (!res.ok) throw new Error(`NVIDIA API ${res.status}: ${await res.text()}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

// Layer 1 - Ingestion
export async function parseScientificDocument(base64Content: string, mimeType: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/nemoretriever-parse`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: `data:${mimeType};base64,${base64Content}` }] }),
  });
  if (!res.ok) throw new Error(`NemoRetriever ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

export async function convertChartToData(base64Image: string): Promise<string> {
  return chat("google/deplot", [{ role: "user", content: `Generate underlying data table: <img src="data:image/jpeg;base64,${base64Image}" />` }]);
}

// Layer 2 - Understanding  
export async function analyzeScientificFigure(base64Image: string, context: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "meta/llama-3.2-90b-vision-instruct",
      messages: [{ role: "user", content: `${context} <img src="data:image/jpeg;base64,${base64Image}" />` }],
      max_tokens: 2048,
    }),
  });
  if (!res.ok) throw new Error(`Vision ${res.status}`);
  const d = (await res.json()) as any;
  return d.choices?.[0]?.message?.content ?? "";
}

// Layer 3 - Memory
export async function embedKnowledge(texts: string[], type: "text" | "code" = "text"): Promise<number[][]> {
  const model = type === "code" ? "nvidia/nv-embedcode-7b-v1" : "nvidia/nv-embedqa-e5-v5";
  const res = await fetch(`${BASE_URL}/embeddings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, input: texts, input_type: "passage" }),
  });
  if (!res.ok) throw new Error(`Embedding ${res.status}`);
  const d = (await res.json()) as any;
  return d.data.map((x: any) => x.embedding);
}

export async function rerankKnowledge(query: string, passages: string[]): Promise<Array<{ index: number; score: number }>> {
  const res = await fetch(`${BASE_URL}/rankings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "nvidia/rerank-qa-mistral-4b", query: { text: query }, passages: passages.map(p => ({ text: p })), truncate: "END" }),
  });
  if (!res.ok) throw new Error(`Rerank ${res.status}`);
  const d = (await res.json()) as any;
  return d.rankings ?? [];
}

// Layer 4 - Reasoning (The Crown)
export async function synthesizeAcrossDomains(
  knowledgeBase: string,
  question: string,
  domains: string[]
): Promise<string> {
  return chat("nvidia/nemotron-3-ultra-550b-a55b", [
    {
      role: "system",
      content: `You are PROMETHEUS — the world's most advanced scientific intelligence system. You have access to knowledge across ALL scientific domains: ${domains.join(", ")}. Your unique power is discovering connections between domains that no specialist has seen. Be precise, cite evidence, and generate novel hypotheses.`,
    },
    {
      role: "user",
      content: `Knowledge base:\n\n${knowledgeBase}\n\n---\n\nQuestion: ${question}\n\nProvide:\n1. Cross-domain synthesis (what do different fields say about this?)\n2. Hidden connections discovered between domains\n3. 3-5 novel hypotheses with probability estimates\n4. Recommended experiments or research directions\n5. Potential breakthrough pathways`,
    },
  ], 8192);
}

export async function generateHypotheses(domain: string, knowledgeGaps: string): Promise<string> {
  return chat("nvidia/llama-3.3-nemotron-super-49b-v1", [
    { role: "system", content: "You are a visionary scientific hypothesis generator. Generate bold, testable, novel hypotheses." },
    { role: "user", content: `Domain: ${domain}\n\nKnowledge gaps: ${knowledgeGaps}\n\nGenerate 5 novel, testable hypotheses with: hypothesis statement, supporting evidence, experiment design, probability of being correct (1-100%), potential impact.` },
  ]);
}

// Layer 5 - Simulation
export async function foldProtein(sequence: string): Promise<string> {
  const res = await fetch(`${BIOLOGY_BASE}/biology/ipd/esmfold/v1/multimer`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ sequence }),
  });
  if (!res.ok) throw new Error(`ESMFold ${res.status}`);
  const d = (await res.json()) as any;
  return d.pdbs?.[0] ?? d.pdb ?? JSON.stringify(d);
}

export async function generateMolecule(smiles: string): Promise<string[]> {
  const res = await fetch(`${BIOLOGY_BASE}/biology/nvidia/genmol/generate`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ smi: smiles, num_molecules: 10, unique: true, sanitize: true }),
  });
  if (!res.ok) throw new Error(`GenMol ${res.status}`);
  const d = (await res.json()) as any;
  return d.molecules ?? [];
}

// Layer 6 - Safety
export async function redactSensitiveData(text: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/nvidia/gliner-pii`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getKey()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ input: text }),
  });
  if (!res.ok) return text;
  const d = (await res.json()) as any;
  return d.redacted ?? text;
}
