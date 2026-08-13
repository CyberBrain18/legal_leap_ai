import { Scale, GitFork, BookOpen, Users } from 'lucide-react'

const footerLinks = [
  { icon: <GitFork className="w-3.5 h-3.5" />, label: 'GitHub', href: 'https://github.com' },
  { icon: <Users className="w-3.5 h-3.5" />, label: 'Project Team', href: '#about' },
  { icon: <BookOpen className="w-3.5 h-3.5" />, label: 'Documentation', href: '#' },
]

export default function Footer() {
  return (
    <footer id="about" className="bg-slate-900 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Brand */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center">
                <Scale className="w-3.5 h-3.5 text-white" strokeWidth={2} />
              </div>
              <span className="font-semibold text-white text-sm tracking-tight">
                LegalLeap AI
              </span>
            </div>
            <p className="text-slate-500 text-xs max-w-xs leading-relaxed">
              AI-powered legal intelligence for citizens, lawyers, and businesses in India.
            </p>
          </div>

          {/* Links */}
          <div className="flex items-center gap-5">
            {footerLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-xs transition-colors"
              >
                {link.icon}
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>© 2026 LegalLeap AI — Final Year Project</p>
          <p>Built with <span className="text-slate-500">Bharatiya Nyaya Sanhita (BNS)</span> references</p>
        </div>
      </div>
    </footer>
  )
}
