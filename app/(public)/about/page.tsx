'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';

export default function AboutPage() {
    return (
        <div className="min-h-screen pb-20">
            <div className="bg-secondary py-16 border-b border-border">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-6xl font-heading font-bold text-primary mb-4">Our Story</h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                        More than just a lounge. A destination for those who appreciate the finer things.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-16">
                <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="prose prose-invert prose-lg"
                    >
                        <h2 className="text-3xl font-heading font-bold text-primary mb-6">The Jovas Experience</h2>
                        <p className="text-muted-foreground leading-relaxed mb-6">
                            Established in 2024, Jovas Lounge was born from a desire to create a sanctuary where modern sophistication meets timeless hospitality. We believed that the city needed a space that wasn't just about loud music or expensive drinks, but about the *feeling* of being somewhere special.
                        </p>
                        <p className="text-muted-foreground leading-relaxed">
                            Our design philosophy blends dark, moody aesthetics with warm, inviting gold accents—creating an atmosphere that is both intimate and electric. Whether you're here for a pre-game drink, a romantic date, or a late-night vibe session, Jovas sets the perfect stage.
                        </p>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl border border-primary/20 bg-secondary"
                    >
                        {/* Placeholder for lounge interior image */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-black to-transparent z-10"></div>
                        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                            [Lounge Interior Photo]
                        </div>
                    </motion.div>
                </div>

                <div className="mb-24">
                    <h2 className="text-3xl font-heading font-bold text-primary mb-12 text-center">The Vibe</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[1, 2, 3].map((item) => (
                            <motion.div
                                key={item}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: item * 0.1 }}
                                className="relative h-80 rounded-2xl overflow-hidden group"
                            >
                                <div className="w-full h-full bg-secondary border border-border flex items-center justify-center text-muted-foreground transition-transform duration-700 group-hover:scale-105">
                                    [Gallery Image {item}]
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="text-center bg-secondary/30 rounded-3xl p-12 border border-border">
                    <h2 className="text-3xl font-heading font-bold text-primary mb-8">Visit Us</h2>
                    <div className="grid md:grid-cols-3 gap-8 text-center">
                        <div>
                            <h3 className="text-lg font-bold text-foreground mb-2">Location</h3>
                            <p className="text-muted-foreground">123 Lounge Avenue<br />City Center, ST 12345</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-foreground mb-2">Hours</h3>
                            <p className="text-muted-foreground">Tue - Thu: 5pm - 12am<br />Fri - Sat: 5pm - 2am<br />Sun: 4pm - 11pm</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-foreground mb-2">Contact</h3>
                            <p className="text-muted-foreground">(555) 123-4567<br />info@jovaslounge.com</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
