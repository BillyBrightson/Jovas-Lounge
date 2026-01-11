'use client';
import Link from 'next/link';

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col">
            <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur border-b border-border">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="text-2xl font-heading font-bold text-primary">
                        JOVAS
                    </Link>
                    <nav className="hidden md:flex items-center space-x-8">
                        <Link href="/menu" className="text-foreground hover:text-primary transition-colors">Menu</Link>
                        <Link href="/events" className="text-foreground hover:text-primary transition-colors">Events</Link>
                        <Link href="/about" className="text-foreground hover:text-primary transition-colors">About</Link>
                        <Link href="/reservations" className="px-4 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:brightness-110 transition-all">
                            Reserve Table
                        </Link>
                    </nav>
                </div>
            </header>
            <main className="flex-1 pt-16">
                {children}
            </main>
            <footer className="border-t border-border py-8 bg-secondary">
                <div className="container mx-auto px-4 text-center text-muted-foreground">
                    <p>&copy; {new Date().getFullYear()} Jovas Lounge. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
