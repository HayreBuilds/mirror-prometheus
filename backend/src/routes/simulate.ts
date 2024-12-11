import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { foldProtein, generateMolecule } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/simulate/protein
router.post("/protein", async (req: Request, res: Response) => {
  try {
    const { sequence } = req.body;
    if (!sequence) return res.status(400).json({ error: "sequence required" });

    const pdb = await foldProtein(sequence);
    const id = uuidv4();
    db.prepare("INSERT INTO simulations (id, type, input, result) VALUES (?, 'protein_fold', ?, ?)").run(id, sequence, pdb.slice(0, 10000));

    res.json({ id, type: "protein_fold", sequence, pdbPreview: pdb.slice(0, 200), model: "esmfold" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/simulate/molecule
router.post("/molecule", async (req: Request, res: Response) => {
  try {
    const { smiles } = req.body;
    if (!smiles) return res.status(400).json({ error: "smiles required" });

    const molecules = await generateMolecule(smiles);
    const id = uuidv4();
    db.prepare("INSERT INTO simulations (id, type, input, result) VALUES (?, 'molecule_gen', ?, ?)").run(id, smiles, JSON.stringify(molecules));

    res.json({ id, type: "molecule_generation", inputSmiles: smiles, molecules, count: molecules.length, model: "genmol" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/simulate/history
router.get("/history", (_req: Request, res: Response) => {
  const sims = db.prepare("SELECT id, type, created_at FROM simulations ORDER BY created_at DESC LIMIT 50").all();
  res.json({ simulations: sims });
});

export default router;
