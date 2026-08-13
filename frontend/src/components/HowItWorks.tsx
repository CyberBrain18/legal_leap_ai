import { Upload, ScanText, Search, BrainCircuit, FileCheck } from 'lucide-react'

const steps = [
  {
    icon: <Upload className="w-4 h-4 text-slate-500" />,
    label: 'Upload Notice',
    description: 'Upload your legal document as PDF or image',
  },
  {
    icon: <ScanText className="w-4 h-4 text-slate-500" />,
    label: 'Extract Information',
    description: 'AI extracts key legal terms and parties',
  },
  {
    icon: <Search className="w-4 h-4 text-slate-500" />,
    label: 'Search Legal Knowledge',
    description: 'Cross-references BNS and relevant statutes',
  },
  {
    icon: <BrainCircuit className="w-4 h-4 text-slate-500" />,
    label: 'AI Analysis',
    description: 'Language model generates deep analysis',
  },
  {
    icon: <FileCheck className="w-4 h-4 text-slate-500" />,
    label: 'Legal Insights',
    description: 'Plain-language insights with law references',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 bg-white border-t border-slate-100">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-14 max-w-xl">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">How It Works</p>
          <h2 className="text-3xl font-semibold text-slate-900 tracking-tight leading-tight">
            From upload to legal clarity in seconds
          </h2>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Connector line — desktop */}
          <div className="hidden lg:block absolute top-[22px] left-[calc(10%+20px)] right-[calc(10%+20px)] h-px bg-slate-200 z-0" />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative z-10">
            {steps.map((step, idx) => (
              <div key={step.label} className="flex flex-col items-center text-center gap-3">
                {/* Icon circle */}
                <div className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                  {step.icon}
                </div>

                <div className="space-y-1">
                  <p className="font-medium text-slate-800 text-sm">{step.label}</p>
                  <p className="text-slate-400 text-xs leading-relaxed">{step.description}</p>
                </div>

                {/* Arrow for mobile */}
                {idx < steps.length - 1 && (
                  <div className="lg:hidden text-slate-300 text-sm">↓</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
