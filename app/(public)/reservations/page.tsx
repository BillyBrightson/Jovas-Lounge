'use client';
import { useState } from 'react';
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, MessageSquare, Loader2, CheckCircle } from 'lucide-react';

export default function ReservationsPage() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        customer_name: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        party_size: 2,
        special_requests: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Create reservation
            await addDoc(collection(db, 'reservations'), {
                ...formData,
                date: Timestamp.fromDate(new Date(formData.date)),
                party_size: Number(formData.party_size),
                status: 'pending',
                created_at: serverTimestamp(),
            });
            setSuccess(true);
            setFormData({
                customer_name: '',
                email: '',
                phone: '',
                date: '',
                time: '',
                party_size: 2,
                special_requests: ''
            });
        } catch (error) {
            console.error("Error submitting reservation:", error);
            alert("Failed to submit reservation. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-background">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-secondary p-8 rounded-3xl border border-primary/20 text-center max-w-md shadow-[0_0_50px_rgba(212,175,55,0.1)]"
                >
                    <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-500" />
                    </div>
                    <h2 className="text-3xl font-heading font-bold text-primary mb-4">Request Received</h2>
                    <p className="text-muted-foreground mb-8 text-lg">
                        Thank you for your reservation request. We will review availability and send a confirmation email shortly.
                    </p>
                    <button
                        onClick={() => setSuccess(false)}
                        className="px-8 py-3 bg-secondary border border-border rounded-full hover:bg-background transition-colors"
                    >
                        Make Another Booking
                    </button>
                </motion.div>
            </div>
        )
    }

    return (
        <div className="min-h-screen py-20 px-4">
            <div className="container mx-auto max-w-6xl">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    {/* Info Side */}
                    <div className="text-center md:text-left">
                        <h1 className="text-5xl md:text-7xl font-heading font-bold text-primary mb-6">Reserve a Table</h1>
                        <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
                            Secure the best spot in the house. Whether it's an intimate date night or a celebration with friends, we're ready for you.
                        </p>
                        <div className="bg-secondary/50 p-8 rounded-2xl border border-border hidden md:block">
                            <h3 className="font-heading font-bold text-xl mb-4 text-foreground">Opening Hours</h3>
                            <ul className="space-y-2 text-muted-foreground">
                                <li className="flex justify-between"><span>Tue - Thu</span> <span>5:00 PM - 12:00 AM</span></li>
                                <li className="flex justify-between text-primary font-bold"><span>Fri - Sat</span> <span>5:00 PM - 2:00 AM</span></li>
                                <li className="flex justify-between"><span>Sunday</span> <span>4:00 PM - 11:00 PM</span></li>
                                <li className="flex justify-between decoration-slice"><span>Monday</span> <span>Closed</span></li>
                            </ul>
                        </div>
                    </div>

                    {/* Form Side */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-secondary rounded-3xl border border-border p-8 md:p-10 shadow-2xl relative overflow-hidden"
                    >
                        {/* Decorative glow */}
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2 ml-1">Contact Details</label>
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <input
                                                type="text"
                                                placeholder="Full Name"
                                                required
                                                value={formData.customer_name}
                                                onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                                                className="w-full bg-background border-none rounded-xl py-3 pl-12 pr-4 focus:ring-1 focus:ring-primary outline-none transition-all"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <input
                                                type="email"
                                                placeholder="Email Address"
                                                required
                                                value={formData.email}
                                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full bg-background border-none rounded-xl py-3 px-4 focus:ring-1 focus:ring-primary outline-none transition-all"
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Phone Number"
                                                required
                                                value={formData.phone}
                                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full bg-background border-none rounded-xl py-3 px-4 focus:ring-1 focus:ring-primary outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2 ml-1 mt-6">Date & Time</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="relative">
                                            <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <input
                                                type="date"
                                                required
                                                value={formData.date}
                                                onChange={e => setFormData({ ...formData, date: e.target.value })}
                                                className="w-full bg-background border-none rounded-xl py-3 pl-12 pr-4 focus:ring-1 focus:ring-primary outline-none transition-all"
                                            />
                                        </div>
                                        <div className="relative">
                                            <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <select
                                                required
                                                value={formData.time}
                                                onChange={e => setFormData({ ...formData, time: e.target.value })}
                                                className="w-full bg-background border-none rounded-xl py-3 pl-12 pr-4 focus:ring-1 focus:ring-primary outline-none transition-all appearance-none"
                                            >
                                                <option value="">Select Time</option>
                                                <option value="5:00 PM">5:00 PM</option>
                                                <option value="5:30 PM">5:30 PM</option>
                                                <option value="6:00 PM">6:00 PM</option>
                                                <option value="6:30 PM">6:30 PM</option>
                                                <option value="7:00 PM">7:00 PM</option>
                                                <option value="7:30 PM">7:30 PM</option>
                                                <option value="8:00 PM">8:00 PM</option>
                                                <option value="8:30 PM">8:30 PM</option>
                                                <option value="9:00 PM">9:00 PM</option>
                                                <option value="9:30 PM">9:30 PM</option>
                                                <option value="10:00 PM">10:00 PM</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2 ml-1 mt-6">Guests</label>
                                    <div className="grid grid-cols-4 gap-2">
                                        {[2, 3, 4, 5, 6, 7, 8, '8+'].map((num) => (
                                            <button
                                                key={num}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, party_size: num === '8+' ? 9 : Number(num) })}
                                                className={`py-2 rounded-lg font-bold transition-all ${(formData.party_size === (num === '8+' ? 9 : Number(num)))
                                                        ? 'bg-primary text-primary-foreground shadow-lg'
                                                        : 'bg-background hover:bg-background/80 text-muted-foreground'
                                                    }`}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2 ml-1 mt-6">Special Requests</label>
                                    <div className="relative">
                                        <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
                                        <textarea
                                            placeholder="Celebration? Dietary restrictions? Song request?"
                                            value={formData.special_requests}
                                            onChange={e => setFormData({ ...formData, special_requests: e.target.value })}
                                            className="w-full bg-background border-none rounded-xl py-3 pl-12 pr-4 focus:ring-1 focus:ring-primary outline-none transition-all h-24 resize-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-gradient-to-r from-primary to-amber-400 text-primary-foreground font-bold text-lg rounded-xl hover:brightness-110 transition-all shadow-[0_0_20px_rgba(212,175,55,0.4)] mt-4 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : 'Confirm Reservation'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
