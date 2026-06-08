import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Features } from "@/components/Features";
import { Sparkles, X, CodeXml, UserRound } from "lucide-react";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-md-surface text-md-on-surface selection:bg-md-secondary-container selection:text-md-on-secondary-container">
      <Navbar />
      <Hero />
      <Features />
      
      {/* CTA Section */}
      <section className="py-24 px-6 max-w-5xl mx-auto text-center">
        <div className="relative p-12 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-md-surface-container-low to-md-surface-container-lowest border border-md-outline-variant/30 ambient-shadow">
          <div className="relative z-10 flex flex-col items-center gap-6">
            <h2 className="text-4xl md:text-5xl font-black font-outfit text-md-primary uppercase tracking-tighter">Ready to Scale Your Freelancing?</h2>
            <p className="text-md-on-surface-variant max-w-xl text-lg font-medium">
              Join 10,000+ modern professionals who are growing their businesses with FreloPro. Start your 14-day free trial today.
            </p>
            <Link href="/auth" className="px-10 py-5 text-sm uppercase tracking-widest font-black transition-all rounded-full bg-md-primary text-md-on-primary hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-md-primary/20">
              Get Started for Free
            </Link>
          </div>
          <div className="absolute top-0 right-0 w-1/3 h-full opacity-5 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-md-outline-variant/30 bg-md-surface-container-low mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="p-2 transition-colors rounded-lg bg-md-primary/10 group-hover:bg-md-primary/20">
              <Sparkles className="w-5 h-5 text-md-primary" />
            </div>
            <span className="text-lg font-black tracking-tighter uppercase font-outfit text-md-primary">
              FreloPro
            </span>
          </div>

          <div className="flex items-center gap-8 text-[10px] uppercase tracking-widest font-bold text-md-on-surface-variant/60">
            <a href="#" className="hover:text-md-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-md-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-md-primary transition-colors">Cookies</a>
          </div>

          <div className="flex items-center gap-4">
            <a href="#" className="p-2 hover:bg-md-surface-container-highest rounded-lg transition-colors text-md-on-surface-variant/50 hover:text-md-primary">
              <X className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 hover:bg-md-surface-container-highest rounded-lg transition-colors text-md-on-surface-variant/50 hover:text-md-primary">
              <CodeXml className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 hover:bg-md-surface-container-highest rounded-lg transition-colors text-md-on-surface-variant/50 hover:text-md-primary">
              <UserRound className="w-5 h-5" />
            </a>
          </div>
        </div>
        <div className="mt-8 text-center text-[10px] tracking-widest uppercase font-black text-md-on-surface-variant/30">
          © {new Date().getFullYear()} FreloPro Inc. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
