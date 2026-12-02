import type { CurrentJob, PastRole } from "./types";

export const CURRENT_JOB: CurrentJob = {
  title: "AI Engineer",
  company: "AIT",
  period: "2026 – Present",
  subProjects: [
    {
      title: "Pyxis: Document Storage System",
      bullets: [
        "Built an internal system, similar to Google Drive, where staff store and search their documents. It reads text from scanned Thai and English files and uses AI to pull key details from invoices and receipts.",
        "Improved Thai text recognition accuracy from 78% to 89%.",
        "Delivered it in about one month, with virus scanning, uptime monitoring and 650+ automated tests to keep it reliable.",
      ],
      tools: ["Python", "TypeScript", "FastAPI", "Next.js", "PostgreSQL", "Valkey", "Paperless-ngx", "Tika", "Gotenberg", "ClamAV", "Claude AI", "Nginx", "Uptime Kuma", "Mailpit", "Docker"],
    },
    {
      title: "Ticket Alert System",
      bullets: [
        "Built an email alert that reminds the team about support tickets left open for more than one day, plus a weekly summary every Friday, so delayed requests are not missed.",
      ],
      tools: ["Python", "REST API", "Docker", "Mailpit", "GitHub Actions"],
    },
    {
      title: "Automation & Security",
      bullets: [
        "Automated reporting across 4 websites: the tool captures screenshots and text, and downloads CSV data. For some reports it turns that data into a dashboard in the same run.",
        "Set up a scheduled job that collects system activity logs twice a month for security review.",
        "Work with enterprise security and monitoring tools: Palo Alto firewalls, Prisma Cloud, FortiGate and Dynatrace.",
      ],
      tools: ["Python", "Playwright", "Matplotlib", "CSV", "Cron", "REST API", "SSH", "Palo Alto", "Prisma Cloud", "FortiGate", "Dynatrace"],
    },
  ],
};

export const PAST_ROLES: PastRole[] = [
  {
    title: "HR AI Trainee (Internship)",
    company: "Charoen Pokphand Foods (CPF)",
    period: "Nov 2025 – Feb 2026",
    bullets: [
      "Solving complex HR challenges using programming and AI integration like Excel automation, data pipelines and RAG.",
      "Developing high-performance data pipelines and data preparation for RAG (Retrieval-Augmented Generation) systems.",
      "Implemented automated candidate scraping from JobsDB to streamline the recruitment pipeline.",
      "Optimized application performance, reducing startup time from over 60s to 3s (a 95% improvement).",
    ],
  },
  {
    title: "Seasonal Event Staff",
    company: "Thai Beverage (ThaiBev)",
    period: "2023 – 2025",
    bullets: [
      "Assisted in managing festival activities and handling a high volume of tourists in a fast-paced environment.",
      "Regularly communicated with international tourists to provide information and assistance.",
      "Assisted in managing daily store operations and maintained daily sales records.",
      "Gained practical experience in teamwork, problem-solving and time management during major cultural events.",
    ],
  },
  {
    title: "Part-Time CAD",
    company: "Triple T Broadband (3BB)",
    period: "2021",
    bullets: [
      "Studied network and internet infrastructure systems, basic AutoCAD, and organizational overview.",
      "Gained hands-on experience in 2D drawing using AutoCAD for a fiber optic cable installation plan.",
    ],
  },
];
