'use client';

import {
    Search,
    Bell,
    ChevronDown,
    MoreVertical,
    ArrowLeftRight,
    Utensils,
    Wine,
    Calendar,
    Users,
    ClipboardList,
    Info,
    CheckCircle2,
    Clock
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, onSnapshot, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Order } from '@/lib/types';
import NotificationCenter from '@/components/admin/NotificationCenter';

export default function AdminDashboard() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [dailyRevenue, setDailyRevenue] = useState(0);
    const [todayOrdersCount, setTodayOrdersCount] = useState(0);

    useEffect(() => {
        // Subscribe to recent orders
        const q = query(
            collection(db, 'orders'),
            orderBy('createdAt', 'desc'),
            limit(20)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const ordersList: Order[] = [];
            let revenue = 0;
            let count = 0;

            // Simple "Today" check (Midnight today)
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            snapshot.forEach((doc) => {
                const data = doc.data();
                const order = { id: doc.id, ...data } as Order;
                ordersList.push(order);

                // Check if created today using Firestore Timestamp
                if (data.createdAt?.toDate() >= today) {
                    revenue += order.totalAmount;
                    count++;
                }
            });

            setOrders(ordersList);
            setDailyRevenue(revenue);
            setTodayOrdersCount(count);
        });

        return () => unsubscribe();
    }, []);

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS' }).format(amount);
    };

    // Format time
    const formatTime = (timestamp: any) => {
        if (!timestamp) return '';
        return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="p-8 h-full flex flex-col gap-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20">
                        {/* Placeholder Avatar */}
                        <div className="w-full h-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                            JL
                        </div>
                    </div>
                    <div>
                        <h1 className="text-xl font-heading font-bold text-foreground flex items-center gap-2">
                            Good Evening, Manager <span className="text-2xl">👋</span>
                        </h1>
                        <p className="text-sm text-muted-foreground">Here's what's happening at Jovas Lounge today.</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search orders, guests..."
                            className="w-full pl-10 pr-4 py-2.5 bg-secondary border-none rounded-2xl text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                        />
                    </div>
                    <NotificationCenter />
                    <button className="flex items-center gap-2 px-4 py-2.5 bg-secondary rounded-2xl hover:bg-muted transition-colors">
                        <span className="text-sm font-medium">Lounge Manager</span>
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
                {/* Left Column (Main) */}
                <div className="lg:col-span-2 flex flex-col gap-8">

                    {/* Cards Section */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-heading font-bold text-foreground">Overview</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Card 1 - Black Theme (Daily Sales) */}
                            <div className="relative p-6 rounded-3xl bg-[#0f1115] overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-800/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                                <div className="relative z-10 flex flex-col justify-between h-48">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-zinc-400 text-sm font-medium">Daily Revenue</span>
                                            <h3 className="text-3xl font-bold text-white mt-1">{formatCurrency(dailyRevenue)}</h3>
                                        </div>
                                        <button className="p-1 hover:bg-white/10 rounded-full transition-colors">
                                            <MoreVertical className="w-5 h-5 text-zinc-400" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="px-2 py-1 bg-green-500/10 text-green-500 text-xs rounded-lg">Real-time</span>
                                    </div>

                                    <div className="flex justify-between items-end mt-auto">
                                        <div>
                                            <span className="text-xs text-zinc-500 block mb-1">Orders Today</span>
                                            <span className="text-sm font-medium text-white">{todayOrdersCount} Orders</span>
                                        </div>
                                        <span className="text-xl font-bold text-white italic tracking-wider opacity-50">JOVAS</span>
                                    </div>
                                </div>
                            </div>

                            {/* Card 2 - Light/Gold Theme (Reservations) */}
                            <div className="relative p-6 rounded-3xl bg-white text-black overflow-hidden group border border-zinc-200">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-gray-100 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                                <div className="relative z-10 flex flex-col justify-between h-48">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-gray-500 text-sm font-medium">Active Reservations</span>
                                            <h3 className="text-3xl font-bold text-black mt-1">24 Tables</h3>
                                        </div>
                                        <button className="p-1 hover:bg-black/5 rounded-full transition-colors">
                                            <MoreVertical className="w-5 h-5 text-gray-400" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="px-2 py-1 bg-black/5 text-black text-xs rounded-lg">8 VIP Reserved</span>
                                    </div>

                                    <div className="flex justify-between items-end mt-auto">
                                        <div>
                                            <span className="text-xs text-gray-500 block mb-1">Next Booking</span>
                                            <span className="text-sm font-medium text-black">19:30 - Table 12</span>
                                        </div>
                                        <div className="flex -space-x-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-300/80 flex items-center justify-center text-[10px] font-bold">JD</div>
                                            <div className="w-8 h-8 rounded-full bg-gray-400/80 flex items-center justify-center text-[10px] font-bold">AS</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <button className="flex items-center gap-3 p-4 bg-primary text-secondary rounded-2xl hover:brightness-110 transition-all font-medium">
                            <div className="p-2 bg-white/20 rounded-xl">
                                <Calendar className="w-5 h-5" />
                            </div>
                            New Booking
                        </button>

                        {[
                            { name: 'Update Menu', icon: ClipboardList },
                            { name: 'Manage Staff', icon: Users },
                            { name: 'Events', icon: Wine }
                        ].map((action) => (
                            <button key={action.name} className="flex items-center gap-3 p-4 bg-secondary border border-border rounded-2xl hover:bg-muted transition-colors font-medium text-muted-foreground hover:text-foreground">
                                <div className="p-2 bg-background rounded-xl">
                                    <action.icon className="w-5 h-5" />
                                </div>
                                {action.name}
                            </button>
                        ))}
                    </div>

                    {/* Recent Orders */}
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-heading font-bold text-foreground">Recent Orders</h2>
                            <button className="text-sm text-muted-foreground hover:text-primary transition-colors">See all</button>
                        </div>
                        <div className="bg-secondary/30 rounded-3xl p-6 border border-border/50">
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-xs text-muted-foreground border-b border-border/50">
                                        <th className="pb-4 font-normal pl-4">Guest / Table</th>
                                        <th className="pb-4 font-normal">Order Time</th>
                                        <th className="pb-4 font-normal">Status</th>
                                        <th className="pb-4 font-normal text-right pr-4">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {/* Mock Data */}
                                    {/* Real Data */}
                                    {orders.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="text-center py-8 text-muted-foreground">No orders yet today.</td>
                                        </tr>
                                    ) : (
                                        orders.map((order) => (
                                            <tr key={order.id} className="group hover:bg-white/5 transition-colors cursor-pointer">
                                                <td className="py-4 pl-4 rounded-l-xl">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                                                            T{order.tableNumber}
                                                        </div>
                                                        <span className="font-medium text-foreground">Table {order.tableNumber}</span>
                                                    </div>
                                                </td>
                                                <td className="py-4 text-muted-foreground">{formatTime(order.createdAt)}</td>
                                                <td className="py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${order.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                                                        order.status === 'preparing' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                                                            'bg-blue-500/10 text-blue-500 border-blue-500/20'
                                                        }`}>
                                                        ● {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="py-4 text-right font-bold pr-4 rounded-r-xl">{formatCurrency(order.totalAmount)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column (Stats) */}
                <div className="lg:col-span-1">
                    <div className="bg-secondary rounded-[2.5rem] p-8 h-full border border-border flex flex-col">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-heading font-bold">Revenue</h2>
                                <Info className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <button className="text-sm text-muted-foreground flex items-center gap-1 bg-background px-3 py-1.5 rounded-xl border border-border">
                                Today <ChevronDown className="w-3 h-3" />
                            </button>
                        </div>

                        {/* Chart Area */}
                        <div className="relative w-64 h-64 mx-auto mb-12">
                            {/* SVG Donut Chart */}
                            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e293b" strokeWidth="12" />
                                {/* Blue: Drinks (40%) */}
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#3b82f6" strokeWidth="12" strokeDasharray="100 251.2" strokeLinecap="round" className="text-blue-500" />
                                {/* Gold: Food (60%) */}
                                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#d4af37" strokeWidth="12" strokeDasharray="150 251.2" strokeDashoffset="-100" strokeLinecap="round" className="text-primary" />
                            </svg>
                            {/* Center Text */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-sm text-muted-foreground">Total</span>
                                <span className="text-2xl font-bold font-heading">₵18.5k</span>
                            </div>
                            {/* Floating Label */}
                            <div className="absolute top-10 -right-4 bg-secondary border border-border px-3 py-1.5 rounded-xl shadow-lg">
                                <span className="text-xs font-bold text-primary">₵11.2k Food</span>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex items-center justify-center gap-6 mb-8">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-blue-500"></div>
                                <span className="text-xs text-muted-foreground">Drinks / Bar</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded bg-primary"></div>
                                <span className="text-xs text-muted-foreground">Kitchen / Food</span>
                            </div>
                        </div>

                        {/* Transactions List */}
                        <div className="flex-1 space-y-6">
                            <h3 className="text-sm font-bold text-muted-foreground mb-4">Live Activity</h3>
                            {orders.slice(0, 5).map((item, i) => (
                                <div key={i} className="flex items-center justify-between group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-colors -mx-2">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors bg-primary/10 text-primary`}>
                                            <Utensils className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-foreground">Table {item.tableNumber}</h4>
                                            <p className="text-[10px] text-muted-foreground">Ordered {item.items.length} items • {formatTime(item.createdAt)}</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-sm text-foreground">{formatCurrency(item.totalAmount)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
