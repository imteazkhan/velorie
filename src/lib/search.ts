import { products, type Product } from "./products";
import { posts, type Post } from "./journal";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function rank<T>(items: T[], q: string, text: (t: T) => [string, number][]): T[] {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return items
    .map((it) => {
      const f = text(it).map(([s, w]) => [norm(s), w] as const);
      const scores = terms.map((t) => f.reduce((n, [s, w]) => n + (s.includes(t) ? w : 0), 0));
      return { it, score: scores.every(Boolean) ? scores.reduce((a, b) => a + b, 0) : 0 };
    })
    .filter((r) => r.score > 0).sort((a, b) => b.score - a.score).map((r) => r.it);
}
export const searchProducts = (q: string): Product[] => rank(products, q, (p) => [[p.name, 5], [p.category, 4], [p.keywords, 2], [p.description, 1], [p.ingredients, 1]]);
export const searchPosts = (q: string): Post[] => rank(posts, q, (p) => [[p.title, 4], [p.topic, 2], [p.excerpt, 1], [p.body.map((b) => b.p).join(" "), 1]]);
