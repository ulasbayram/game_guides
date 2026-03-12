import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini API Client
// Note: We'll pass the key as an environment variable when running the script
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const TARGET_LANGUAGE_CODE = process.argv[3];
const SOURCE_FILE_PATH = process.argv[2];

if (!TARGET_LANGUAGE_CODE || !SOURCE_FILE_PATH) {
  console.error('Usage: node localizeMdx.js <path-to-mdx-file> <target-language-code>');
  console.error('Example: node localizeMdx.js content/guides/elden-ring/game-progress-route.mdx tr');
  process.exit(1);
}

async function translateMdx() {
  try {
    const fullPath = path.resolve(process.cwd(), SOURCE_FILE_PATH);
    const content = await fs.readFile(fullPath, 'utf8');

    console.log(`\n📄 Loaded Source MDX: ${fullPath}`);
    console.log(`🌐 Translating to: ${TARGET_LANGUAGE_CODE.toUpperCase()}\n`);

    // The Prompt Instructions ensuring markdown safety and game noun preservation
    const prompt = `
You are an expert game localizer and MDX structure preserver.
I will provide you with a full Next.js MDX file containing a game guide.

YOUR MISSION:
Translate the content directly into the language code: "${TARGET_LANGUAGE_CODE}".

CRITICAL RULES:
1. DO NOT translate MDX React component names or standard Markdown structures (headers ###, lists 1., bold **, italics *, links [], images ![]).
2. DO NOT translate specific Game Vocabulary / Proper Nouns (e.g. "Site of Grace", "Golden Seed", "Flask of Crimson Tears", "Limgrave", character names, boss names, locations, and item names MUST remain exactly as they appear in English).
3. Do NOT add any conversational AI intro text or markdown wrapper blocks like "\`\`\`mdx" around your response. Your ENTIRE response must purely be the translated content, ready to be saved as the exact raw file.
4. Preserve the frontmatter exactly at the top (between the --- dashes). Only translate the 'title' and 'description' keys if they exist in the frontmatter, leave the others (author, difficulty, etc) exactly as they are.

Translate the following document:

---
${content}
---
`;

    console.log('⏳ Sending to Gemini 2.5 Flash...');
    
    // We use gemini-2.5-flash as it is lightning fast for massive text processing
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let translatedContent = response.text;
    
    // Safety clean up in case the model adds backticks
    if (translatedContent.startsWith('```')) {
       translatedContent = translatedContent.replace(/^```(mdx|md|markdown)?\n/, '').replace(/\n```$/, '');
    }

    // Determine out path (e.g. inject .tr. before .mdx)
    const dir = path.dirname(fullPath);
    const ext = path.extname(fullPath);
    const base = path.basename(fullPath, ext);
    const outPath = path.join(dir, `${base}.${TARGET_LANGUAGE_CODE}${ext}`);

    await fs.writeFile(outPath, translatedContent.trim(), 'utf8');
    
    console.log(`\n✅ Successfully translated and saved to: ${outPath}\n`);

  } catch (error) {
    console.error(`\n❌ Translation Failed:`, error.message);
  }
}

translateMdx();
