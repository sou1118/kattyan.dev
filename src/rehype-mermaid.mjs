import { renderMermaidSVG } from "beautiful-mermaid";
import { fromHtml } from "hast-util-from-html";
import { visit } from "unist-util-visit";

export default function rehypeMermaid() {
  return (tree) => {
    visit(tree, { type: "element", tagName: "pre" }, (pre) => {
      const code = pre.children[0];
      if (!code?.properties?.className?.includes("language-mermaid")) return;

      const svg = renderMermaidSVG(code.children[0].value, {
        bg: "hsl(var(--background))",
        fg: "hsl(var(--foreground))",
        accent: "hsl(var(--foreground))",
        muted: "hsl(var(--muted-foreground))",
        border: "color-mix(in srgb, var(--fg) 25%, var(--bg))",
        font: "LINE Seed JP",
        layerSpacing: 20,
        padding: 8,
      });
      // サイトのフォントを使い、生成されたスタイルはこの図の中だけに適用する。
      const html = svg
        .replace(/@import url\([^)]+\);/g, "")
        .replace(/^(\s*)(svg|text|\.mono) \{/gm, "$1.mermaid $2 {");
      pre.tagName = "figure";
      pre.properties = {
        className: [
          "mermaid",
          "flex",
          "justify-center",
          "[&_svg]:max-w-full",
          "[&_svg]:h-auto",
        ],
        ariaLabel: code.data?.meta ?? code.properties.metastring,
      };
      pre.children = fromHtml(html, { fragment: true }).children;
    });
  };
}
