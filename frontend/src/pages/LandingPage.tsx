import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Features from '../components/Features'
import HowItWorks from '../components/HowItWorks'
import WhyLegalLeap from '../components/WhyLegalLeap'
import CTASection from '../components/CTASection'
import Footer from '../components/Footer'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFBFC]">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <WhyLegalLeap />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
