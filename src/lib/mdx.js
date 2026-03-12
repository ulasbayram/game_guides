import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const contentDir = path.join(process.cwd(), 'content');

export function getGames() {
  const gamesDir = path.join(contentDir, 'games');
  if (!fs.existsSync(gamesDir)) return [];
  const files = fs.readdirSync(gamesDir);
  return files
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const filePath = path.join(gamesDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(content);
    });
}

export function getGameBySlug(slug) {
  const games = getGames();
  return games.find((g) => g.slug === slug);
}

export function getGuidesByGameSlug(gameSlug) {
  const guidesDir = path.join(contentDir, 'guides', gameSlug);
  if (!fs.existsSync(guidesDir)) return [];
  const files = fs.readdirSync(guidesDir);
  return files
    .filter((file) => file.endsWith('.mdx') && !file.match(/\.[a-z]{2}\.mdx$/i))
    .map((file) => {
      const filePath = path.join(guidesDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(content);
      return {
        slug: file.replace('.mdx', ''),
        title: data.title || file.replace('.mdx', ''),
        difficulty: data.difficulty || 'Casual',
        gameSlug
      };
    });
}

export function getGuide(gameSlug, guideSlug, lang = 'en') {
  try {
    const guidesDir = path.join(contentDir, 'guides', gameSlug);
    let filePath = path.join(guidesDir, `${guideSlug}.mdx`);
    let usedLang = 'en';

    if (lang !== 'en') {
        const localizedPath = path.join(guidesDir, `${guideSlug}.${lang}.mdx`);
        if (fs.existsSync(localizedPath)) {
            filePath = localizedPath;
            usedLang = lang;
        }
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const { data, content: mdxContent } = matter(content);
    return { data, content: mdxContent, lang: usedLang, slug: guideSlug };
  } catch (error) {
    return null;
  }
}
