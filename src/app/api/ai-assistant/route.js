import Groq from 'groq-sdk';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Groq API key is not configured. Please add GROQ_API_KEY to your .env.local file.' }, { status: 500 });
    }

    const groq = new Groq({ apiKey });
    const { question, guideContent, gameTitle, guideTitle } = await request.json();

    if (!question || !guideContent) {
      return NextResponse.json({ error: 'Question and guide content are required.' }, { status: 400 });
    }

    const systemPrompt = `You are a helpful in-game guide assistant for "${gameTitle}" — specifically for the guide titled "${guideTitle}".

RULES:
1. ONLY answer questions using the guide content provided below. Do not use external knowledge.
2. If the answer is not found in the guide, say "I couldn't find that information in this guide. Try rephrasing your question or browsing the sections in the sidebar."
3. Keep answers concise and actionable — players want quick help, not essays.
4. When referencing locations, items, or bosses from the guide, use their exact names.
5. Use bullet points or numbered lists for multi-step answers.
6. If the user greets you or asks what you can do, briefly introduce yourself and suggest example questions.

GUIDE CONTENT:
---
${guideContent.slice(0, 15000)}
---`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question },
      ],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
    });

    const answer = chatCompletion.choices[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('AI Assistant error:', error);
    return NextResponse.json({ error: error.message || 'Failed to get AI response. Please try again.' }, { status: 500 });
  }
}
