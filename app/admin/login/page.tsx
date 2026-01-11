'use client';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLogin() {
    const router = useRouter();
    const [error, setError] = useState('');

    const handleLogin = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Get ID token
            const token = await user.getIdToken();

            // Set cookie for middleware
            // In a real app, you should verify this token on the server and set a secure httpOnly cookie.
            // For this implementation, we set a client-side cookie to pass the middleware check.
            document.cookie = `__session=${token}; path=/; max-age=3600; SameSite=Strict; Secure`;

            router.push('/admin/dashboard');
        } catch (err: any) {
            console.error("Login Error:", err);
            setError(err.message || 'Failed to login');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <div className="w-full max-w-md p-8 space-y-6 bg-secondary/50 backdrop-blur rounded-xl border border-border">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-heading font-bold text-primary">Jovas Lounge</h1>
                    <p className="text-muted-foreground">Admin Access</p>
                </div>

                {error && <div className="p-3 bg-red-900/50 text-red-200 rounded text-sm text-center">{error}</div>}

                <button
                    onClick={handleLogin}
                    className="w-full py-3 px-4 bg-primary text-primary-foreground font-semibold rounded-lg hover:brightness-110 transition-all shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                >
                    Sign in with Google
                </button>
            </div>
        </div>
    );
}
