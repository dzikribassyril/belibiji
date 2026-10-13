"use client";

import React from 'react';

interface ArticleContentRendererProps {
  content: string;
}

// Helper to parse inline markdown (bold **text**, italic *text*)
function renderFormattedInlineText(text: string): React.ReactNode {
  // Regex to split by bold **text** or italic *text*
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-gray-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-green-800 dark:text-green-300 font-medium">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export default function ArticleContentRenderer({ content }: ArticleContentRendererProps) {
  if (!content) return null;

  // Split by double newline or sections
  const rawSections = content.split(/\n\s*\n/);

  return (
    <div className="space-y-6 text-gray-700 dark:text-gray-300 leading-relaxed text-base">
      {rawSections.map((section, sIdx) => {
        const trimmed = section.trim();
        if (!trimmed) return null;

        // Check if section starts with ### heading
        if (trimmed.startsWith('###')) {
          const lines = trimmed.split('\n');
          const headingLine = lines[0].replace(/^###\s*/, '').trim();
          const restLines = lines.slice(1);

          // Extract optional numbering if format is "1. Title"
          const numberMatch = headingLine.match(/^(\d+)\.\s*(.*)$/);
          const sectionNumber = numberMatch ? numberMatch[1] : null;
          const sectionTitle = numberMatch ? numberMatch[2] : headingLine;

          return (
            <div
              key={sIdx}
              className="bg-gray-50/70 dark:bg-gray-800/60 rounded-2xl p-5 md:p-6 border border-gray-100 dark:border-gray-700/80 transition-all hover:border-green-200 dark:hover:border-green-800/50 my-4"
            >
              {/* Modern Header */}
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-200/60 dark:border-gray-700/60">
                {sectionNumber ? (
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-green-500 to-emerald-400 text-white font-black text-sm flex items-center justify-center shadow-sm shrink-0">
                    {sectionNumber}
                  </span>
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 shrink-0"></span>
                )}
                <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white tracking-tight">
                  {renderFormattedInlineText(sectionTitle)}
                </h3>
              </div>

              {/* Subcontent of section */}
              {restLines.length > 0 && (
                <div className="space-y-3">
                  {renderSublines(restLines)}
                </div>
              )}
            </div>
          );
        }

        // Check if section is a list
        const lines = trimmed.split('\n');
        const isList = lines.every((l) => l.trim().startsWith('-') || l.trim().startsWith('*'));

        if (isList) {
          return (
            <ul key={sIdx} className="space-y-2.5 my-3 pl-1">
              {lines.map((line, lIdx) => {
                const itemText = line.replace(/^[-*]\s*/, '').trim();
                return (
                  <li key={lIdx} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-green-500 dark:bg-green-400 mt-2 shrink-0 shadow-xs"></span>
                    <div className="text-gray-700 dark:text-gray-300">
                      {renderFormattedInlineText(itemText)}
                    </div>
                  </li>
                );
              })}
            </ul>
          );
        }

        // Regular paragraph
        return (
          <p key={sIdx} className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
            {renderFormattedInlineText(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderSublines(lines: string[]): React.ReactNode {
  return lines.map((line, idx) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return null;

    if (trimmedLine.startsWith('-') || trimmedLine.startsWith('*')) {
      const itemText = trimmedLine.replace(/^[-*]\s*/, '').trim();
      return (
        <div key={idx} className="flex items-start gap-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 mt-2 shrink-0"></span>
          <div className="text-sm md:text-base text-gray-700 dark:text-gray-300">
            {renderFormattedInlineText(itemText)}
          </div>
        </div>
      );
    }

    return (
      <p key={idx} className="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed mb-2">
        {renderFormattedInlineText(trimmedLine)}
      </p>
    );
  });
}
