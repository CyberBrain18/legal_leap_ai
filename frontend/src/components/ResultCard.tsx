import { CheckCircle, AlertCircle, Clock, BookOpen, Lightbulb, Navigation, FileText, ChevronRight, RefreshCw } from 'lucide-react'
import type { SummaryResult } from '../services/api'

interface ResultCardProps {
  result: SummaryResult
  onRetry?: () => void
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
    </div>
  )
}

export default function ResultCard({ result, onRetry }: ResultCardProps) {
  const { summary, answer, references } = result

  // Decide what to show as the primary text block
  const primaryText = answer && answer !== summary ? answer : summary

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Card header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900">Legal Analysis Complete</h3>
          <p className="text-xs text-slate-400 mt-0.5">Powered by LegalLeap AI · BNS References Included</p>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span className="text-xs text-slate-500 font-medium">Verified</span>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Summary */}
        {summary && (
          <div>
            <SectionHeader
              icon={<FileText className="w-3.5 h-3.5 text-slate-500" />}
              title="Summary"
            />
            <div className="section-border">
              <p className="text-sm text-slate-600 leading-relaxed">{summary}</p>
            </div>
          </div>
        )}

        {/* AI Explanation / Answer — show only if it differs from the summary */}
        {answer && answer !== summary && (
          <>
            <div className="border-t border-slate-100" />
            <div>
              <SectionHeader
                icon={<Lightbulb className="w-3.5 h-3.5 text-slate-500" />}
                title="AI Explanation"
              />
              <div className="section-border">
                <p className="text-sm text-slate-600 leading-relaxed">{primaryText}</p>
              </div>
            </div>
          </>
        )}

        {/* Detected Legal Sections — parsed from summary text */}
        {parseSections(summary).length > 0 && (
          <>
            <div className="border-t border-slate-100" />
            <div>
              <SectionHeader
                icon={<AlertCircle className="w-3.5 h-3.5 text-slate-500" />}
                title="Detected Legal Sections"
              />
              <div className="section-border space-y-2">
                {parseSections(summary).map((section, idx) => (
                  <div key={idx} className="flex items-start gap-3 py-2">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300 flex-shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-mono font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                          {section.code}
                        </span>
                        {section.title && (
                          <span className="text-xs text-slate-600">{section.title}</span>
                        )}
                      </div>
                      {section.description && (
                        <p className="text-xs text-slate-400 leading-relaxed">{section.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* BNS Provisions — parsed from summary text */}
        {parseBnsProvisions(summary).length > 0 && (
          <>
            <div className="border-t border-slate-100" />
            <div>
              <SectionHeader
                icon={<BookOpen className="w-3.5 h-3.5 text-slate-500" />}
                title="Relevant BNS Provisions"
              />
              <div className="section-border space-y-3">
                {parseBnsProvisions(summary).map((p, idx) => (
                  <div key={idx} className="border border-slate-100 rounded-lg p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                          {p.provision}
                        </span>
                        {p.title && (
                          <span className="text-xs text-slate-600 font-medium">{p.title}</span>
                        )}
                      </div>
                    </div>
                    {p.description && (
                      <p className="text-xs text-slate-500 leading-relaxed">{p.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* References */}
        {references && references.length > 0 && (
          <>
            <div className="border-t border-slate-100" />
            <div>
              <SectionHeader
                icon={<FileText className="w-3.5 h-3.5 text-slate-500" />}
                title="References"
              />
              <div className="section-border space-y-1.5">
                {references.map((ref, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-slate-300 text-xs mt-0.5">–</span>
                    <p className="text-xs text-slate-500">{ref}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Disclaimer */}
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-100">
          <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 leading-relaxed">
            <span className="font-semibold">Disclaimer:</span> This analysis is AI-generated for informational purposes only and does not constitute legal advice. Please consult a qualified advocate for your specific situation.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors">
            <Navigation className="w-3.5 h-3.5" />
            Find a Lawyer
          </button>
          <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors">
            Download Report
          </button>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Parsing helpers — extract structured data from raw LLM text
// ---------------------------------------------------------------------------

interface ParsedSection {
  code: string
  title?: string
  description?: string
}

function parseSections(text: string): ParsedSection[] {
  if (!text) return []
  const results: ParsedSection[] = []
  // Match patterns like "Section 138", "IPC §302", "NI Act §138", "BNS §316"
  const sectionRegex = /\b(?:Section|§)\s*(\d+(?:\(\d+\))?)\b/gi
  const seen = new Set<string>()
  let match: RegExpExecArray | null
  while ((match = sectionRegex.exec(text)) !== null) {
    const code = `§${match[1]}`
    if (!seen.has(code)) {
      seen.add(code)
      results.push({ code })
    }
  }
  return results.slice(0, 4)
}

interface ParsedBnsProvision {
  provision: string
  title?: string
  description?: string
}

function parseBnsProvisions(text: string): ParsedBnsProvision[] {
  if (!text) return []
  const results: ParsedBnsProvision[] = []
  // Match patterns like "BNS §316", "BNS Section 302", "BNS 406"
  const bnsRegex = /\bBNS\s*(?:Section\s*|§\s*)?(\d+(?:\(\d+\))?)\b/gi
  const seen = new Set<string>()
  let match: RegExpExecArray | null
  while ((match = bnsRegex.exec(text)) !== null) {
    const provision = `BNS §${match[1]}`
    if (!seen.has(provision)) {
      seen.add(provision)
      results.push({ provision })
    }
  }
  return results.slice(0, 3)
}
