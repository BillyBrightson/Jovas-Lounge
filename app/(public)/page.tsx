'use client';
import { motion } from 'framer-motion';
import { ArrowRight, Music, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image/Video Placeholder */}
        <div className="absolute inset-0 bg-secondary">
          {/* In production, this would be a video or high-quality image */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514362545857-3bc16549766b?q=80&w=1920&auto=format&fit=crop')] bg-cover bg-center opacity-50"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary via-amber-200 to-primary mb-6 drop-shadow-[0_0_25px_rgba(212,175,55,0.3)]">
              JOVAS LOUNGE
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 font-light tracking-wide">
              Where ambiance meets flavor. Experience the ultimate lounge atmosphere.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/menu" className="w-full sm:w-auto px-8 py-3 bg-primary text-primary-foreground text-lg font-semibold rounded-full hover:brightness-110 transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center justify-center">
                View Menu <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link href="/reservations" className="w-full sm:w-auto px-8 py-3 bg-secondary/80 backdrop-blur border border-primary/30 text-primary text-lg font-semibold rounded-full hover:bg-secondary hover:border-primary transition-all flex items-center justify-center">
                Reserve Table
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Live Status Widget */}
        <div className="absolute bottom-10 left-0 right-0 z-20">
          <div className="container mx-auto px-4 flex justify-center">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="bg-secondary/40 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-4 flex items-center space-x-6 mx-4 max-w-xl shadow-2xl"
            >
              <div className="flex flex-col items-center border-r border-white/10 pr-6">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Live Now</span>
                <div className="flex items-center space-x-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  <span className="font-bold text-foreground">Open until 2AM</span>
                </div>
              </div>
              <div className="hidden sm:flex flex-col border-r border-white/10 pr-6">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Vibe Check</span>
                <div className="flex items-center space-x-2 text-primary">
                  <Music className="w-4 h-4" />
                  <span className="font-medium">Chill Hop & Lo-Fi</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Next Event</span>
                <div className="flex items-center space-x-2 text-foreground">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">Friday Night DJ set</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Section (Placeholder) */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-heading font-bold mb-12">Signature Creations</h2>
          {/* Featured items would go here */}
        </div>
      </section>
    </div>
  );
}
