'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bell, X, Check, ExternalLink } from 'lucide-react';
import { Order } from '@/lib/types';
import Link from 'next/link';

export default function NotificationCenter() {
    const [unreadOrders, setUnreadOrders] = useState<Order[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [lastNotifiedOrderId, setLastNotifiedOrderId] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        // Initialize audio
        audioRef.current = new Audio('/notification.mp3');
        // Note: You might need to add a notification.mp3 file to your public folder
    }, []);

    useEffect(() => {
        // Listen for pending orders created in the last 24 hours
        // We act as if "pending" orders are unread notifications
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        const q = query(
            collection(db, 'orders'),
            where('status', '==', 'pending'),
            where('createdAt', '>=', Timestamp.fromDate(yesterday)),
            orderBy('createdAt', 'desc'),
            limit(20)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const orders: Order[] = [];
            let newestId: string | null = null;
            let isFirstLoad = lastNotifiedOrderId === null;

            snapshot.forEach((doc) => {
                const data = doc.data();
                const order = { id: doc.id, ...data } as Order;
                orders.push(order);
                if (!newestId) newestId = doc.id;
            });

            setUnreadOrders(orders);

            // Check if we have a NEW order (top of list is different from last known top)
            if (!isFirstLoad && newestId && newestId !== lastNotifiedOrderId) {
                playNotificationSound();
                // Optionally show browser notification
                if (Notification.permission === "granted") {
                    new Notification("New Order Received!", {
                        body: `Table ${orders[0].tableNumber} - ₵${orders[0].totalAmount}`,
                    });
                }
            }

            if (newestId) setLastNotifiedOrderId(newestId);
        });

        // Request notification permission
        if (Notification.permission === "default") {
            Notification.requestPermission();
        }

        return () => unsubscribe();
    }, [lastNotifiedOrderId]);

    const playNotificationSound = () => {
        if (audioRef.current) {
            audioRef.current.play().catch(e => console.log("Audio play failed:", e));
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2.5 bg-secondary rounded-full hover:bg-muted transition-colors relative"
            >
                <Bell className={`w-5 h-5 ${unreadOrders.length > 0 ? 'text-primary' : 'text-muted-foreground'}`} />
                {unreadOrders.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-secondary animate-pulse"></span>
                )}
            </button>

            {/* Notification Dropdown */}
            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute right-0 top-14 w-80 md:w-96 bg-secondary border border-border rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-border flex items-center justify-between bg-primary/5">
                            <h3 className="font-bold font-heading">Notifications</h3>
                            <button onClick={() => setIsOpen(false)}><X className="w-4 h-4" /></button>
                        </div>

                        <div className="overflow-y-auto flex-1 p-2 space-y-2">
                            {unreadOrders.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground text-sm">
                                    No pending orders.
                                </div>
                            ) : (
                                unreadOrders.map(order => (
                                    <div key={order.id} className="p-3 bg-background rounded-lg border border-border hover:border-primary/50 transition-colors group">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-bold text-sm">Table {order.tableNumber}</span>
                                            <span className="text-xs text-muted-foreground text-right w-fit bg-primary/10 px-2 py-0.5 rounded text-primary">
                                                Ordered Now
                                            </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                                            {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                                        </p>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="font-bold text-sm">₵{order.totalAmount}</span>
                                            <Link
                                                href={`/admin/dashboard`}
                                                className="text-xs flex items-center gap-1 text-primary hover:underline bg-primary/10 px-2 py-1 rounded"
                                                onClick={() => setIsOpen(false)}
                                            >
                                                View Order <ExternalLink className="w-3 h-3" />
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
