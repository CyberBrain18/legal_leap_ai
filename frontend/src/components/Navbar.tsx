import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Scale, Menu, X, GitFork } from 'lucide-react'

const navLinks = [
  { label: 'Product', href: '#features' },
  { label: 'Features', href: '#features' },
  { label: 'How it Works', href: '#how-it-works' },
  { label: 'About', href: '#about' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const isWorkspace = location.pathname === '/workspace'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled || isWorkspace
          ? 'bg-white/95 backdrop-blur-sm border-b border-slate-100'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Logo and Nav Links Container */}
        <div className="flex items-center gap-8 md:gap-12">
          {/* Logo */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center">
              <Scale className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <span className="font-semibold text-slate-900 text-base tracking-tight">
              LegalLeap <span className="text-[#0F766E]">AI</span>
            </span>
          </button>

          {/* Desktop nav */}
          {!isWorkspace && (
            <div className="hidden md:flex items-center gap-0.5">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="px-3.5 py-1.5 text-sm text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-50 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="https://github.com/CyberBrain18/legal_leap_ai"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 text-sm text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-50 transition-colors flex items-center gap-1.5"
              >
                <GitFork className="w-3.5 h-3.5" />
                GitHub
              </a>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="flex items-center gap-2">
          {!isWorkspace && (
            <button
              onClick={() => navigate('/workspace')}
              className="hidden md:flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Get Started
            </button>
          )}

          {!isWorkspace && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-md hover:bg-slate-100 transition-colors text-slate-600"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}

          {isWorkspace && (
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 text-slate-600 text-sm hover:bg-slate-50 transition-colors"
            >
              ← Home
            </button>
          )}
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && !isWorkspace && (
        <div className="md:hidden bg-white border-t border-slate-100 px-4 py-3 flex flex-col gap-0.5">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-md transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 border-t border-slate-100 mt-1">
            <button
              onClick={() => { setMenuOpen(false); navigate('/workspace') }}
              className="w-full px-4 py-2.5 rounded-md bg-slate-900 text-white text-sm font-medium text-center"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
