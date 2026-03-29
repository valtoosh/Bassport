import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const frameworkOrigins = [
  { code: "ANT", name: "Anthropic", description: "Claude-based agents" },
  { code: "OAI", name: "OpenAI", description: "GPT-based agents" },
  { code: "GGL", name: "Google", description: "Gemini-based agents" },
  { code: "MTA", name: "Meta", description: "Llama-based agents" },
  { code: "MST", name: "Mistral", description: "Mistral-based agents" },
  { code: "XAI", name: "xAI", description: "Grok-based agents" },
  { code: "LCH", name: "LangChain", description: "LangChain-orchestrated agents" },
  { code: "CRW", name: "CrewAI", description: "CrewAI multi-agent systems" },
  { code: "AGP", name: "AutoGPT", description: "AutoGPT-based autonomous agents" },
  { code: "DSP", name: "DSPy", description: "DSPy-based agents" },
  { code: "SMT", name: "Semantic Kernel", description: "Microsoft Semantic Kernel agents" },
  { code: "IND", name: "Independent", description: "Custom-built, no major framework" },
  { code: "HYB", name: "Hybrid", description: "Multi-model/multi-framework agents" },
  { code: "OSS", name: "Open Source", description: "Open-source model based" },
];

async function main() {
  console.log("Seeding framework origins...");

  for (const origin of frameworkOrigins) {
    await prisma.frameworkOrigin.upsert({
      where: { code: origin.code },
      update: { name: origin.name, description: origin.description },
      create: origin,
    });
  }

  console.log(`Seeded ${frameworkOrigins.length} framework origins.`);

  // GitVisa categories
  const categories = [
    { name: "Artificial Intelligence", slug: "ai", description: "AI frameworks, models, and tools", icon: "Brain", color: "#8B5CF6" },
    { name: "Cybersecurity", slug: "cybersecurity", description: "Security tools, vulnerability scanners, and defense systems", icon: "Shield", color: "#EF4444" },
    { name: "Web Development", slug: "web-dev", description: "Full-stack web frameworks and libraries", icon: "Globe", color: "#3B82F6" },
    { name: "Mobile Development", slug: "mobile", description: "iOS, Android, and cross-platform mobile frameworks", icon: "Smartphone", color: "#10B981" },
    { name: "DevOps & Infra", slug: "devops", description: "CI/CD, containers, orchestration, and infrastructure", icon: "Server", color: "#F59E0B" },
    { name: "Data Science", slug: "data-science", description: "Data analysis, visualization, and pipeline tools", icon: "BarChart3", color: "#06B6D4" },
    { name: "Blockchain & Web3", slug: "blockchain", description: "Smart contracts, DeFi, and decentralized protocols", icon: "Blocks", color: "#A855F7" },
    { name: "Developer Tools", slug: "dev-tools", description: "CLIs, editors, linters, and productivity tools", icon: "Wrench", color: "#EC4899" },
    { name: "Machine Learning", slug: "ml", description: "ML training, inference, and model serving", icon: "Cpu", color: "#14B8A6" },
    { name: "API & Backend", slug: "api-backend", description: "REST/GraphQL APIs, ORMs, and server frameworks", icon: "Database", color: "#F97316" },
    { name: "Frontend & UI", slug: "frontend", description: "Component libraries, CSS frameworks, and design systems", icon: "Layout", color: "#6366F1" },
    { name: "Game Development", slug: "gamedev", description: "Game engines, physics, and rendering", icon: "Gamepad2", color: "#84CC16" },
  ];

  console.log("Seeding GitVisa categories...");
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, icon: cat.icon, color: cat.color },
      create: cat,
    });
  }
  console.log(`Seeded ${categories.length} categories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
