import { getGuide, getGameBySlug } from '@/lib/mdx';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import DynamicGuideViewer from '@/components/DynamicGuideViewer';
import Link from 'next/link';

const components = {
  h1: (props) => <h1 className="text-4xl font-extrabold text-white mt-8 mb-4 border-b border-gray-800 pb-2" {...props} />,
  h2: (props) => <h2 className="text-3xl font-bold text-gray-100 mt-8 mb-4 border-b border-gray-800 pb-2" {...props} />,
  h3: (props) => <h3 className="text-2xl font-semibold text-gray-200 mt-6 mb-3" {...props} />,
  p: (props) => <p className="text-gray-300 leading-relaxed mb-6 text-lg" {...props} />,
  ul: (props) => <ul className="list-disc pl-6 mb-6 text-gray-300 space-y-2" {...props} />,
  ol: (props) => <ol className="list-decimal pl-6 mb-6 text-gray-300 space-y-2" {...props} />,
  li: (props) => <li {...props} />,
  a: (props) => <a className="text-purple-400 hover:text-purple-300 underline underline-offset-4" {...props} />,
  blockquote: (props) => <blockquote className="border-l-4 border-purple-500 pl-4 italic text-gray-400 mb-6 bg-gray-900/50 py-2 pr-4 rounded-r" {...props} />,
  strong: (props) => <strong className="font-bold text-white" {...props} />,
  code: (props) => <code className="bg-gray-800 text-purple-300 px-1 py-0.5 rounded font-mono text-sm break-words" {...props} />,
  // eslint-disable-next-line @next/next/no-img-element
  img: (props) => <img referrerPolicy="no-referrer" className="max-w-full h-auto rounded-lg shadow-lg my-8 border border-gray-800 bg-gray-900" {...props} />,
  table: (props) => <div className="overflow-x-auto my-8"><table className="min-w-full divide-y divide-gray-800 border border-gray-800 rounded-lg" {...props} /></div>,
  th: (props) => <th className="px-4 py-3 bg-gray-900/50 text-left text-sm font-semibold text-gray-200" {...props} />,
  td: (props) => <td className="px-4 py-3 text-sm text-gray-300 border-t border-gray-800" {...props} />,
  tr: (props) => <tr className="hover:bg-gray-800/30 transition-colors" {...props} />,
};

export default async function GuidePage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const lang = resolvedSearchParams?.lang || 'en';
  
  const guide = getGuide(resolvedParams.gameSlug, resolvedParams.guideSlug, lang);
  const game = getGameBySlug(resolvedParams.gameSlug);

  if (!guide || !game) {
    notFound();
  }

  const parts = guide.content.split(/\n(?=### |## )/);
  const intro = parts[0];
  
  const sectionsData = parts.slice(1).map(part => {
    const titleMatch = part.match(/^(?:###|##)\s+(.*)/);
    const title = titleMatch ? titleMatch[1].replace(/\*\*/g, '').trim() : 'Section';
    
    const lines = part.split('\n');
    let meta = '';
    let steps = [];
    let contentLines = [];
    let inCodeBlock = false;
    
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (line.startsWith('```')) {
            inCodeBlock = !inCodeBlock;
        }
        
        if (line.startsWith('**Level**:')) {
            meta = line.replace(/\*\*/g, '');
            // Do not add meta line to content, we will render it natively
            continue;
        }
        
        if (!inCodeBlock && /^\d+\.\s+/.test(line)) {
            // Check if this looks like a generic numbered list and not the Fextralife "Quick Reference" structure
            // Or if there's only a single number, it might be a stat recommendation like "1. Vigor: 40"
            const isShortStatLine = line.length < 50 && line.includes(':');
            if (!isShortStatLine) {
                 steps.push(line.replace(/^\d+\.\s*/, '').replace(/\*\*/g, '').trim());
                 continue;
            }
        }
        
        contentLines.push(lines[i]);
    }

    if (steps.length === 0) {
        steps = [title];
    }
    
    return {
      title,
      meta,
      steps,
      content: contentLines.join('\n').trim()
    };
  });

  const introNode = <MDXRemote source={intro} components={components} />;
  
  const sections = sectionsData.map(sec => ({
    title: sec.title,
    meta: sec.meta,
    steps: sec.steps,
    rawContent: sec.content || '',
    contentNode: sec.content ? <MDXRemote source={sec.content} components={components} /> : null
  }));

  return <DynamicGuideViewer introNode={introNode} sections={sections} game={game} guide={guide} rawGuideContent={guide.content} />;
}
