'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { MenuItem, OrderItem } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, ShoppingBag, X, Plus, Minus, ChefHat, UtensilsCrossed, Carrot, Sandwich, Drumstick, Beef, Fish, CakeSlice, Martini, Beer, GlassWater, Coffee, Flame, Check, Wind } from 'lucide-react';
import Image from 'next/image';

const CATEGORIES = [
    "All",
    "Starters", "Salads", "Burgers", "Pasta", "Chicken Dishes", "Rice Dishes", "Steak Dishes", "Seafood Dishes", "Side Dishes", "Desserts",
    "Signature Cocktails", "Vodka Cocktails", "Gin Cocktails", "Tequila Cocktails", "Rum Cocktails", "Whisky Cocktails", "Non - Alcoholic Cocktails", "Wine / Champagne Cocktails", "Aperitif Cocktails", "Digestive Cocktails",
    "Single Malt Whisky", "Blended Whiskey", "Cognac & Brandy", "Gin", "Vodka", "Rum", "Tequila",
    "Liqueurs", "Vermouth", "Bitters",
    "Champagne", "Sweet Red", "Sweet White", "Sparkling Wine", "Still Wine (Dry Red)", "Dry White", "Rose Wine",
    "Beer & Ciders", "Soft Drinks", "Fruit Juice",
    "Suya Menu", "Shawarma Menu", "Shisha Menu"
];

const CATEGORY_ICONS: Record<string, any> = {
    "All": UtensilsCrossed,
    "Starters": UtensilsCrossed, "Salads": Carrot, "Burgers": Sandwich, "Pasta": UtensilsCrossed,
    "Chicken Dishes": Drumstick, "Rice Dishes": UtensilsCrossed, "Steak Dishes": Beef, "Seafood Dishes": Fish,
    "Side Dishes": UtensilsCrossed, "Desserts": CakeSlice,
    "Signature Cocktails": Martini, "Beer & Ciders": Beer, "Soft Drinks": GlassWater, "Fruit Juice": GlassWater,
    "Coffee": Coffee, "Suya Menu": Flame, "Shawarma Menu": Sandwich, "Shisha Menu": Wind
};



export default function MenuPage() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    // Cart State
    const [cart, setCart] = useState<OrderItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [tableNumber, setTableNumber] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [orderInstructions, setOrderInstructions] = useState("");
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    // Removed loungePhone state as it's no longer needed for WhatsApp redirections

    // Removed useEffect for fetching site_settings phone number since we aren't using WhatsApp anymore

    // Cart Functions
    const addToCart = (item: MenuItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.menuItemId === item.id);
            if (existing) {
                return prev.map(i => i.menuItemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
        });
    };

    const removeFromCart = (itemId: string) => {
        setCart(prev => prev.filter(i => i.menuItemId !== itemId));
    };

    const updateQuantity = (itemId: string, delta: number) => {
        setCart(prev => {
            return prev.map(i => {
                if (i.menuItemId === itemId) {
                    const newQty = i.quantity + delta;
                    return newQty > 0 ? { ...i, quantity: newQty } : i;
                }
                return i;
            });
        });
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const placeOrder = async () => {
        if (!tableNumber) {
            alert("Please enter your table number");
            return;
        }
        if (!customerPhone) {
            alert("Please enter your phone number");
            return;
        }

        setIsPlacingOrder(true);
        try {
            // Save to Firebase
            await addDoc(collection(db, 'orders'), {
                items: cart,
                totalAmount: cartTotal,
                tableNumber: tableNumber,
                customerPhone: customerPhone,
                orderInstructions: orderInstructions || "",
                status: 'pending',
                createdAt: serverTimestamp(),
            });

            setCart([]);
            setIsCartOpen(false);
            setTableNumber("");
            setCustomerPhone("");
            setOrderInstructions("");
            alert("Order sent to kitchen successfully! We'll be with you shortly.");
        } catch (error) {
            console.error("Error placing order:", error);
            alert("Failed to place order. Please try again.");
        } finally {
            setIsPlacingOrder(false);
        }
    };

    useEffect(() => {
        // Determine query based on needs. For now fetching all available items.
        const q = query(collection(db, 'menu_items'), where("available", "==", true));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const menuData: MenuItem[] = [];
            snapshot.forEach((doc) => {
                menuData.push({ id: doc.id, ...doc.data() } as MenuItem);
            });
            setItems(menuData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredItems = items.filter(item => {
        const matchesCategory = activeCategory === "All" || item.category === activeCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="min-h-screen pb-20">
            {/* Header */}
            <div className="bg-secondary py-12 border-b border-border">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-heading font-bold text-primary mb-4">Our Menu</h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Culinary excellence meets sophisticated vibes. Explore our carefully curated selection of dishes and signature cocktails.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Controls */}
                <div className="sticky top-16 z-30 bg-background/95 backdrop-blur py-4 -mx-4 px-4 border-b border-border/50 mb-8 space-y-4">

                    {/* Mobile: Stacked Filters */}
                    <div className="flex flex-col gap-6">
                        {/* Search Bar - Moved to top for accessibility */}
                        <div className="relative w-full">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search dishes, drinks..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full bg-secondary/50 border border-border rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none transition-all focus:bg-secondary"
                            />
                        </div>



                        {/* Category Filters - Habit Tag Style */}
                        <div>
                            <h3 className="text-sm font-bold text-muted-foreground mb-3 flex items-center gap-2">
                                <UtensilsCrossed className="w-4 h-4" /> Categories
                            </h3>
                            <div className="flex flex-wrap gap-2 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent pr-2 pb-2">
                                {CATEGORIES.map(cat => {
                                    const Icon = CATEGORY_ICONS[cat] || ((cat.includes("Cocktail") || cat.includes("Wine") || cat.includes("Whisky")) ? Martini : UtensilsCrossed);
                                    const isActive = activeCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            onClick={() => setActiveCategory(cat)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border whitespace-nowrap ${isActive
                                                ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105'
                                                : 'bg-background border-border text-muted-foreground hover:border-primary/50 hover:bg-secondary'
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            {cat}
                                            {isActive && <Check className="w-3 h-3 ml-1" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Menu Grid */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence>
                            {filteredItems.map(item => (
                                <motion.div
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3 }}
                                    key={item.id}
                                    className="bg-secondary rounded-2xl overflow-hidden group hover:shadow-[0_0_20px_rgba(212,175,55,0.1)] transition-all border border-border"
                                >
                                    <div className="relative h-64 w-full overflow-hidden">
                                        {item.image_url ? (
                                            <Image
                                                src={item.image_url}
                                                alt={item.name}
                                                fill
                                                className="object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-muted flex items-center justify-center">
                                                <span className="text-muted-foreground">No Image</span>
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60"></div>
                                        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                                            <span className="bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                                                ₵{item.price}
                                            </span>
                                            {item.dietary_tags && item.dietary_tags.length > 0 && (
                                                <div className="flex gap-1">
                                                    {item.dietary_tags.map(tag => (
                                                        <span key={tag} className="text-[10px] bg-black/60 text-white px-2 py-0.5 rounded backdrop-blur-md border border-white/10">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-xl font-heading font-bold mb-2 text-foreground">{item.name}</h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                                            {item.description}
                                        </p>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {item.mood_tags?.map(tag => (
                                                <span key={tag} className="text-[10px] uppercase tracking-wider text-primary border border-primary/20 px-2 py-0.5 rounded">
                                                    {tag}
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => addToCart(item)}
                                            className="w-full bg-secondary border border-primary/30 hover:bg-primary hover:text-primary-foreground text-primary font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                                        >
                                            <Plus className="w-4 h-4" /> Add to Order
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}

                {!loading && filteredItems.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-muted-foreground text-lg">No items match your filters.</p>
                        <button onClick={() => { setActiveCategory("All"); setSearchQuery(""); }} className="mt-4 text-primary hover:underline">
                            Reset Filters
                        </button>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {cart.length > 0 && (
                    <motion.div
                        initial={{ y: 100 }}
                        animate={{ y: 0 }}
                        exit={{ y: 100 }}
                        className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-8 md:w-96"
                    >
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="w-full bg-primary text-primary-foreground p-4 rounded-2xl shadow-2xl flex items-center justify-between font-bold border border-yellow-400/50"
                        >
                            <div className="flex items-center gap-2">
                                <div className="bg-black/20 w-8 h-8 rounded-full flex items-center justify-center">
                                    {cart.reduce((a, b) => a + b.quantity, 0)}
                                </div>
                                <span>View Order</span>
                            </div>
                            <span>₵{cartTotal.toFixed(2)}</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cart Modal */}
            <AnimatePresence>
                {isCartOpen && (
                    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center sm:p-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCartOpen(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />

                        {/* Content */}
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            className="relative w-full md:max-w-lg bg-secondary border border-border rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        >
                            <div className="p-6 border-b border-border flex items-center justify-between">
                                <h2 className="text-2xl font-heading font-bold flex items-center gap-2">
                                    <ChefHat className="text-primary" /> Your Order
                                </h2>
                                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-muted rounded-full">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="overflow-y-auto p-6 space-y-4 flex-1">
                                {cart.length === 0 ? (
                                    <div className="text-center py-12 text-muted-foreground">
                                        Your cart is empty.
                                    </div>
                                ) : (
                                    cart.map(item => (
                                        <div key={item.menuItemId} className="flex items-center justify-between bg-background/50 p-4 rounded-xl border border-border">
                                            <div>
                                                <h3 className="font-bold">{item.name}</h3>
                                                <p className="text-sm text-primary font-bold">₵{item.price}</p>
                                            </div>
                                            <div className="flex items-center gap-3 bg-secondary border border-border rounded-full px-2 py-1">
                                                <button onClick={() => updateQuantity(item.menuItemId, -1)} className="p-1 hover:text-primary"><Minus className="w-4 h-4" /></button>
                                                <span className="font-medium min-w-[1.5rem] text-center">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.menuItemId, 1)} className="p-1 hover:text-primary"><Plus className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="p-6 bg-background border-t border-border space-y-4">
                                <div className="flex justify-between items-center text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary">₵{cartTotal.toFixed(2)}</span>
                                </div>

                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        placeholder="e.g., 5 or VIP 2"
                                        value={tableNumber}
                                        onChange={(e) => setTableNumber(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:ring-1 focus:ring-primary outline-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Phone Number <span className="text-red-500">*</span></label>
                                    <input
                                        type="tel"
                                        placeholder="Enter your phone number"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:ring-1 focus:ring-primary outline-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-muted-foreground">Special Instructions <span className="text-xs opacity-70">(Optional)</span></label>
                                    <textarea
                                        placeholder="E.g., No onions, extra ice..."
                                        value={orderInstructions}
                                        onChange={(e) => setOrderInstructions(e.target.value)}
                                        className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:ring-1 focus:ring-primary outline-none min-h-[80px]"
                                    />
                                </div>

                                <button
                                    onClick={placeOrder}
                                    disabled={isPlacingOrder || cart.length === 0 || !tableNumber}
                                    className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/20"
                                >
                                    {isPlacingOrder ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'Send Order to Kitchen'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
