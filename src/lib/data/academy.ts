import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import type { BuilderSectionKey } from "@/types/database";

const ACADEMY_DIR = path.join(process.cwd(), "src/content/academy");

export interface ArticleFrontmatter {
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  relatedTemplates: string[];
  relatedBuilderSection?: BuilderSectionKey;
}

export interface ArticleSummary extends ArticleFrontmatter {
  slug: string;
  readingMinutes: number;
}

export interface Article extends ArticleSummary {
  content: string;
}

export const ACADEMY_CATEGORIES = [
  "Starting a Business",
  "Business Strategy",
  "Finance",
  "Marketing",
  "Operations",
  "eCommerce",
] as const;

function readArticleFile(slug: string): Article {
  const filePath = path.join(ACADEMY_DIR, `${slug}.mdx`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const frontmatter = data as ArticleFrontmatter;

  return {
    slug,
    ...frontmatter,
    relatedTemplates: frontmatter.relatedTemplates ?? [],
    readingMinutes: Math.max(1, Math.round(readingTime(content).minutes)),
    content,
  };
}

export function getAllArticles(): ArticleSummary[] {
  const files = fs.readdirSync(ACADEMY_DIR).filter((file) => file.endsWith(".mdx"));
  return files
    .map((file) => readArticleFile(file.replace(/\.mdx$/, "")))
    .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}

export function getArticleBySlug(slug: string): Article | undefined {
  try {
    return readArticleFile(slug);
  } catch {
    return undefined;
  }
}

export function getArticlesByCategory(category: string): ArticleSummary[] {
  return getAllArticles().filter((article) => article.category === category);
}
