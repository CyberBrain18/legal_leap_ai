import { FileText, BookOpen, Brain } from 'lucide-react'

interface FeatureCardProps {
  icon: React.ReactNode
  title: string
  description: string
  badge?: string
}

function FeatureCard({ icon, title, description, badge }: FeatureCardProps) {
  return (
    <div className="group relative bg-white rounded-xl p-7 border border-slate-200 card-lift cursor-default">
      {badge && (
        <span className="absolute top-5 right-5 px-2 py-0.5 rounded text-[10px] font-semibold text-slate-500 bg-slate-100 border border-slate-200">
          {badge}
        </span>
      )}
      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center mb-5 group-hover:bg-blue-100 transition-colors">
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 mb-2 text-base">{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
    </div>
  )
}

const features = [
  {
    icon: <FileText className="w-4.5 h-4.5 text-blue-600" style={{ width: '18px', height: '18px' }} />,
    title: 'Analyze Legal Notices',
    description: 'Understand complex legal notices in plain, simple language. Upload any PDF or image and get a clear breakdown instantly.',
  },
  {
    icon: <BookOpen className="w-4.5 h-4.5 text-blue-600" style={{ width: '18px', height: '18px' }} />,
    title: 'Find Relevant Laws',
    description: 'Automatically identify applicable Bharatiya Nyaya Sanhita (BNS) provisions with detailed supporting references.',
    badge: 'BNS 2023',
  },
  {
    icon: <Brain className="w-4.5 h-4.5 text-blue-600" style={{ width: '18px', height: '18px' }} />,
    title: 'AI Legal Guidance',
    description: 'Receive trustworthy AI-generated legal insights designed to help you understand and navigate your legal documents.',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-28 bg-[#F8FAFC] border-t border-slate-100">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="mb-12 max-w-xl">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-widest mb-3">Features</p>
          <h2 className="text-3xl font-semibold text-slate-900 tracking-tight leading-tight mb-4">
            Everything you need to understand the law
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            LegalLeap AI combines advanced language models with deep Indian legal knowledge to give you clear, actionable insights in seconds.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid md:grid-cols-3 gap-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}
