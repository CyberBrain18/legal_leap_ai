import { useNavigate } from 'react-router-dom'
import { ArrowRight, Shield, Scale, CheckCircle } from 'lucide-react'

export default function Hero() {
  const navigate = useNavigate()

  return (
    <section className="relative min-h-screen flex items-center bg-white overflow-hidden pt-14">
      {/* Subtle dot-grid background — top right quadrant only */}
      <div className="absolute top-0 right-0 w-1/2 h-full dot-grid opacity-[0.15] pointer-events-none" />
      {/* Thin horizontal rule at bottom of hero */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-slate-100" />

      <div className="relative max-w-6xl mx-auto px-6 py-28 grid lg:grid-cols-2 gap-20 items-center">
        {/* Left: Text */}
        <div className="space-y-8 max-w-xl">
          {/* Label */}
          <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-600 uppercase tracking-widest">
            <span className="w-4 h-px bg-blue-600 inline-block" />
            AI Legal Intelligence · India
          </div>

          {/* Headline — clean, not oversized */}
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-semibold text-slate-900 leading-tight tracking-tight">
              Understand legal notices
              <br />
              <span className="text-[#0F766E]">with confidence.</span>
            </h1>
            <p className="text-base text-slate-500 leading-relaxed">
              LegalLeap AI helps citizens, lawyers, and businesses understand legal notices using AI-powered analysis and official{' '}
              <span className="font-medium text-slate-700">Bharatiya Nyaya Sanhita (BNS)</span>{' '}
              references — in plain language.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/workspace')}
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#0F766E] text-white text-base font-medium hover:bg-[#0d635c] transition-colors shadow-sm hover:shadow"
            >
              Analyze a Notice
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Trust row */}
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              Privacy-first processing
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              BNS 2023 reference-backed
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle className="w-3.5 h-3.5 text-slate-400" />
              No account required
            </div>
          </div>
        </div>

        {/* Right: Product UI preview card */}
        <div className="hidden lg:flex justify-end relative">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.06)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#0F766E] flex items-center justify-center shadow-sm">
                  <Scale className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 leading-none mb-1">LegalLeap AI</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Document Analysis</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-100/50">
                <CheckCircle className="w-3 h-3 text-emerald-600" />
                <span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wide">Verified</span>
              </div>
            </div>

            {/* Uploaded Document */}
            <div className="px-5 py-3.5 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-xl">📄</div>
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Uploaded Document</div>
                  <div className="text-[13px] font-medium text-slate-900">Police_Notice.pdf</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Status</div>
                <div className="text-[12px] text-emerald-600 font-medium">Analyzed Successfully</div>
              </div>
            </div>

            <div className="p-5 space-y-6 bg-white">
              {/* Summary */}
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Summary</div>
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  This document is a formal summons under Section 316 of the BNS, requiring your appearance at the local station regarding a preliminary inquiry. No immediate arrest warrant is attached, but compliance is mandatory.
                </p>
              </div>

              {/* Detected Legal Sections */}
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Detected Legal Sections</div>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F766E]/10 text-[#0F766E] border border-[#0F766E]/20">BNS Section 316</span>
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F766E]/10 text-[#0F766E] border border-[#0F766E]/20">BNS Section 141</span>
                  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#0F766E]/10 text-[#0F766E] border border-[#0F766E]/20">NI Act Section 138</span>
                </div>
              </div>

              {/* AI Insights */}
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">AI Insights</div>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="text-[13px] text-slate-700">Plain-language explanation</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="text-[13px] text-slate-700">Relevant legal provisions found</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span className="text-[13px] text-slate-700">Next procedural guidance</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Status / Verification */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span className="text-[11px] text-slate-600 font-medium">Grounded using official BNS references</span>
              </div>
              <div className="flex items-center gap-4">
               
                <div className="w-px h-6 bg-slate-200" />
                <div className="text-right">
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
