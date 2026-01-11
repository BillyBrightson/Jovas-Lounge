'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event } from '@/lib/types'; // Make sure this path is correct
import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch upcoming events
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTimestamp = Timestamp.fromDate(today);

        const q = query(
            collection(db, 'events'),
            where("date", ">=", todayTimestamp)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const eventData: Event[] = [];
            snapshot.forEach((doc) => {
                eventData.push({ id: doc.id, ...doc.data() } as Event);
            });
            // Sort client-side for simplicity with mixed query (where + orderBy sometimes needs index)
            eventData.sort((a, b) => {
                const da = a.date?.seconds || 0;
                const db = b.date?.seconds || 0;
                return da - db; // Ascending
            });

            setEvents(eventData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'TBA';
        return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
            weekday: 'long', month: 'long', day: 'numeric'
        });
    };

    const getDay = (timestamp: any) => {
        if (!timestamp) return '';
        return new Date(timestamp.seconds * 1000).getDate();
    }

    const getMonth = (timestamp: any) => {
        if (!timestamp) return '';
        return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', { month: 'short' });
    }

    return (
        <div className="min-h-screen pb-20">
            <div className="bg-secondary py-16 border-b border-border">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-6xl font-heading font-bold text-primary mb-4">Upcoming Events</h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                        Join us for unforgettable nights. From live DJs to special theme parties, there's always something happening at Jovas.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-12">
                {loading ? (
                    <div className="text-center py-20">Loading events...</div>
                ) : events.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground">
                        No upcoming events scheduled. Check back soon!
                    </div>
                ) : (
                    <div className="space-y-8 max-w-5xl mx-auto">
                        {events.map((event, index) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                key={event.id}
                                className="bg-secondary rounded-3xl overflow-hidden border border-border flex flex-col md:flex-row group hover:shadow-[0_0_30px_rgba(212,175,55,0.1)] transition-all"
                            >
                                <div className="md:w-2/5 relative h-64 md:h-auto min-h-[300px]">
                                    {event.image_url ? (
                                        <Image src={event.image_url} alt={event.title} fill className="object-cover group-hover:scale-105 transition-transform duration-700" />
                                    ) : (
                                        <div className="w-full h-full bg-muted flex items-center justify-center">
                                            <Calendar className="w-16 h-16 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 bg-background/90 backdrop-blur rounded-xl px-4 py-2 text-center border border-primary/20 shadow-lg">
                                        <span className="block text-2xl font-bold font-heading text-primary">{getDay(event.date)}</span>
                                        <span className="block text-xs uppercase tracking-wider font-bold">{getMonth(event.date)}</span>
                                    </div>
                                    {event.featured && (
                                        <div className="absolute top-4 right-4 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                                            FEATURED
                                        </div>
                                    )}
                                </div>
                                <div className="p-8 md:p-10 flex-1 flex flex-col justify-center">
                                    <div className="mb-4">
                                        <span className="text-xs uppercase tracking-widest text-primary font-bold mb-2 block">{event.type}</span>
                                        <h2 className="text-3xl font-heading font-bold text-foreground mb-2">{event.title}</h2>
                                        <div className="flex items-center text-muted-foreground space-x-6 text-sm">
                                            <span className="flex items-center"><Clock className="w-4 h-4 mr-2" /> {event.time}</span>
                                            <span className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> Main Lounge</span>
                                        </div>
                                    </div>
                                    <p className="text-muted-foreground leading-relaxed mb-8 border-l-2 border-primary/20 pl-4">
                                        {event.description}
                                    </p>
                                    <div className="mt-auto">
                                        <button className="px-8 py-3 bg-white/5 border border-white/10 rounded-full font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all flex items-center w-fit group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary">
                                            <Ticket className="w-4 h-4 mr-2" />
                                            RSVP / Reserve Table
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
