const CARDS = [
  {
    label: 'Explainable AI',
    description: 'Every conclusion comes with a transparent reasoning chain you can verify.',
  },
  {
    label: 'Reference-backed Responses',
    description: 'All insights cite official BNS sections and legal statutes for accuracy.',
  },
  {
    label: 'Simple Language',
    description: 'Complex legalese converted to plain, easy-to-understand explanations.',
  },
  {
    label: 'Built for Indian Laws',
    description: 'Deep knowledge of the Bharatiya Nyaya Sanhita, 2023 and Indian jurisprudence.',
  },
  {
    label: 'Secure Processing',
    description: 'Documents are processed with privacy-first principles and never stored.',
  },
  {
    label: 'Modern AI Technology',
    description: 'Powered by state-of-the-art large language models and vector search.',
  },
]

export default function WhyLegalLeap() {
  return (
    <section className="py-28 bg-[#F8FAFC] border-t border-slate-100">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-12 max-w-xl">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">Why LegalLeap</p>
          <h2 className="text-3xl font-semibold text-slate-900 tracking-tight leading-tight">
            Built for legal clarity
          </h2>
          <p className="text-slate-500 text-sm mt-3 leading-relaxed">
            Six reasons LegalLeap AI stands apart from traditional legal tools.
          </p>
        </div>

        {/* Grid — clean white cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CARDS.map((card, idx) => (
            <div
              key={card.label}
              className="p-6 rounded-xl bg-white border border-slate-200 card-lift"
            >
              <div className="text-xs font-medium text-slate-400 mb-2">0{idx + 1}</div>
              <h3 className="font-medium text-slate-900 mb-1.5">{card.label}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{card.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
