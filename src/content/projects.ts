export const projects = [
  { name: 'Requinte Animal', slug: 'requinte', category: 'care', url: 'https://requinteanimal.com.br/' },
  { name: 'Academia Space Gym', slug: 'space', category: 'care', url: 'https://spacegymjoinville.vercel.app/' },
  { name: 'BRASA', slug: 'brasa', category: 'food', url: 'https://brasa-hero-scroll.vercel.app/' },
  { name: 'Imperium Barber Club', slug: 'imperium', category: 'barber', url: 'https://imperium-barber-club-six.vercel.app/' },
  { name: 'Dental Experience', slug: 'dental', category: 'care', url: 'https://dental-experience-scroll.vercel.app/' },
  { name: 'Barbearia da Boleragem', slug: 'boleragem', category: 'barber', url: 'https://barbeariaboleragem-one.vercel.app/' },
  { name: 'Fabi Brigadeira', slug: 'fabi', category: 'food', url: 'https://fabi-vercel-hgf.vercel.app/' },
] as const;

export const filters = ['all', 'care', 'food', 'barber'] as const;
export type ProjectFilter = typeof filters[number];
