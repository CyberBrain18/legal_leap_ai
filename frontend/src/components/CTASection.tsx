import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CTASection() {
  const navigate = useNavigate()
  return (
    <section className="py-24 bg-slate-900 border-t border-slate-800">
      <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
        <h2 className="text-3xl font-semibold text-white tracking-tight">
          Ready to understand your legal notice?
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed max-w-lg mx-auto">
          Upload your document and get AI-powered legal insights in under 30 seconds — completely free. No account required.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('/workspace')}
            className="group inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white text-slate-900 text-sm font-medium hover:bg-slate-100 transition-colors"
          >
            Get Started Free
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
          <span className="text-slate-600 text-xs">Privacy-first · BNS reference-backed</span>
        </div>
      </div>
    </section>
  )
}
