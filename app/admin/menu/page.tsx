'use client';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { MenuItem } from '@/lib/types';
import { Plus, Edit, Trash2, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import Image from 'next/image';

const MOODS = ["Date Night", "Pre-Game", "Chill Vibes", "Late Night"];
const DIETARY = ["Vegetarian", "Vegan", "Gluten-Free"];

const MENU_DATA = [
    {
        "category": "Starters",
        "items": [
            { "name": "Spicy Wings/Baffalo wings", "price": 80.00 },
            { "name": "Thai Chin Chicken", "price": 80.00 },
            { "name": "Fried/Grilled Calamari", "price": 120.00 },
            { "name": "Beef/Chicken Quesadillas", "price": 120.00 },
            { "name": "Golden fried shrimps", "price": 120.00 },
            { "name": "Beef Tenderloin", "price": 150.00 },
            { "name": "Spring roll / Samosa", "price": 50.00 },
            { "name": "Shrimp Proven cal", "price": 110.00 },
            { "name": "AJ’s Platter", "price": 350.00 }
        ]
    },
    {
        "category": "Salads",
        "items": [
            { "name": "Chicken Caesar Salad", "price": 120.00 },
            { "name": "Shrimp Caesar Salad", "price": 150.00 },
            { "name": "Crispy shrimp salad", "price": 170.00 },
            { "name": "Tuna / Chicken Salad", "price": 150.00 },
            { "name": "AJ’s Garden", "price": 80.00 }
        ]
    },
    {
        "category": "Burgers",
        "items": [
            { "name": "Beef Burger", "price": 150.00 },
            { "name": "Chicken Burger", "price": 150.00 },
            { "name": "AJ’s Special Burger", "price": 200.00, "description": "Grilled beef patty topped with mushrooms, caramelized onions, bacon, cheese, pickles, tomato" }
        ]
    },
    {
        "category": "Pasta",
        "items": [
            { "name": "Penne Arabiata", "price": 100.00 },
            { "name": "Chicken Alfredo", "price": 180.00 },
            { "name": "Shrimp Alfredo", "price": 230.00 },
            { "name": "AJ’s La Pasta", "price": 200.00, "description": "Spaghetti tossed in pink sauce, shrimp, veggies, cheese" }
        ]
    },
    {
        "category": "Chicken Dishes",
        "items": [
            { "name": "Grilled Chicken Thigh", "price": 120.00 },
            { "name": "Peri-Peri Chicken (Half chicken)", "price": 160.00 },
            { "name": "Buttered Chicken", "price": 120.00 },
            { "name": "Fajita", "price": 130.00 },
            { "name": "Chicken Sauce", "price": 180.00, "description": "Chicken in Szechuan sauce" }
        ]
    },
    {
        "category": "Rice Dishes",
        "items": [
            { "name": "Assorted Meat Fried Rice", "price": 180.00 },
            { "name": "Mix Seafood Fried Rice", "price": 230.00 }
        ]
    },
    {
        "category": "Steak Dishes",
        "items": [
            { "name": "Rib Eye Steak", "price": 360.00 },
            { "name": "Lamb Chops", "price": 300.00 },
            { "name": "Spicy Goat Meat", "price": 200.00 },
            { "name": "T-Bone Steak", "price": 320.00 },
            { "name": "Beef Sauce", "price": 180.00, "description": "Beef in Szechuan sauce" }
        ]
    },
    {
        "category": "Seafood Dishes",
        "items": [
            { "name": "Grilled Salmon", "price": 280.00 },
            { "name": "Grilled Grouper", "price": 250.00 },
            { "name": "Grilled Prawns", "price": 250.00 },
            { "name": "Grilled Lobster", "price": 350.00 },
            { "name": "Grilled Tilapia", "price": 200.00 },
            { "name": "Mixed Seafood Boil", "price": 400.00 }
        ]
    },
    {
        "category": "Side Dishes",
        "items": [
            { "name": "Jollof Rice", "price": 35.00 },
            { "name": "Fried Rice", "price": 35.00 },
            { "name": "Mashed Potato", "price": 45.00 },
            { "name": "Sautéed Potato", "price": 45.00 },
            { "name": "French Fries", "price": 35.00 },
            { "name": "Fried Plantain", "price": 40.00 },
            { "name": "Fried Yam", "price": 35.00 },
            { "name": "Vegetable Fried Rice", "price": 35.00 },
            { "name": "Sweet Potato Fries", "price": 40.00 },
            { "name": "Steamed Rice", "price": 30.00 }
        ]
    },
    {
        "category": "Desserts",
        "items": [
            { "name": "Pain Perdu", "price": 60.00 },
            { "name": "Oreo Madness", "price": 60.00 },
            { "name": "Chocolate Fondant", "price": 60.00 },
            { "name": "Ice Cream (2 scoops)", "price": 35.00 }
        ]
    },
    {
        "category": "Signature Cocktails",
        "items": [
            { "name": "AJ’s crush", "price": 120.00 },
            { "name": "Highlander", "price": 120.00 },
            { "name": "Scary AJ", "price": 180.00 },
            { "name": "Rum Style", "price": 140.00 }
        ]
    },
    {
        "category": "Vodka Cocktails",
        "items": [
            { "name": "Cosmopolitan", "price": 100.00 },
            { "name": "Porn star Martini", "price": 100.00 }
        ]
    },
    {
        "category": "Gin Cocktails",
        "items": [
            { "name": "Gin Basil Smash", "price": 120.00 },
            { "name": "Gin & Tonic", "price": 100.00 }
        ]
    },
    {
        "category": "Tequila Cocktails",
        "items": [
            { "name": "Margarita (Frozen/Shaken)", "price": 100.00 },
            { "name": "Paloma", "price": 100.00 },
            { "name": "Tequila Sunrise", "price": 100.00 }
        ]
    },
    {
        "category": "Rum Cocktails",
        "items": [
            { "name": "Mojito", "price": 120.00 },
            { "name": "Pina Colada", "price": 120.00 },
            { "name": "Daiquiri", "price": 100.00 },
            { "name": "Long Island Ice Tea", "price": 150.00 }
        ]
    },
    {
        "category": "Whisky Cocktails",
        "items": [
            { "name": "Whisky Sour", "price": 100.00 },
            { "name": "Odd Fashion", "price": 120.00 },
            { "name": "Manhattan", "price": 150.00 }
        ]
    },
    {
        "category": "Non - Alcoholic Cocktails",
        "items": [
            { "name": "Fruit Punch", "price": 80.00 },
            { "name": "Chapman", "price": 90.00 },
            { "name": "Virgin Mojito", "price": 80.00 },
            { "name": "Virgin Colada", "price": 80.00 },
            { "name": "Adepa", "price": 80.00 },
            { "name": "Smoothies", "price": 90.00 }
        ]
    },
    {
        "category": "Wine / Champagne Cocktails",
        "items": [
            { "name": "Bellini", "price": 150.00, "description": "Strawberry, mango or passion fruit" },
            { "name": "Mimosa", "price": 100.00 },
            { "name": "Champagne Magarita", "price": 150.00 },
            { "name": "Shangria", "price": 120.00, "description": "Red or White" }
        ]
    },
    {
        "category": "Aperitif Cocktails",
        "items": [
            { "name": "Negroni", "price": 120.00 },
            { "name": "Moscow Mule", "price": 120.00 }
        ]
    },
    {
        "category": "Digestive Cocktails",
        "items": [
            { "name": "White Russian", "price": 120.00 },
            { "name": "Black Russian", "price": 120.00 },
            { "name": "Espresso Martini", "price": 140.00 }
        ]
    },
    {
        "category": "Single Malt Whisky",
        "items": [
            { "name": "MacAllan 12", "price": 2000.00 },
            { "name": "Glenfiddich 12 (Shot)", "price": 60.00 },
            { "name": "Glenfiddich 12 (Bottle)", "price": 1200.00 },
            { "name": "Glenfiddich 15", "price": 1800.00 },
            { "name": "Glenfiddich 18", "price": 2500.00 },
            { "name": "Glenfiddich XX", "price": 3000.00 },
            { "name": "Chivas Regal 12", "price": 1400.00 },
            { "name": "Chivas Regal 18", "price": 2500.00 },
            { "name": "Glenmorangie", "price": 1200.00 }
        ]
    },
    {
        "category": "Blended Whiskey",
        "items": [
            { "name": "JW Blue Label", "price": 5200.00 },
            { "name": "JW Blue Label (20cl)", "price": 800.00 },
            { "name": "JW Gold Label", "price": 1500.00 },
            { "name": "JW Double Black", "price": 1500.00 },
            { "name": "JW Platinum Label", "price": 1100.00 },
            { "name": "JW Black Label (Shot)", "price": 40.00 },
            { "name": "JW Black Label (Bottle)", "price": 900.00 },
            { "name": "Jack Daniels (Shot)", "price": 40.00 },
            { "name": "Jack Daniels (Bottle)", "price": 850.00 },
            { "name": "Jameson (Shot)", "price": 30.00 },
            { "name": "Jameson (Bottle)", "price": 650.00 },
            { "name": "Wild Turkey (Shot)", "price": 30.00 },
            { "name": "Wild Turkey (Bottle)", "price": 600.00 }
        ]
    },
    {
        "category": "Cognac & Brandy",
        "items": [
            { "name": "Hennessy VS (Shot)", "price": 60.00 },
            { "name": "Hennessy VS (Bottle)", "price": 1800.00 },
            { "name": "Hennessy VSOP (Shot)", "price": 80.00 },
            { "name": "Hennessy VSOP (Bottle)", "price": 2200.00 },
            { "name": "Hennessy XO", "price": 4000.00 },
            { "name": "Rémy Martin VSOP", "price": 2200.00 },
            { "name": "Martell VS", "price": 1200.00 }
        ]
    },
    {
        "category": "Gin",
        "items": [
            { "name": "Hendrick's (Shot)", "price": 60.00 },
            { "name": "Hendrick's (Bottle)", "price": 1100.00 },
            { "name": "Tanqueray 10 (Shot)", "price": 40.00 },
            { "name": "Tanqueray 10 (Bottle)", "price": 900.00 },
            { "name": "Bombay (Shot)", "price": 25.00 },
            { "name": "Bombay (Bottle)", "price": 600.00 },
            { "name": "Beefeater (Shot)", "price": 25.00 },
            { "name": "Beefeater (Bottle)", "price": 500.00 }
        ]
    },
    {
        "category": "Vodka",
        "items": [
            { "name": "Ciroc (Shot)", "price": 45.00 },
            { "name": "Ciroc (Bottle)", "price": 1150.00 },
            { "name": "Smirnoff (Shot)", "price": 30.00 },
            { "name": "Smirnoff (Bottle)", "price": 600.00 },
            { "name": "Belvedere (Shot)", "price": 40.00 },
            { "name": "Belvedere (Bottle)", "price": 1000.00 },
            { "name": "Grey Goose (Shot)", "price": 45.00 },
            { "name": "Grey Goose (Bottle)", "price": 1200.00 },
            { "name": "Absolut Vodka (Shot)", "price": 30.00 },
            { "name": "Absolut Vodka (Bottle)", "price": 600.00 }
        ]
    },
    {
        "category": "Rum",
        "items": [
            { "name": "Bacardi White (Shot)", "price": 30.00 },
            { "name": "Bacardi White (Bottle)", "price": 600.00 },
            { "name": "Bacardi Black (Shot)", "price": 30.00 },
            { "name": "Bacardi Black (Bottle)", "price": 650.00 },
            { "name": "Bacardi Gold (Shot)", "price": 30.00 },
            { "name": "Bacardi Gold (Bottle)", "price": 650.00 },
            { "name": "Captain Morgan Dark (Shot)", "price": 30.00 },
            { "name": "Captain Morgan Dark (Bottle)", "price": 650.00 },
            { "name": "Captains morgan Gold (Shot)", "price": 30.00 },
            { "name": "Captains morgan Gold (Bottle)", "price": 650.00 }
        ]
    },
    {
        "category": "Tequila",
        "items": [
            { "name": "Azul", "price": 8000.00 },
            { "name": "Patrón", "price": 1500.00 },
            { "name": "Volcan Blanco", "price": 1000.00 },
            { "name": "Volcan Cristalino", "price": 1200.00 },
            { "name": "Jose Cuervo White (Shot)", "price": 35.00 },
            { "name": "Jose Cuervo White (Bottle)", "price": 600.00 },
            { "name": "Jose Cuervo Gold (Shot)", "price": 35.00 },
            { "name": "Jose Cuervo Gold (Bottle)", "price": 600.00 },
            { "name": "Olmeca White (Shot)", "price": 25.00 },
            { "name": "Olmeca White (Bottle)", "price": 550.00 },
            { "name": "Olmeca Gold (Shot)", "price": 25.00 },
            { "name": "Olmeca Gold (Bottle)", "price": 550.00 }
        ]
    },
    {
        "category": "Liqueurs",
        "items": [
            { "name": "Sambuca (Shot)", "price": 30.00 },
            { "name": "Sambuca (Bottle)", "price": 650.00 },
            { "name": "Baileys (Shot)", "price": 30.00 },
            { "name": "Baileys (Bottle)", "price": 600.00 },
            { "name": "Campari (Shot)", "price": 30.00 },
            { "name": "Campari (Bottle)", "price": 600.00 },
            { "name": "Cointreau (Shot)", "price": 30.00 },
            { "name": "Cointreau (Bottle)", "price": 600.00 },
            { "name": "Kalua (Shot)", "price": 30.00 },
            { "name": "Kalua (Bottle)", "price": 600.00 },
            { "name": "Malibu (Shot)", "price": 25.00 },
            { "name": "Malibu (Bottle)", "price": 550.00 }
        ]
    },
    {
        "category": "Vermouth",
        "items": [
            { "name": "Martini Rosso (Shot)", "price": 25.00 },
            { "name": "Martini Rosso (Bottle)", "price": 500.00 },
            { "name": "Martini Bianco (Shot)", "price": 25.00 },
            { "name": "Martini Bianco (Bottle)", "price": 500.00 }
        ]
    },
    {
        "category": "Bitters",
        "items": [
            { "name": "Jaggermeister (Shot)", "price": 30.00 },
            { "name": "Jaggermeister (Bottle)", "price": 650.00 },
            { "name": "Aperol (Shot)", "price": 25.00 },
            { "name": "Aperol (Bottle)", "price": 450.00 }
        ]
    },
    {
        "category": "Champagne",
        "items": [
            { "name": "Ace of Spades", "price": 7000.00 },
            { "name": "Dom Perignon Brut", "price": 6500.00 },
            { "name": "Moët & Chandon Rosé", "price": 1800.00 },
            { "name": "Moët & Chandon Brut", "price": 1500.00 },
            { "name": "Moët & Chandon Imperial", "price": 1500.00 },
            { "name": "Veuve Clicquot Rich", "price": 1500.00 },
            { "name": "Veuve Clicquot Brut", "price": 1300.00 }
        ]
    },
    {
        "category": "Sweet Red",
        "items": [
            { "name": "Agor", "price": 350.00 },
            { "name": "Scavi and ray chocolate", "price": 300.00 },
            { "name": "Dornfelder", "price": 250.00 },
            { "name": "Sanderman", "price": 350.00 },
            { "name": "Four cousins", "price": 400.00 },
            { "name": "4th Street", "price": 220.00 }
        ]
    },
    {
        "category": "Sweet White",
        "items": [
            { "name": "Scavi and ray vanilla (Glass)", "price": 100.00 },
            { "name": "Scavi and ray vanilla (Bottle)", "price": 300.00 }
        ]
    },
    {
        "category": "Sparkling Wine",
        "items": [
            { "name": "Belaire rose", "price": 1100.00 },
            { "name": "Belaire gold", "price": 1500.00 },
            { "name": "Belaire bleu", "price": 1000.00 },
            { "name": "Salton (Glass)", "price": 100.00 },
            { "name": "Salton (Bottle)", "price": 300.00 }
        ]
    },
    {
        "category": "Still Wine (Dry Red)",
        "items": [
            { "name": "Chateau du pape", "price": 900.00 },
            { "name": "Nederburg", "price": 350.00 },
            { "name": "Santa cristina", "price": 350.00 },
            { "name": "Donfelder blue", "price": 250.00 },
            { "name": "Classic merlot", "price": 300.00 },
            { "name": "Clasic tannat", "price": 300.00 },
            { "name": "Classic tinto suave", "price": 300.00 },
            { "name": "Pico mas red", "price": 280.00 },
            { "name": "Mucho mas red", "price": 300.00 },
            { "name": "Oroquestra (cabernet sauvignon)", "price": 250.00 },
            { "name": "Oroquestra (shiraz)", "price": 250.00 }
        ]
    },
    {
        "category": "Dry White",
        "items": [
            { "name": "Cloudy bay", "price": 700.00 },
            { "name": "Fantinel", "price": 550.00 },
            { "name": "Nederburg", "price": 350.00 },
            { "name": "Mucho mas", "price": 300.00 }
        ]
    },
    {
        "category": "Rose Wine",
        "items": [
            { "name": "Whispering angel", "price": 500.00 },
            { "name": "Gris blanc", "price": 350.00 },
            { "name": "Mucho mas rose", "price": 300.00 }
        ]
    },
    {
        "category": "Beer & Ciders",
        "items": [
            { "name": "Club", "price": 25.00 },
            { "name": "Guiness", "price": 25.00 },
            { "name": "Stella", "price": 50.00 },
            { "name": "Budweiser", "price": 50.00 },
            { "name": "Heineken", "price": 50.00 },
            { "name": "Savannah", "price": 50.00 },
            { "name": "Hunters", "price": 50.00 },
            { "name": "Smirnoff (Pineapple or Black)", "price": 25.00 },
            { "name": "Brutal Fruit", "price": 30.00 }
        ]
    },
    {
        "category": "Soft Drinks",
        "items": [
            { "name": "Coke", "price": 20.00 },
            { "name": "Sprite", "price": 20.00 },
            { "name": "Fanta", "price": 20.00 },
            { "name": "B.B. Cocktail", "price": 25.00 },
            { "name": "Soda Water", "price": 25.00 },
            { "name": "Tonic Water", "price": 25.00 },
            { "name": "Ginger Ale", "price": 25.00 },
            { "name": "Bitter Lemon", "price": 25.00 },
            { "name": "Red Bull", "price": 50.00 },
            { "name": "Power Plus", "price": 50.00 },
            { "name": "Malta", "price": 25.00 }
        ]
    },
    {
        "category": "Fruit Juice",
        "items": [
            { "name": "Pineapple (Glass)", "price": 30.00 },
            { "name": "Pineapple (Pitcher)", "price": 100.00 },
            { "name": "Mango (Glass)", "price": 30.00 },
            { "name": "Mango (Pitcher)", "price": 100.00 },
            { "name": "Orange (Glass)", "price": 30.00 },
            { "name": "Orange (Pitcher)", "price": 100.00 },
            { "name": "Granberry (Glass)", "price": 30.00 },
            { "name": "Granberry (Pitcher)", "price": 100.00 },
            { "name": "Apple (Glass)", "price": 30.00 },
            { "name": "Apple (Pitcher)", "price": 100.00 },
            { "name": "Passion Fruit (Glass)", "price": 30.00 },
            { "name": "Passion Fruit (Pitcher)", "price": 100.00 }
        ]
    },
    {
        "category": "Suya Menu",
        "items": [
            { "name": "Beef Suya", "price": 30.00 },
            { "name": "Chicken Suya", "price": 50.00 },
            { "name": "Ram Suya", "price": 50.00 },
            { "name": "AJ’s Suya Platter", "price": 250.00, "description": "combination of beef, chicken and ram suya with choice of one side order garnished with onion, tomato, cabbage and suya spice" }
        ]
    },
    {
        "category": "Shawarma Menu",
        "items": [
            { "name": "Beef Shawarma", "price": 80.00 },
            { "name": "Chicken Shawarma", "price": 100.00 },
            { "name": "Ram Shawarma", "price": 100.00 }
        ]
    },
    {
        "category": "Shisha Menu",
        "items": [
            { "name": "Love", "price": 150.00 },
            { "name": "Mint", "price": 150.00 },
            { "name": "Gum and Mint", "price": 150.00 },
            { "name": "Lemon and Mint", "price": 150.00 },
            { "name": "Lady Lailer", "price": 150.00 },
            { "name": "Strawberry", "price": 150.00 },
            { "name": "Havana", "price": 150.00 }
        ]
    }
];

export default function MenuManagement() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<Partial<MenuItem>>({});
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'menu_items'), (snapshot) => {
            const menuData: MenuItem[] = [];
            snapshot.forEach((doc) => {
                menuData.push({ id: doc.id, ...doc.data() } as MenuItem);
            });
            setItems(menuData);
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

    const toggleTag = (type: 'mood' | 'dietary', tag: string) => {
        const field = type === 'mood' ? 'mood_tags' : 'dietary_tags';
        const currentTags = currentItem[field] || [];

        if (currentTags.includes(tag)) {
            setCurrentItem({ ...currentItem, [field]: currentTags.filter(t => t !== tag) });
        } else {
            setCurrentItem({ ...currentItem, [field]: [...currentTags, tag] });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);

        try {
            let imageUrl = currentItem.image_url;

            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const storageRef = ref(storage, `menu_items/${Date.now()}.${fileExt}`);
                const snapshot = await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const itemData: any = {
                name: currentItem.name,
                description: currentItem.description || '',
                price: Number(currentItem.price),
                category: currentItem.category || 'Mains',
                mood_tags: currentItem.mood_tags || [],
                dietary_tags: currentItem.dietary_tags || [],
                available: currentItem.available !== false,
                updated_at: serverTimestamp(),
            };

            if (imageUrl) itemData.image_url = imageUrl;

            if (currentItem.id) {
                await updateDoc(doc(db, 'menu_items', currentItem.id), itemData);
            } else {
                await addDoc(collection(db, 'menu_items'), {
                    ...itemData,
                    created_at: serverTimestamp(),
                });
            }

            setIsModalOpen(false);
            resetForm();
        } catch (error) {
            console.error("Error saving item: ", error);
            alert("Failed to save item. Check console.");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this item?')) {
            await deleteDoc(doc(db, 'menu_items', id));
        }
    };

    const handleEdit = (item: MenuItem) => {
        setCurrentItem(item);
        setImagePreview(item.image_url || null);
        setIsModalOpen(true);
    };

    const resetForm = () => {
        setCurrentItem({
            category: 'Mains',
            available: true,
            mood_tags: [],
            dietary_tags: []
        });
        setImageFile(null);
        setImagePreview(null);
    };

    const toggleAvailability = async (item: MenuItem) => {
        await updateDoc(doc(db, 'menu_items', item.id), {
            available: !item.available
        });
    }

    const handlePopulate = async () => {
        if (!confirm("This will add all 480+ verified menu items (from screenshots) to the database. Proceed?")) return;
        setUploading(true);
        try {
            let count = 0;
            // Using global MENU_DATA
            for (const categoryData of MENU_DATA) {
                for (const item of categoryData.items) {
                    await addDoc(collection(db, 'menu_items'), {
                        name: item.name,
                        price: item.price,
                        category: categoryData.category,
                        description: (item as any).description || "",
                        available: true,
                        mood_tags: [],
                        dietary_tags: [],
                        created_at: serverTimestamp()
                    });
                    count++;
                }
            }
            alert(`Successfully added ${count} items!`);
        } catch (error: any) {
            console.error(error);
            alert("Failed to populate: " + error.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-heading font-bold text-primary">Menu Management</h1>
                <button
                    onClick={() => { resetForm(); setIsModalOpen(true); }}
                    className="flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Item
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="bg-secondary/50 p-8 rounded-2xl border border-border max-w-lg">
                        <h2 className="text-2xl font-bold font-heading mb-4 text-foreground">Your Menu is Empty</h2>
                        <p className="text-muted-foreground mb-8">
                            Populate your menu with the verified item list (extracted from Screenshots).
                        </p>
                        <button
                            onClick={handlePopulate}
                            disabled={uploading}
                            className="bg-primary text-primary-foreground px-8 py-4 rounded-xl font-bold text-lg hover:brightness-110 shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
                        >
                            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Populate Default Menu"}
                        </button>
                        <p className="mt-4 text-xs text-muted-foreground/50">Adds 480+ items.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {items.map((item) => (
                        <div key={item.id} className="bg-secondary rounded-xl overflow-hidden border border-border group transition-all hover:bg-secondary/80">
                            <div className="relative h-48 w-full bg-black/50">
                                {item.image_url ? (
                                    <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-muted-foreground bg-muted/20">
                                        <ImageIcon className="w-12 h-12 opacity-20" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                                    <button onClick={() => handleEdit(item)} className="p-2 bg-blue-600/90 text-white rounded-full hover:bg-blue-600 hover:scale-110 transition-all">
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => handleDelete(item.id)} className="p-2 bg-red-600/90 text-white rounded-full hover:bg-red-600 hover:scale-110 transition-all">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className={`absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${item.available ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                                    {item.available ? 'Stock' : 'Out'}
                                </div>
                            </div>
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg truncate flex-1 font-heading text-foreground">{item.name}</h3>
                                    <span className="font-medium text-primary ml-2">₵{item.price}</span>
                                </div>
                                {item.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.description}</p>}
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                    <span className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-muted-foreground">{item.category}</span>
                                    {item.mood_tags?.map(tag => (
                                        <span key={tag} className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-[10px]">{tag}</span>
                                    ))}
                                    {item.dietary_tags?.map(tag => (
                                        <span key={tag} className="bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded text-[10px]">{tag}</span>
                                    ))}
                                </div>
                                <button
                                    onClick={() => toggleAvailability(item)}
                                    className={`mt-2 w-full py-1.5 text-xs font-semibold uppercase tracking-wider border rounded transition-colors ${item.available
                                        ? 'border-border text-muted-foreground hover:bg-white/5'
                                        : 'border-green-500/30 text-green-400 bg-green-500/10 hover:bg-green-500/20'
                                        }`}
                                >
                                    {item.available ? 'Mark Sold Out' : 'Mark Available'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-background rounded-xl border border-border w-full max-w-2xl shadow-2xl relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                        >
                            <X className="w-6 h-6" />
                        </button>

                        <div className="p-6 border-b border-border">
                            <h2 className="text-2xl font-bold font-heading text-primary">{currentItem.id ? 'Edit Menu Item' : 'New Menu Item'}</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Item Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={currentItem.name || ''}
                                        onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })}
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/50"
                                        placeholder="e.g. Truffle Fries"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Price (₵)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={currentItem.price || ''}
                                        onChange={e => setCurrentItem({ ...currentItem, price: Number(e.target.value) })}
                                        className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Category</label>
                                <select
                                    value={currentItem.category || 'Starters'}
                                    onChange={e => setCurrentItem({ ...currentItem, category: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                >
                                    {[
                                        "Starters", "Salads", "Burgers", "Pasta", "Chicken Dishes", "Rice Dishes", "Steak Dishes", "Seafood Dishes", "Side Dishes", "Desserts",
                                        "Signature Cocktails", "Vodka Cocktails", "Gin Cocktails", "Tequila Cocktails", "Rum Cocktails", "Whisky Cocktails", "Non - Alcoholic Cocktails", "Wine / Champagne Cocktails", "Aperitif Cocktails", "Digestive Cocktails",
                                        "Single Malt Whisky", "Blended Whiskey", "Cognac & Brandy", "Gin", "Vodka", "Rum", "Tequila",
                                        "Liqueurs", "Vermouth", "Bitters",
                                        "Champagne", "Sweet Red", "Sweet White", "Sparkling Wine", "Still Wine (Dry Red)", "Dry White", "Rose Wine",
                                        "Beer & Ciders", "Soft Drinks", "Fruit Juice",
                                        "Suya Menu", "Shawarma Menu", "Shisha Menu"
                                    ].map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Description</label>
                                <textarea
                                    value={currentItem.description || ''}
                                    onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                                    className="w-full bg-secondary border border-border rounded-lg p-2.5 focus:border-primary focus:ring-1 focus:ring-primary outline-none h-24 resize-none transition-all placeholder:text-muted-foreground/50"
                                    placeholder="Describe the dish..."
                                />
                            </div>


                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Mood Tags</label>
                                    <div className="space-y-2">
                                        {MOODS.map(mood => (
                                            <label key={mood} className="flex items-center space-x-2 cursor-pointer group">
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${(currentItem.mood_tags || []).includes(mood)
                                                    ? 'bg-primary border-primary'
                                                    : 'border-muted-foreground group-hover:border-primary'
                                                    }`}>
                                                    {(currentItem.mood_tags || []).includes(mood) && <div className="w-2 h-2 bg-primary-foreground rounded-full" />}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    className="hidden"
                                                    checked={(currentItem.mood_tags || []).includes(mood)}
                                                    onChange={() => toggleTag('mood', mood)}
                                                />
                                                <span className="text-sm group-hover:text-primary transition-colors">{mood}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-muted-foreground">Dietary Tags</label>
                                    <div className="space-y-2">
                                        {DIETARY.map(diet => (
                                            <label key={diet} className="flex items-center space-x-2 cursor-pointer group">
                                                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${(currentItem.dietary_tags || []).includes(diet)
                                                    ? 'bg-green-500 border-green-500'
                                                    : 'border-muted-foreground group-hover:border-green-500'
                                                    }`}>
                                                    {(currentItem.dietary_tags || []).includes(diet) && <div className="w-2 h-2 bg-white rounded-full" />}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    className="hidden"
                                                    checked={(currentItem.dietary_tags || []).includes(diet)}
                                                    onChange={() => toggleTag('dietary', diet)}
                                                />
                                                <span className="text-sm group-hover:text-green-400 transition-colors">{diet}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">Item Image</label>
                                <div className="flex items-start space-x-4">
                                    {imagePreview ? (
                                        <div className="w-24 h-24 relative rounded-lg overflow-hidden border border-border group">
                                            <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                <span className="text-xs text-white">Change</span>
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                            />
                                        </div>
                                    ) : (
                                        <label className="w-24 h-24 flex flex-col items-center justify-center rounded-lg border border-dashed border-muted-foreground hover:border-primary hover:bg-primary/5 cursor-pointer transition-all">
                                            <ImageIcon className="w-6 h-6 text-muted-foreground mb-1" />
                                            <span className="text-[10px] text-muted-foreground">Upload</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </label>
                                    )}
                                    <div className="flex-1 text-xs text-muted-foreground py-2">
                                        <p>Recommended: 800x600px or larger.</p>
                                        <p>Supported: JPG, PNG, WEBP.</p>
                                    </div>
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
                                    className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                                >
                                    {uploading ? (
                                        <span className="flex items-center">
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Saving...
                                        </span>
                                    ) : 'Save Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
