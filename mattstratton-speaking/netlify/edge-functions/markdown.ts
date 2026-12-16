// Markdown for Agents: when a client sends `Accept: text/markdown`, return the page's
// <main> content as markdown instead of HTML. Everyone else gets the normal page.
// Runtime conversion (not build-time) so it covers every page with no build changes.
import type { Config, Context } from "@netlify/edge-functions";
import TurndownService from "npm:turndown@7.2.0";

const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
td.remove(["script", "style", "svg", "nav", "button", "form"]);

export function toMarkdown(html: string): string {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;
  return td.turndown(main).trim() + "\n";
}

export default async (request: Request, context: Context) => {
  const res = await context.next();
  if (request.method !== "GET" || !(res.headers.get("content-type") ?? "").includes("text/html")) return res;
  // Tell caches the HTML and markdown variants differ.
  res.headers.append("Vary", "Accept");
  if (!/text\/markdown/i.test(request.headers.get("accept") ?? "")) return res;
  return new Response(toMarkdown(await res.text()), {
    status: res.status,
    headers: { "content-type": "text/markdown; charset=utf-8", vary: "Accept", "cache-control": "public, max-age=0, must-revalidate" },
  });
};

export const config: Config = {
  path: "/*",
  excludedPath: ["/_astro/*", "/og/*", "/slides/*", "/thumbnails/*", "/api/*", "/*.xml", "/*.txt", "/*.pdf", "/*.svg", "/*.png", "/*.jpg", "/*.webp", "/*.css", "/*.js"],
};
