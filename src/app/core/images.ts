/**
 * Har image ke liye fallback chain.
 * Pehli entry  = local file (src/assets me rakhi hui)
 * Baaki entries = internet backup, agar local file na mile.
 *
 * shiv / hanuman / buddha / other ki local file abhi nahi hai.
 * Jaise hi src/assets me shiv.jpg, hanuman.jpg, buddha.jpg, other.jpg
 * daloge, wo apne aap lag jayengi — code change karne ki zaroorat nahi.
 */
function px(id: number, w: number): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
}

export type ImageKey =
  | 'hero' | 'ganesha' | 'krishna' | 'mata' | 'shiv'
  | 'hanuman' | 'buddha' | 'other' | 'about';

export const IMAGES: Record<ImageKey, string[]> = {
  hero: ['assets/ganesha-hero.jpg', px(8818730, 1400)],
  ganesha: ['assets/ganesha.jpg', px(9828540, 800), 'https://pd.w.org/2025/09/32168dc0eb0799a19.44767175-768x1024.jpeg'],
  krishna: ['assets/krishna.jpg', px(13724077, 800), 'https://pd.w.org/2025/08/48668a5ad40d57cf2.86194957-768x1024.jpg'],
  mata: ['assets/mata.jpg', px(18971795, 800), 'https://pd.w.org/2025/02/91267c1ebd85c3bc0.95837943-768x1024.jpeg'],
  shiv: ['assets/shiv.jpg', px(14064750, 800), 'https://pd.w.org/2025/05/367681bc02e6ae059.99816299-768x1024.jpg'],
  hanuman: ['assets/hanuman.jpg', px(27947874, 800), 'https://pd.w.org/2026/05/85469f576c11af046.75003590-768x1024.jpeg'],
  buddha: ['assets/buddha.jpg', px(19518788, 800), 'https://pd.w.org/2024/02/46565be500ff309b0.27381686-768x512.jpg'],
  other: ['assets/other.jpg', px(19576740, 800), 'https://pd.w.org/2026/02/5266991ae42c66e79.18952812-768x730.jpeg'],
  about: ['assets/about.jpg', px(7451222, 1400), 'https://pd.w.org/2024/02/46565be500ff309b0.27381686-1536x1024.jpg'],
};
