'use client';
import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        hours: {
            weekday: '5:00 PM - 12:00 AM',
            weekend: '5:00 PM - 2:00 AM',
            sunday: '4:00 PM - 11:00 PM'
        },
        contact: {
            phone: '',
            email: '',
            address: ''
        },
        socials: {
            instagram: '',
            facebook: ''
        }
    });

    useEffect(() => {
        const fetchSettings = async () => {
            const docRef = doc(db, 'site_settings', 'main');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setSettings(docSnap.data() as any);
            }
            setLoading(false);
        };
        fetchSettings();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setDoc(doc(db, 'site_settings', 'main'), {
                ...settings,
                updated_at: serverTimestamp()
            });
            alert("Settings saved successfully");
        } catch (err) {
            console.error("Error saving settings:", err);
            alert("Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="p-8 max-w-4xl">
            <h1 className="text-3xl font-heading font-bold text-primary mb-8">Site Settings</h1>

            <form onSubmit={handleSubmit} className="space-y-8 bg-secondary p-8 rounded-xl border border-border">

                <div>
                    <h2 className="text-xl font-bold mb-4 text-foreground">Operating Hours</h2>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm text-muted-foreground mb-1">Weekday (Tue-Thu)</label>
                            <input
                                type="text"
                                value={settings.hours?.weekday || ''}
                                onChange={(e) => setSettings({ ...settings, hours: { ...settings.hours, weekday: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-muted-foreground mb-1">Weekend (Fri-Sat)</label>
                            <input
                                type="text"
                                value={settings.hours?.weekend || ''}
                                onChange={(e) => setSettings({ ...settings, hours: { ...settings.hours, weekend: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-muted-foreground mb-1">Sunday</label>
                            <input
                                type="text"
                                value={settings.hours?.sunday || ''}
                                onChange={(e) => setSettings({ ...settings, hours: { ...settings.hours, sunday: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t border-border pt-8">
                    <h2 className="text-xl font-bold mb-4 text-foreground">Contact Information</h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-muted-foreground mb-1">Phone</label>
                            <input
                                type="text"
                                value={settings.contact?.phone || ''}
                                onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-muted-foreground mb-1">Email</label>
                            <input
                                type="email"
                                value={settings.contact?.email || ''}
                                onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm text-muted-foreground mb-1">Address</label>
                            <input
                                type="text"
                                value={settings.contact?.address || ''}
                                onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, address: e.target.value } })}
                                className="w-full bg-background border border-border rounded p-2 focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-lg hover:brightness-110 disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </form>
        </div>
    );
}
