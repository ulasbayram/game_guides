const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const TurndownService = require('turndown');

const URL = process.argv[2] || 'https://eldenring.wiki.fextralife.com/Game+Progress+Route';
const GAME_SLUG = process.argv[3] || 'elden-ring';
const GUIDE_SLUG = process.argv[4] || 'game-progress-route';
const MDX_TITLE = process.argv[5] || 'Game Progress Route (Fextralife Wiki)';
const BASE_URL = process.argv[6] || 'https://eldenring.wiki.fextralife.com';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced'
});

async function scrapeFextralife() {
  console.log(`Fetching Fextralife guide from: ${URL}`);
  
  try {
    const response = await fetch(URL);
    const html = await response.text();
    const $ = cheerio.load(html);

    // Fextralife stores its core content inside #wiki-content-block
    const contentBlock = $('#wiki-content-block');
    
    // Remove ads, unnecessary sidebars, and junk inside the block
    contentBlock.find('.ad-container, script, iframe, .infobox, #toc').remove();

    // Fix Relative Links and Images
    // Convert links to bold text instead of keeping them as hyperlinks, but preserve images inside links
    contentBlock.find('a').each((i, el) => {
      const htmlContent = $(el).html();
      const hasImg = $(el).find('img').length > 0;
      
      if (htmlContent && htmlContent.trim()) {
        if (hasImg) {
          $(el).replaceWith(htmlContent); // Just unwrap links that contain images
        } else {
          $(el).replaceWith(`<strong>${htmlContent}</strong>`); // Bold the text links
        }
      } else {
        $(el).remove();
      }
    });

    contentBlock.find('img').each((i, el) => {
      let src = $(el).attr('src');
      let dataSrc = $(el).attr('data-src'); // Fextralife sometimes uses lazy loaded images
      
      const realSrc = dataSrc || src;

      if (realSrc && realSrc.startsWith('/')) {
        $(el).attr('src', BASE_URL + realSrc);
      } else if (realSrc) {
         $(el).attr('src', realSrc);
      }
    });

    // Convert HTML to Markdown
    let markdown = turndownService.turndown(contentBlock.html());

    // Clean up Fextralife specific markdown artifacts (empty links, double spaces)
    markdown = markdown.replace(/\[\]\([^)]+\)/g, ''); // Remove empty links
    markdown = markdown.replace(/\n{3,}/g, '\n\n');    // Fix excessive newlines

    // Strip out the Boss Guides section which usually appears at the end
    const bossGuidesRegex = /### .*Boss Guides[\s\S]*/i;
    markdown = markdown.replace(bossGuidesRegex, '');

    // Prepare MDX Frontmatter
    const mdxContent = `---
title: "${MDX_TITLE}"
difficulty: "Advanced"
author: "Fextralife Community"
---

> **Note**: This guide was automatically scraped from the [Fextralife Wiki](${URL}).

${markdown}
`;

    // Save to file system
    const guidesDir = path.join(process.cwd(), 'content', 'guides', GAME_SLUG);
    
    if (!fs.existsSync(guidesDir)) {
      fs.mkdirSync(guidesDir, { recursive: true });
    }

    const filePath = path.join(guidesDir, `${GUIDE_SLUG}.mdx`);
    fs.writeFileSync(filePath, mdxContent, 'utf8');

    console.log(`\n✅ Successfully scraped Game Progress Route for ${GAME_SLUG}!`);
    console.log(`Saved to: ${filePath}`);

  } catch (error) {
    console.error('Error scraping guide:', error);
  }
}

scrapeFextralife();
