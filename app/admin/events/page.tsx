'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { Event } from '@/lib/types';
import { Plus, Edit, Trash2, X, Image as ImageIcon, Loader2, Calendar as CalendarIcon, Star } from 'lucide-react';
import Image from 'next/image';

const EVENT_TYPES = ["Live DJ", "Live Band", "Theme Night", "Happy Hour", "Special Event"];

export default function EventsManagement() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEvent, setCurrentEvent] = useState<Partial<Event>>({});
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    // Helper for date inputs
    const [dateInput, setDateInput] = useState('');

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'events'), (snapshot) => {
            const eventData: Event[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                eventData.push({
                    id: doc.id,
                    ...data,
                    // Handle Timestamp to Date conversion if needed for display, simpler to keep as is or convert here
                } as Event);
            });
            // Sort by date desc
            eventData.sort((a, b) => {
                const dateA = a.date?.seconds || 0;
                const dateB = b.date?.seconds || 0;
                return dateB - dateA;
            });
            setEvents(eventData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);

        try {
            let imageUrl = currentEvent.image_url;

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const storageRef = ref(storage, `events/${Date.now()}.${fileExt}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const eventData: any = {
                title: currentEvent.title,
                description: currentEvent.description || '',
                date: dateInput ? Timestamp.fromDate(new Date(dateInput)) : serverTimestamp(),
                time: currentEvent.time || '',
                type: currentEvent.type || 'Special Event',
                featured: currentEvent.featured || false,
            };

            if (imageUrl) eventData.image_url = imageUrl;

            if (currentEvent.id) {
                await updateDoc(doc(db, 'events', currentEvent.id), eventData);
            } else {
                await addDoc(collection(db, 'events'), {
                    ...eventData,
                    created_at: serverTimestamp(),
                });
            }

            setIsModalOpen(false);
            resetForm();
        } catch (error) {
            console.error("Error saving event: ", error);
            alert("Failed to save event. Check console.");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this event?')) {
            await deleteDoc(doc(db, 'events', id));
        }
    };

    const handleEdit = (event: Event) => {
        setCurrentEvent(event);
        setImagePreview(event.image_url || null);

        // Set date input
        if (event.date) {
            const d = new Date(event.date.seconds * 1000);
            // Format to YYYY-MM-DD
            const iso = d.toISOString().split('T')[0];
            setDateInput(iso);
        } else {
            setDateInput('');
        }

        setIsModalOpen(true);
    };

    const resetForm = () => {
        setCurrentEvent({});
        setImageFile(null);
        setImagePreview(null);
        setDateInput('');
    };

    const toggleFeatured = async (event: Event) => {
        await updateDoc(doc(db, 'events', event.id), {
            featured: !event.featured
        });
    }

    // Format date helper
    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'No Date';
        return new Date(timestamp.seconds * 1000).toLocaleDateString(undefined, {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
        });
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-heading font-bold text-primary">Events Management</h1>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Event
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event) => (
                        <div key={event.id} className="bg-secondary rounded-xl overflow-hidden border border-border group flex flex-col">
                            <div className="relative h-48 w-full bg-black/50">
                                {event.image_url ? (
                                    <Image src={event.image_url} alt={event.title} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-muted-foreground bg-muted/20">
                                        <CalendarIcon className="w-12 h-12 opacity-20" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                                    <button onClick={() => handleEdit(event)} className="p-2 bg-blue-600/90 text-white rounded-full hover:bg-blue-600">
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => handleDelete(event.id)} className="p-2 bg-red-600/90 text-white rounded-full hover:bg-red-600">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                {event.featured && (
                                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground flex items-center shadow-lg">
                                        <Star className="w-3 h-3 mr-1 fill-current" /> Featured
                                    </div>
                                )}
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <div className="mb-2">
                                    <span className="text-[10px] uppercase tracking-widest text-primary font-bold">{event.type}</span>
                                    <h3 className="font-heading font-bold text-xl text-foreground mt-1">{event.title}</h3>
                                </div>

                                <div className="flex items-center text-sm text-muted-foreground mb-4 space-x-4">
                                    <span className="flex items-center"><CalendarIcon className="w-3 h-3 mr-1.5" /> {formatDate(event.date)}</span>
                                    <span className="bg-white/5 px-2 py-0.5 rounded text-xs">{event.time}</span>
                                </div>

                                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{event.description}</p>

                                <button
                                    onClick={() => toggleFeatured(event)}
                                    className={`mt-auto w-full py-2 text-xs font-semibold uppercase tracking-wider border rounded transition-colors ${event.featured
                                            ? 'border-primary/30 text-primary bg-primary/10 hover:bg-primary/20'
                                            : 'border-border text-muted-foreground hover:bg-white/5'
                                        }`}
                                >
                                    {event.featured ? 'Unmark Featured' : 'Mark Featured'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-background rounded-xl border border-border w-full max-w-2xl text-left shadow-2xl relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="p-6 border-b border-border">
                            <h2 className="text-2xl font-bold font-heading text-primary">{currentEvent.id ? 'Edit Event' : 'New Event'}</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Event Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={currentEvent.title || ''}
                                        onChange={e => setCurrentEvent({ ...currentEvent, title: e.target.value })}
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Type</label>
                                    <select
                                        value={currentEvent.type || 'Special Event'}
                                        onChange={e => setCurrentEvent({ ...currentEvent, type: e.target.value })}
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                    >
                                        {EVENT_TYPES.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={dateInput}
                                        onChange={e => setDateInput(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Time</label>
                                    <input
                                        type="text"
                                        required
                                        value={currentEvent.time || ''}
                                        onChange={e => setCurrentEvent({ ...currentEvent, time: e.target.value })}
                                        placeholder="e.g. 8:00 PM"
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Description</label>
                                <textarea
                                    value={currentEvent.description || ''}
                                    onChange={e => setCurrentEvent({ ...currentEvent, description: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none h-24 resize-none"
                                />
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="featured"
                                    checked={currentEvent.featured || false}
                                    onChange={e => setCurrentEvent({ ...currentEvent, featured: e.target.checked })}
                                    className="w-4 h-4 rounded border-border text-primary bg-secondary focus:ring-primary"
                                />
                                <label htmlFor="featured" className="text-sm cursor-pointer select-none">Feature this event on homepage</label>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Event Flyer / Image</label>
                                <div className="flex items-center space-x-4">
                                    {imagePreview && (
                                        <div className="w-16 h-16 relative rounded overflow-hidden border border-border">
                                            <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="block w-full text-sm text-slate-500
                          file:mr-4 file:py-2 file:px-4
                          file:rounded-full file:border-0
                          file:text-sm file:font-semibold
                          file:bg-primary/10 file:text-primary
                          hover:file:bg-primary/20"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-border mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="mr-3 px-4 py-2 rounded-lg hover:bg-white/5 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploading}
                                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 disabled:opacity-50 font-semibold shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                                >
                                    {uploading ? 'Saving...' : 'Save Event'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
