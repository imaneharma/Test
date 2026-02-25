'use client';

import { useMemo, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDate } from '@/lib/utils';
import { NewsRecap } from '@/lib/types/company';

interface NewsRecapDisplayProps {
  recaps: NewsRecap[];
}

function decodeHtmlEntities(text: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  return textarea.value;
}

function extractIntroText(recapText: string): [string, string] {
  const introPattern = /^([\s\S]*?)(?=\[TITLE\]|\[SECTION\])/;
  const introMatch = recapText.match(introPattern);

  if (introMatch) {
    const introText = introMatch[1].trim();
    const remainingText = recapText.substring(introMatch[0].length);
    return [introText, remainingText];
  }
  return ['', recapText];
}

function transformRecapTags(recapText: string): string {
  let text = recapText.replace('[CONCLUSION] ', '[CONCLUSION]CONCLUSION[/CONCLUSION]');

  text = text.replace(/\[TITLE\]([\s\S]*?)\[\/TITLE\]/g, '<div class="recap-title">$1</div>');
  text = text.replace(/\s*\[SECTION\]([\s\S]*?)\[\/SECTION\]/g, '<div class="recap-section">$1</div>');
  text = text.replace(/\[EMPHASIS\]([^[]*?)\[\/EMPHASIS\]/g, '<span class="recap-emphasis">$1</span>');
  text = text.replace(/\s*\[CONCLUSION\]([\s\S]*?)\[\/CONCLUSION\]/g, '<div class="recap-conclusion">$1</div>');
  text = text.replace(/\[DATE\]([^[]*?)(?:\:|\[\/DATE\])/g, '<span class="recap-date">$1</span>');
  text = text.replace(/\[SOURCE: ([^\]]*?)\]/g, '<span class="recap-source">Source: $1</span>');
  text = text.replace(/\[LEADERSHIP\]([\s\S]*?)\[\/LEADERSHIP\]/g, '<div class="recap-leadership">$1</div>');
  text = text.replace(/\[MARKET\]([\s\S]*?)\[\/MARKET\]/g, '<div class="recap-market">$1</div>');
  text = text.replace(/\[FIGURE\]\$([^\[]*?)\[\/FIGURE\]/g, '<span class="recap-bold">$$$1</span>');
  text = text.replace(/\[FIGURE\]([^\$][^\[]*?)\[\/FIGURE\]/g, '<span class="recap-bold">$1</span>');
  text = text.replace(/(?:\n\[FIGURE\]|\[)([^[]*?)(?:\[\/FIGURE\]|\])/g, '<span class="recap-figure">$1</span>');

  return text;
}

function formatRecapText(recapText: string): string {
  let text = recapText.replace(/\$/g, '\\$');
  text = text.replace(/\n-/g, '\n•');
  text = text.replace(/\n/g, '<br>');
  text = text.replace(/<br><br>/g, '<div class="recap-divider"></div>');

  return text;
}

function prepareRecap(recap: NewsRecap) {
  const rawText = (recap as any).Recap || (recap as any).recap || '';

  if (!rawText) {
    return {
      introText: '',
      formattedText: '',
      hasContent: false,
    };
  }

  const decoded = decodeHtmlEntities(rawText);
  const [introText, remainingText] = extractIntroText(decoded);
  const transformedText = transformRecapTags(remainingText);
  const formattedText = formatRecapText(transformedText);

  return {
    introText,
    formattedText,
    hasContent: formattedText.trim().length > 0,
  };
}

function buildRecapId(recap: NewsRecap, index: number) {
  return recap.NewsId ? `recap-${recap.NewsId}` : `recap-${index}`;
}

interface RecapPanelProps {
  recap: NewsRecap;
  index: number;
  showHeader?: boolean;
}

function RecapPanel({ recap, index, showHeader = true }: RecapPanelProps) {
  const [showIntro, setShowIntro] = useState(false);
  const { introText, formattedText, hasContent } = useMemo(() => prepareRecap(recap), [recap]);

  if (!hasContent) {
    return <div className="text-center p-4 text-gray-500">Aucun récapitulatif disponible pour cette sélection.</div>;
  }

  const recapDate = (recap as any).RecapDate || (recap as any).recapDate || '';
  const recapLabel = recapDate ? `${formatDate(recapDate)} • Recap ${index + 1}` : `Recap ${index + 1}`;

  return (
    <>
      <style jsx>{`
        .news-recap-scroll {
          /* Fill the available area provided by parent TabsContent and allow scrolling */
          height: 100%;
          max-height: 100%;
          overflow-y: auto;
          margin-bottom: 18px;
          padding-right: 8px;
          display: block;
        }
        .recap-container {
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border-radius: 12px;
          padding: 22px 28px;
          box-shadow: 0 6px 26px rgba(15, 23, 42, 0.06);
          border: 1px solid rgba(0, 0, 0, 0.04);
          margin-bottom: 20px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
          color: #0f172a;
          line-height: 1.6;
        }
        :global(.dark) .recap-container {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .recap-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 0.875rem;
          font-weight: 700;
          color: #0f172a;
          letter-spacing: -0.01em;
        }
        :global(.dark) .recap-header {
          color: #e2e8f0;
        }
        .recap-container :global(.recap-title) {
          color: #0b5fa5;
          font-size: 1.5rem;
          font-weight: 800;
          margin: 24px 0 36px 0;
          text-align: center;
          border-top: 3px solid #2b9be6;
          border-bottom: 3px solid #2b9be6;
          padding: 12px 16px;
          background: linear-gradient(135deg, #eaf6ff 0%, #d6eeff 100%);
          border-radius: 8px;
        }
        :global(.dark) .recap-container :global(.recap-title) {
          color: #60a5fa;
          border-color: #3b82f6;
          background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
        }
        .recap-container :global(.recap-figure) {
          color: #34495e;
          font-size: 1em;
          font-weight: 700;
          margin: 15px 0 10px 0;
          padding-left: 15px;
        }
        :global(.dark) .recap-container :global(.recap-figure) {
          color: #cbd5e1;
        }
        .recap-container :global(.recap-emphasis) {
          color: #34495e;
          font-size: 1em;
          font-weight: 700;
          margin: 15px 0 10px 0;
          padding-left: 15px;
        }
        :global(.dark) .recap-container :global(.recap-emphasis) {
          color: #cbd5e1;
        }
        .recap-container :global(.recap-content-text) {
          color: #0f172a;
          line-height: 1.75;
          font-size: 0.95rem;
          margin: 10px 0;
        }
        :global(.dark) .recap-container :global(.recap-content-text) {
          color: #94a3b8;
        }
        .recap-container :global(.recap-date) {
          color: #4a5568;
          font-weight: 600;
          background-color: #ecf0f1;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.95em;
        }
        :global(.dark) .recap-container :global(.recap-date) {
          color: #e2e8f0;
          background-color: #334155;
        }
        .recap-container :global(.recap-section) {
          color: #01579b;
          font-weight: 700;
          background: linear-gradient(135deg, #e1f5fe 0%, #b3e0ff 100%);
          padding: 3px 8px;
          border-radius: 4px;
          border-left: 3px solid #039be5;
          margin: 45px 0 0 0;
        }
        :global(.dark) .recap-container :global(.recap-section) {
          color: #60a5fa;
          background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
          border-left-color: #3b82f6;
        }
        .recap-container :global(.recap-source) {
          color: #27ae60;
          font-size: 0.9em;
          font-style: italic;
          padding: 2px 6px;
          border-radius: 3px;
        }
        :global(.dark) .recap-container :global(.recap-source) {
          color: #4ade80;
        }
        .recap-container :global(.recap-conclusion) {
          color: #01579b;
          font-size: 1.2em;
          font-weight: 700;
          margin: 15px 0 10px 0;
          text-align: center;
          border-bottom: 2px solid #039be5;
          padding: 15px;
        }
        :global(.dark) .recap-container :global(.recap-conclusion) {
          color: #60a5fa;
          border-bottom-color: #3b82f6;
        }
        .recap-container :global(.recap-bold) {
          color: #2c3e50;
          font-weight: 600;
        }
        :global(.dark) .recap-container :global(.recap-bold) {
          color: #e2e8f0;
        }
        .intro-container {
          position: relative;
          display: inline-block;
          margin-bottom: 15px;
        }
        .intro-toggle {
          background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
          color: white;
          border: none;
          padding: 9px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
          display: inline-block;
          box-shadow: 0 6px 18px rgba(59,130,246,0.12);
          transition: transform 0.12s ease, box-shadow 0.12s ease;
        }
        .intro-toggle:hover {
          background: linear-gradient(135deg, #90caf9 0%, #64b5f6 100%);
        }
        :global(.dark) .intro-toggle {
          background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
        }
        :global(.dark) .intro-toggle:hover {
          background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
        }
        .intro-content {
          font-size: 0.85em;
          color: #666666;
          font-style: italic;
          margin: 10px 0;
          padding: 15px;
          background-color: #f8f9fa;
          border-left: 3px solid #3498db;
          border-radius: 4px;
          line-height: 1.5;
        }
        :global(.dark) .intro-content {
          color: #94a3b8;
          background-color: #1e293b;
          border-left-color: #3b82f6;
        }
      `}</style>

      <div className="news-recap-scroll">
        <div className="recap-container">
          {showHeader && <div className="recap-header">{recapLabel}</div>}
          {introText && (
            <div className="intro-container">
              <button
                className="intro-toggle"
                onClick={() => setShowIntro(!showIntro)}
              >
                {showIntro ? 'Masquer l\'introduction' : 'Afficher l\'introduction'}
              </button>
              {showIntro && <div className="intro-content">{introText}</div>}
            </div>
          )}
          <div dangerouslySetInnerHTML={{ __html: formattedText }} />
        </div>
      </div>
    </>
  );
}

export function NewsRecapDisplay({ recaps }: NewsRecapDisplayProps) {
  if (!recaps || recaps.length === 0) {
    return <div className="text-center p-4 text-gray-500">Aucun récapitulatif disponible.</div>;
  }

  const tabItems = recaps.map((recap, index) => ({
    id: buildRecapId(recap, index),
    label: recaps.length > 1 ? `Recap ${index + 1}` : 'Recap',
  }));

  return (
    <Tabs defaultValue={tabItems[0].id} className="flex h-full flex-col">
      {recaps.length > 1 && (
        <TabsList className="flex-shrink-0 flex-wrap gap-2">
          {tabItems.map((item) => (
            <TabsTrigger key={item.id} value={item.id} className="px-3 py-1 text-xs">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      )}
      <div className="flex-1 overflow-auto">
        {recaps.map((recap, index) => (
          <TabsContent
            key={tabItems[index].id}
            value={tabItems[index].id}
            className="h-full overflow-auto pt-2 data-[state=inactive]:hidden"
          >
            <div className="h-full">
              <RecapPanel recap={recap} index={index} showHeader={recaps.length > 1} />
            </div>
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
