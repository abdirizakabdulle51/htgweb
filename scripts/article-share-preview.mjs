import { cloudServerSecurityMetadata } from "../src/blog-posts/cloudServerSecurityMetadata.mjs";

const { slug, title, summary } = cloudServerSecurityMetadata;
export const articlePath = `blog/${slug}`;

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function articlePreviewHtml(html) {
  return html
    .replace(/((?:property="og:title"|name="twitter:title")\s+content=")[^"]*"/g, (_, prefix) => prefix + escapeAttribute(title) + '"')
    .replace(/((?:property="og:description"|name="twitter:description")\s+content=")[^"]*"/g, (_, prefix) => prefix + escapeAttribute(summary) + '"')
    .replaceAll("https://htgclouds.com/og-image.png", "https://htgclouds.com/htg-clouds-symbol-square.png")
    .replace('property="og:image:width" content="1200"', 'property="og:image:width" content="600"')
    .replace('property="og:image:height" content="630"', 'property="og:image:height" content="600"')
    .replace('name="twitter:card" content="summary_large_image"', 'name="twitter:card" content="summary"')
    .replace('property="og:url" content="https://htgclouds.com/"', `property="og:url" content="https://htgclouds.com/${articlePath}"`)
    .replace('rel="canonical" href="https://htgclouds.com/"', `rel="canonical" href="https://htgclouds.com/${articlePath}"`);
}
