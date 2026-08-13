import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'

const STAGES = [
  { id: 1, label: 'Uploading Document' },
  { id: 2, label: 'Reading Document' },
  { id: 3, label: 'Searching Relevant Laws' },
  { id: 4, label: 'Generating AI Insights' },
  { id: 5, label: 'Completed' },
]

/** The stage index driven by real loading progress (0-indexed). */
export type LoadingStage = 0 | 1 | 2 | 3 | 4

interface ProcessingLoaderProps {
  /** Which stage is currently active (driven by Workspace state). */
  stage: LoadingStage
  onComplete: () => void
}

export default function ProcessingLoader({ stage, onComplete }: ProcessingLoaderProps) {
  const [currentStage, setCurrentStage] = useState<number>(stage)

  // Sync real stage from parent
  useEffect(() => {
    setCurrentStage(stage)
  }, [stage])

  // When we reach the last stage (4 = Completed), notify parent after a brief pause
  useEffect(() => {
    if (currentStage >= STAGES.length - 1) {
      const timer = setTimeout(onComplete, 600)
      return () => clearTimeout(timer)
    }
  }, [currentStage, onComplete])

  const progress = Math.round((currentStage / (STAGES.length - 1)) * 100)

  return (
    <div className="fixed inset-0 bg-white/90 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="w-full max-w-xs bg-white rounded-2xl border border-slate-200 shadow-lg p-7">
        {/* Stage label */}
        <div className="mb-6">
          <p className="text-xs text-slate-400 font-medium mb-1.5">Analyzing your document</p>
          <p className="text-sm font-medium text-slate-800 slide-in" key={currentStage}>
            {STAGES[currentStage]?.label}…
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="h-1 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-slate-400">Processing</span>
            <span className="text-[10px] text-blue-600 font-medium">{progress}%</span>
          </div>
        </div>

        {/* Stage list */}
        <div className="space-y-1.5">
          {STAGES.map((s, idx) => {
            const isDone = idx < currentStage
            const isCurrent = idx === currentStage
            return (
              <div
                key={s.id}
                className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg transition-colors ${
                  isCurrent ? 'bg-blue-50' : ''
                }`}
              >
                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                  isDone
                    ? 'bg-green-500'
                    : isCurrent
                    ? 'bg-blue-600'
                    : 'bg-slate-200'
                }`}>
                  {isDone ? (
                    <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                  ) : isCurrent ? (
                    <div className="w-1.5 h-1.5 rounded-full bg-white pulse-slow" />
                  ) : null}
                </div>
                <span className={`text-xs ${
                  isCurrent ? 'text-blue-700 font-medium' : isDone ? 'text-slate-500' : 'text-slate-300'
                }`}>
                  {s.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
