import { useState, useEffect, useRef, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChevronDown, FileText, Scale as ScaleIcon, BookOpen } from 'lucide-react'
import type { SummaryResult } from '../services/api'

// ---------------------------------------------------------------------------
// Accordion — collapsible section for document analysis extras
// ---------------------------------------------------------------------------

function Accordion({
  icon,
  title,
  children,
  defaultOpen = false,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="accordion-wrapper">
      <button
        onClick={() => setOpen((o) => !o)}
        className="accordion-trigger"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span>{title}</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && <div className="accordion-content">{children}</div>}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Typewriter — reveals text character-by-character
// ---------------------------------------------------------------------------

function useTypewriter(text: string, speed: number = 8) {
  const [displayed, setDisplayed] = useState('')
  const [isDone, setIsDone] = useState(false)
  const indexRef = useRef(0)

  useEffect(() => {
    setDisplayed('')
    setIsDone(false)
    indexRef.current = 0

    if (!text) {
      setIsDone(true)
      return
    }

    const interval = setInterval(() => {
      // Reveal in chunks of 2-4 characters for speed
      const chunkSize = Math.min(3, text.length - indexRef.current)
      if (chunkSize <= 0) {
        setIsDone(true)
        clearInterval(interval)
        return
      }
      indexRef.current += chunkSize
      setDisplayed(text.slice(0, indexRef.current))

      if (indexRef.current >= text.length) {
        setIsDone(true)
        clearInterval(interval)
      }
    }, speed)

    return () => clearInterval(interval)
  }, [text, speed])

  return { displayed, isDone }
}

// ---------------------------------------------------------------------------
// Markdown renderer with custom styles
// ---------------------------------------------------------------------------

function MarkdownBody({ content }: { content: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-lg font-semibold text-slate-900 mt-4 mb-2 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-semibold text-slate-800 mt-3 mb-1.5 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold text-slate-800 mt-3 mb-1 first:mt-0">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-sm text-slate-700 leading-relaxed mb-2.5 last:mb-0">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="text-sm text-slate-700 leading-relaxed mb-2.5 pl-4 space-y-1 list-disc marker:text-slate-300">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm text-slate-700 leading-relaxed mb-2.5 pl-4 space-y-1 list-decimal marker:text-slate-400">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-900">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-slate-600">{children}</em>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.includes('language-')
            if (isBlock) {
              return (
                <code className="block bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-700 overflow-x-auto my-2">
                  {children}
                </code>
              )
            }
            return (
              <code className="bg-slate-100 text-slate-700 text-xs font-mono px-1.5 py-0.5 rounded">
                {children}
              </code>
            )
          },
          pre: ({ children }) => <pre className="my-2">{children}</pre>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-slate-200 pl-3 my-2 text-sm text-slate-500 italic">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 underline decoration-blue-200 underline-offset-2"
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-3 border-slate-100" />,
          table: ({ children }) => (
            <div className="overflow-x-auto my-2">
              <table className="min-w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="bg-slate-50 text-left px-3 py-1.5 text-slate-600 font-semibold border-b border-slate-200">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-1.5 text-slate-700 border-b border-slate-100">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main AssistantMessage component
// ---------------------------------------------------------------------------

interface AssistantMessageProps {
  result?: SummaryResult
  content: string
  isError?: boolean
  /** Set to true to enable typing animation */
  animate?: boolean
}

export default function AssistantMessage({
  result,
  content,
  isError,
  animate = true,
}: AssistantMessageProps) {
  // Determine the primary text to show
  const primaryText = result?.summary ?? content

  // Typewriter for the main text
  const { displayed, isDone } = useTypewriter(
    animate ? primaryText : '',
    6,
  )

  const textToRender = animate ? displayed : primaryText

  // Extract extra sections from the result (for document uploads)
  const hasExtras = result && (result.answer || result.references?.length)

  // Parse BNS/IPC sections from the summary text
  const legalSections = useMemo(() => {
    if (!result?.summary) return []
    const sections: { code: string; context: string }[] = []
    const seen = new Set<string>()
    // Match BNS §xxx, IPC Section xxx, Section xxx
    const regex = /\b(?:BNS\s*(?:Section\s*|§\s*)?|IPC\s*(?:Section\s*|§\s*)?|Section\s+)(\d+(?:\(\d+\))?)\b/gi
    let match: RegExpExecArray | null
    while ((match = regex.exec(result.summary)) !== null) {
      const code = match[1]
      if (!seen.has(code)) {
        seen.add(code)
        // Get surrounding context (30 chars each side)
        const start = Math.max(0, match.index - 40)
        const end = Math.min(result.summary.length, match.index + match[0].length + 40)
        sections.push({
          code: match[0].trim(),
          context: '…' + result.summary.slice(start, end).trim() + '…',
        })
      }
    }
    return sections.slice(0, 5)
  }, [result?.summary])

  if (isError) {
    return (
      <div className="flex items-start gap-2 px-1">
        <div className="text-sm text-red-600 leading-relaxed">
          {content}
        </div>
      </div>
    )
  }

  return (
    <div className="assistant-message-content">
      {/* Main response rendered as markdown */}
      <MarkdownBody content={textToRender} />

      {/* Blinking cursor while typing */}
      {animate && !isDone && (
        <span className="typing-cursor" />
      )}

      {/* Collapsible extras for document analysis (only shown after typing finishes) */}
      {isDone && hasExtras && result?.answer && result.answer !== result.summary && (
        <Accordion
          icon={<FileText className="w-3.5 h-3.5 text-slate-400" />}
          title="Document Summary"
          defaultOpen={false}
        >
          <MarkdownBody content={result.answer} />
        </Accordion>
      )}

      {isDone && legalSections.length > 0 && (
        <Accordion
          icon={<ScaleIcon className="w-3.5 h-3.5 text-slate-400" />}
          title={`Relevant Legal Sections (${legalSections.length})`}
          defaultOpen={false}
        >
          <div className="space-y-1.5">
            {legalSections.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded whitespace-nowrap">
                  {s.code}
                </span>
                <span className="text-xs text-slate-500 leading-relaxed">
                  {s.context}
                </span>
              </div>
            ))}
          </div>
        </Accordion>
      )}

      {isDone && result?.references && result.references.length > 0 && (
        <Accordion
          icon={<BookOpen className="w-3.5 h-3.5 text-slate-400" />}
          title={`References (${result.references.length})`}
          defaultOpen={false}
        >
          <div className="space-y-1">
            {result.references.map((ref, i) => (
              <p key={i} className="text-xs text-slate-500 leading-relaxed">
                – {ref}
              </p>
            ))}
          </div>
        </Accordion>
      )}
    </div>
  )
}
