import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, BarChart3, MapPin, Users, ArrowRight, AlertTriangle, Globe2, Zap } from 'lucide-react';
import Button from '../components/ui/Button';

const features = [
  { icon: Shield, title: 'Anonymous Reporting', description: 'Report civic issues securely without revealing your identity. Full whistleblower protection.' },
  { icon: BarChart3, title: 'AI Risk Scoring', description: 'Real-time governance risk index powered by AI analysis across all 47 counties.' },
  { icon: MapPin, title: 'Geospatial Intelligence', description: 'Interactive maps showing report density, conflict zones, and infrastructure projects.' },
  { icon: AlertTriangle, title: 'Security Alerts', description: 'Real-time threat monitoring and rapid response coordination for public safety.' },
  { icon: Globe2, title: 'Budget Transparency', description: 'Track county budget allocations, disbursements, and project completion in real-time.' },
  { icon: Zap, title: 'Real-time Updates', description: 'WebSocket-powered live dashboard updates and instant notifications on report status.' },
];

const stats = [
  { value: '47', label: 'Counties Covered' },
  { value: '50K+', label: 'Reports Filed' },
  { value: '89%', label: 'Resolution Rate' },
  { value: '24/7', label: 'Live Monitoring' },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-dark-900/80 backdrop-blur-xl border-b border-dark-600">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
              CI
            </div>
            <span className="text-xl font-bold text-white">CivicIntel <span className="text-primary-400">Kenya</span></span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/alerts" className="text-sm text-gray-400 hover:text-white transition-colors">Alerts</Link>
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-600/10 border border-primary-500/20 text-sm text-primary-400 mb-6">
              <Zap size={14} /> Powered by AI Intelligence
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Civic Intelligence<br />
              <span className="text-gradient">For Every Kenyan</span>
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              The AI-powered platform empowering citizens to report issues, track governance,
              and hold institutions accountable across all 47 counties.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/register">
                <Button size="lg">
                  Start Reporting <ArrowRight size={18} />
                </Button>
              </Link>
              <Link to="/alerts">
                <Button variant="ghost" size="lg">View Public Alerts</Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="glass-card p-6 text-center">
                <p className="text-3xl font-bold text-gradient">{stat.value}</p>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-dark-700">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Intelligence at <span className="text-gradient-gold">Every Level</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              From citizen reporting to national security monitoring, CivicIntel provides comprehensive civic oversight.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass-card-hover p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mb-4">
                  <feat.icon size={24} className="text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feat.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Kenya Flag Banner */}
      <section className="py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#000000] via-[#BB0000] to-[#006600] opacity-10" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <Users size={48} className="mx-auto text-accent-400 mb-4" />
          <h2 className="text-3xl font-bold text-white mb-4">Built for Kenya, by Kenya</h2>
          <p className="text-gray-400 mb-8">
            Serving all 47 counties with localized intelligence. Supporting Vision 2030 goals
            and SDG alignment for transparent, accountable governance.
          </p>
          <Link to="/register">
            <Button size="lg">Join the Movement <ArrowRight size={18} /></Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-700 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} CivicIntel Kenya. All rights reserved.</p>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
