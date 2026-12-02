import type { SkillGroup } from "./types";

export const SKILLS: SkillGroup[] = [
  { name: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL", "Java", "C++", "PHP"] },
  { name: "AI & Data", items: ["LangChain", "LangGraph", "RAG", "PyTorch", "TensorFlow", "Keras", "Scikit-learn", "Hugging Face", "Pandas", "NumPy", "ChromaDB", "Qdrant"] },
  { name: "Web", items: ["Next.js", "React", "Astro", "FastAPI", "Node.js", "Express", "Tauri", "Tailwind"] },
  { name: "Data & Infra", items: ["PostgreSQL", "SQLite", "Valkey", "Docker", "Git", "Playwright", "Jupyter", "Vercel", "Render"] },
  { name: "Security & Ops", items: ["Palo Alto Firewall", "Prisma Cloud", "FortiGate", "Dynatrace", "SSH", "Nginx", "Uptime Kuma"] },
];
