const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function run() {
  const args = process.argv.slice(2);
  
  if (args.length < 3) {
    console.error('Usage: node scripts/add-game.js <game_slug> "<Game Title>" <fextralife_url>');
    console.error('Example: node scripts/add-game.js dark-souls-3 "Dark Souls III" https://darksouls3.wiki.fextralife.com/Game+Progress+Route');
    process.exit(1);
  }

  const slug = args[0];
  const title = args[1];
  const url = args[2];

  // Parse Base URL from the given URL
  let baseUrl = '';
  try {
    const parsedUrl = new URL(url);
    baseUrl = parsedUrl.origin;
  } catch (error) {
    console.error('Invalid URL provided.');
    process.exit(1);
  }

  console.log(`Adding new game: ${title} (${slug})`);

  // 1. Create JSON Metadata
  const gamesDir = path.join(process.cwd(), 'content', 'games');
  if (!fs.existsSync(gamesDir)) {
    fs.mkdirSync(gamesDir, { recursive: true });
  }

  const jsonPath = path.join(gamesDir, `${slug}.json`);
  
  if (!fs.existsSync(jsonPath)) {
    const newGameData = {
      id: Date.now(), // Generate a unique ID
      title: title,
      slug: slug,
      coverImage: "", // To be filled by user
      backgroundBanner: "",
      genre: ["Action RPG"], // Default guess
      platforms: ["PC", "PS5"], 
      developer: "",
      releaseDate: ""
    };
    
    fs.writeFileSync(jsonPath, JSON.stringify(newGameData, null, 2), 'utf8');
    console.log(`✅ Created game metadata at: ${jsonPath}`);
  } else {
    console.log(`⚠️ Metadata already exists for ${slug}, skipping JSON creation.`);
  }

  // 2. Run the existing Scraper
  const guideSlug = 'game-progress-route';
  const mdxTitle = `${title} Game Progress Route (Fextralife Wiki)`;
  
  console.log(`\nStarting scraper for ${title}...`);
  
  try {
    execFileSync('node', [
      'scripts/scrape-fextralife.js', 
      url, 
      slug, 
      guideSlug, 
      mdxTitle, 
      baseUrl
    ], { stdio: 'inherit' });
    
    console.log(`\n🎉 Successfully added ${title} and its Game Progress Route!`);
    console.log(`Make sure to update the coverImage and other missing details in ${jsonPath}`);
  } catch (error) {
    console.error(`\n❌ Scraper failed to run. Make sure the provided URL is a valid Fextralife guide page.`);
  }
}

run();
