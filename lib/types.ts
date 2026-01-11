export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    mood_tags?: string[];
    dietary_tags?: string[];
    image_url?: string;
    available: boolean;
    created_at: any; // Firestore Timestamp
    updated_at?: any;
}

export interface Event {
    id: string;
    title: string;
    description: string;
    date: any; // Firestore Timestamp
    time: string;
    image_url?: string;
    type: string;
    featured: boolean;
}

export interface Reservation {
    id: string;
    customer_name: string;
    email: string;
    phone: string;
    date: any; // Firestore Timestamp
    time: string;
    party_size: number;
    special_requests?: string;
    status: "pending" | "confirmed" | "completed" | "cancelled";
    created_at: any;
}

export interface SiteSettings {
    hours: Record<string, string>;
    social_links: Record<string, string>;
    contact: {
        phone: string;
        email: string;
        address: string;
    };
    current_vibe?: string;
    announcement_banner?: {
        enabled: boolean;
        message: string;
        link?: string;
    };
}

export interface OrderItem {
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
}

export interface Order {
    id: string;
    tableNumber: string;
    items: OrderItem[];
    totalAmount: number;
    status: "pending" | "preparing" | "ready" | "completed" | "cancelled";
    createdAt: any; // Firestore Timestamp
    customerNote?: string;
}
