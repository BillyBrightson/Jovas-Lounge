'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, updateDoc, doc, orderBy, query, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Reservation } from '@/lib/types';
import { Loader2, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';

export default function ReservationsManagement() {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Determine query based on needs. Fetching all for now, ordered by date.
        // In production, you might want to filter by today or upcoming.
        const q = query(collection(db, 'reservations'), orderBy("date", "desc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data: Reservation[] = [];
            snapshot.forEach((doc) => {
                data.push({ id: doc.id, ...doc.data() } as Reservation);
            });
            setReservations(data);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateStatus = async (id: string, status: 'confirmed' | 'cancelled' | 'completed') => {
        await updateDoc(doc(db, 'reservations', id), { status });
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'No Date';
        return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            default: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-heading font-bold text-primary">Reservations</h1>
                {/* Could add date filter here */}
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-left bg-secondary">
                        <thead className="bg-background text-muted-foreground text-xs uppercase tracking-wider">
                            <tr>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Date & Time</th>
                                <th className="p-4 font-medium">Party</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {reservations.map((res) => (
                                <tr key={res.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="font-bold text-foreground">{res.customer_name}</div>
                                        <div className="text-xs text-muted-foreground">{res.email}</div>
                                        <div className="text-xs text-muted-foreground">{res.phone}</div>
                                        {res.special_requests && (
                                            <div className="mt-1 text-xs px-2 py-1 bg-primary/10 text-primary rounded inline-block max-w-[200px] truncate">
                                                "{res.special_requests}"
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center text-sm"><Calendar className="w-3 h-3 mr-2 text-muted-foreground" /> {formatDate(res.date)}</div>
                                        <div className="flex items-center text-sm mt-1"><Clock className="w-3 h-3 mr-2 text-muted-foreground" /> {res.time}</div>
                                    </td>
                                    <td className="p-4 font-mono">{res.party_size}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase border ${getStatusColor(res.status)}`}>
                                            {res.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        {res.status === 'pending' && (
                                            <>
                                                <button onClick={() => updateStatus(res.id, 'confirmed')} className="p-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors" title="Confirm">
                                                    <CheckCircle className="w-5 h-5" />
                                                </button>
                                                <button onClick={() => updateStatus(res.id, 'cancelled')} className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors" title="Cancel">
                                                    <XCircle className="w-5 h-5" />
                                                </button>
                                            </>
                                        )}
                                        {res.status === 'confirmed' && (
                                            <button onClick={() => updateStatus(res.id, 'completed')} className="px-3 py-1 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded border border-blue-500/30 text-xs font-bold transition-colors">
                                                Complete
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
