import { Sparkles } from 'lucide-react'

const PROMPTS = [
  'Explain this legal notice',
  'Summarize my FIR',
  'Find relevant BNS provisions',
  'Explain this court notice',
  'What does this section mean?',
  'Is this notice legally valid?',
]

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void
}

export default function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-3 justify-center">
        <Sparkles className="w-3 h-3 text-slate-300" />
        <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Try an example</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onSelect(prompt)}
            className="px-3.5 py-1.5 rounded-full border border-slate-200 bg-white text-slate-600 text-xs font-medium hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}
