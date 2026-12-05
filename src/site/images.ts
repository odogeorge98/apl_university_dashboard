/** Built-in placeholder artwork (SVG) so the site looks complete before real photos are uploaded. */
const enc = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const W = 1600, H = 900;

function trees(xs: number[], base: number, s = 1) {
  return xs.map((x, i) => `<rect x="${x - 6 * s}" y="${base - 60 * s}" width="${12 * s}" height="${70 * s}" fill="#3a2a1c"/><circle cx="${x}" cy="${base - 100 * s}" r="${(70 + (i % 3) * 14) * s}" fill="${["#1f5b3f", "#2a7249", "#164a33"][i % 3]}"/><circle cx="${x + 34 * s}" cy="${base - 70 * s}" r="${46 * s}" fill="#2f7a50" opacity=".9"/>`).join("");
}
function people(xs: number[], base: number, colors: string[]) {
  return xs.map((x, i) => `<ellipse cx="${x}" cy="${base}" rx="26" ry="62" fill="${colors[i % colors.length]}"/><circle cx="${x}" cy="${base - 84}" r="20" fill="#6b4630"/>`).join("");
}

export const scenes = {
  campus: "/images/campus.jpg",
  lab: "/images/lab.jpg",
  community: "/images/community.jpg",
  library: "/images/library.jpg",
  abstract: enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#153f35"/><stop offset="1" stop-color="#2f7a5c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#a)"/><circle cx="1300" cy="200" r="380" fill="#ffffff" opacity=".05"/><circle cx="1500" cy="700" r="300" fill="#ffffff" opacity=".05"/></svg>`),
};
export type SceneKey = keyof typeof scenes;
