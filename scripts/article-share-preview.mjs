const slug = "how-htg-clouds-protects-your-cloud-servers-and-data";
export const articlePath = `blog/${slug}`;

export function articlePreviewHtml(html) {
  return html
    .replaceAll("https://htgclouds.com/og-image.png", "https://htgclouds.com/htg-clouds-symbol-square.png")
    .replace('property="og:image:width" content="1200"', 'property="og:image:width" content="600"')
    .replace('property="og:image:height" content="630"', 'property="og:image:height" content="600"')
    .replace('name="twitter:card" content="summary_large_image"', 'name="twitter:card" content="summary"')
    .replace('property="og:url" content="https://htgclouds.com/"', `property="og:url" content="https://htgclouds.com/${articlePath}"`)
    .replace('rel="canonical" href="https://htgclouds.com/"', `rel="canonical" href="https://htgclouds.com/${articlePath}"`);
}
