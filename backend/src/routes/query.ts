import { Router, Request, Response } from "express";
import { synthesizeAcrossDomains, rerankKnowledge } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/query/synthesize
router.post("/synthesize", async (req: Request, res: Response) => {
  try {
    const { question, domains = ["biology", "chemistry", "physics", "medicine"], maxPapers = 20 } = req.body;
    if (!question) return res.status(400).json({ error: "question required" });

    // Retrieve relevant papers
    const papers = db.prepare("SELECT title, domain, parsed_content FROM papers ORDER BY created_at DESC LIMIT ?").all(maxPapers) as any[];
    
    if (papers.length === 0) return res.json({ synthesis: "No papers in knowledge base. Please ingest papers first.", papersUsed: 0 });

    // Build context with reranking
    const passages = papers.map(p => `[${p.domain}] ${p.title}: ${p.parsed_content?.slice(0, 1000) ?? ""}`);
    let topPassages = passages;

    if (passages.length > 5) {
      const rankings = await rerankKnowledge(question, passages);
      topPassages = rankings.sort((a, b) => b.score - a.score).slice(0, 10).map(r => passages[r.index]);
    }

    const knowledgeBase = topPassages.join("\n\n---\n\n");
    const synthesis = await synthesizeAcrossDomains(knowledgeBase, question, domains);

    res.json({ success: true, question, synthesis, papersUsed: papers.length, domainsSearched: domains, model: "nemotron-3-ultra-550b-a55b" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/query/knowledge-graph
router.get("/knowledge-graph", (_req: Request, res: Response) => {
  const papers = db.prepare("SELECT id, title, domain FROM papers").all() as any[];
  const hypotheses = db.prepare("SELECT id, domain, question FROM hypotheses ORDER BY created_at DESC LIMIT 20").all() as any[];
  const nodes = [
    ...papers.map(p => ({ id: p.id, label: p.title?.slice(0, 30), type: "paper", domain: p.domain })),
    ...hypotheses.map(h => ({ id: h.id, label: h.question?.slice(0, 30), type: "hypothesis", domain: h.domain })),
  ];
  const edges = hypotheses.map(h => ({ source: h.id, target: papers.find((p: any) => p.domain === h.domain)?.id ?? papers[0]?.id, label: "based on" })).filter(e => e.target);
  res.json({ nodes, edges });
});

export default router;
