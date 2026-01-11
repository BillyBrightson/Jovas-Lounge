'use client';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Menu, Calendar, BookOpen, Settings, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useState } from 'react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const [isExpanded, setIsExpanded] = useState(true);

    // If on login page, render without sidebar
    if (pathname === '/admin/login') {
        return <>{children}</>;
    }

    const handleLogout = async () => {
        await signOut(auth);
        // Remove cookie
        document.cookie = '__session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        router.push('/admin/login');
    };

    const navItems = [
        { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Menu', href: '/admin/menu', icon: Menu },
        { name: 'Events', href: '/admin/events', icon: Calendar },
        { name: 'Reservations', href: '/admin/reservations', icon: BookOpen },
        { name: 'Settings', href: '/admin/settings', icon: Settings },
    ];

    return (
        <div className="flex min-h-screen bg-background text-foreground">
            {/* Sidebar */}
            <aside
                className={`${isExpanded ? 'w-64' : 'w-20'} border-r border-border bg-secondary hidden md:flex flex-col py-6 transition-all duration-300 ease-in-out relative`}
            >
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="absolute -right-3 top-10 bg-primary text-secondary rounded-full p-1 border border-secondary shadow-lg z-10"
                >
                    {isExpanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>

                <div className={`mb-8 flex items-center ${isExpanded ? 'px-6 gap-3' : 'justify-center'}`}>
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-secondary font-bold text-xl font-heading shrink-0">
                        J
                    </div>
                    {isExpanded && (
                        <div className="overflow-hidden whitespace-nowrap">
                            <h1 className="font-heading font-bold text-lg">Jovas Lounge</h1>
                            <p className="text-xs text-muted-foreground">Admin Portal</p>
                        </div>
                    )}
                </div>

                <nav className="flex-1 w-full px-3 space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                title={item.name}
                                className={`flex items-center ${isExpanded ? 'justify-start px-4 gap-3' : 'justify-center'} py-3 rounded-xl transition-all ${isActive
                                    ? 'bg-primary text-secondary shadow-lg shadow-primary/20'
                                    : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                                    }`}
                            >
                                <item.icon className="w-6 h-6 shrink-0" />
                                {isExpanded && <span className="font-medium whitespace-nowrap overflow-hidden">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto px-3 w-full">
                    <button
                        onClick={handleLogout}
                        title="Logout"
                        className={`flex items-center ${isExpanded ? 'justify-start px-4 gap-3' : 'justify-center'} py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors w-full`}
                    >
                        <LogOut className="w-6 h-6 shrink-0" />
                        {isExpanded && <span className="font-medium">Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
