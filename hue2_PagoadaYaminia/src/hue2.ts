/* =========================
   1) Hilfsfunktionen/Guards
   ========================= */

function byId<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) {
        // Harte Absicherung: lieber klarer Fehler statt "possibly undefined"
        throw new Error(`Element mit ID "${id}" nicht gefunden.`);
    }
    return el as T;
}

function isPositiveInt(n: number): boolean {
    return Number.isInteger(n) && n > 0;
}

function clamp(min: number, v: number, max: number): number {
    return Math.max(min, Math.min(max, v));
}

function safeText(s: unknown): string {
    return typeof s === "string" ? s : "";
}

/* =========================
   2) Domänen-Typen
   ========================= */

enum ProductCategory {
    Electronics = 0,
    Clothing = 1,
    HomeAppliances = 2,
    Books = 3,
    Toys = 4,
}

interface Product {
    id: number;
    name: string;
    price: number;
    category: ProductCategory;
    stock: number; // verfügbare Anzahl auf Lager
}

interface CartItem {
    product: Product;
    quantity: number;
    userId: string;
}

interface Order {
    orderId: number;
    userId: string;
    items: CartItem[];
    total: number;
    paymentStatus: "Pending" | "Paid" | "Failed";
}

/* =========================
   3) Produktverwaltung
   ========================= */

class ProductManager {
    private products: Product[] = [];
    private lastOrderId = 0;

    addProduct(p: Product): void {
        // Absicherung: keine Duplikate per ID
        const exists = this.products.some((x) => x.id === p.id);
        if (!exists) {
            this.products.push(p);
        } else {
            console.warn(`Produkt #${p.id} existiert bereits und wurde nicht erneut hinzugefügt.`);
        }
    }

    findById(id: number): Product | null {
        const p = this.products.find((x) => x.id === id);
        return p ?? null;
    }

    findByName(name: string): Product[] {
        const q = name.trim().toLowerCase();
        if (!q) return [];
        return this.products.filter((p) => p.name.toLowerCase().includes(q));
    }

    displayAllProducts(): void {
        console.table(this.products);
    }

    displayProductsByCategory(category: ProductCategory): void {
        console.table(this.products.filter((p) => p.category === category));
    }

    updateProductStock(productId: number, newStock: number): void {
        const p = this.findById(productId);
        if (p) {
            p.stock = Math.max(0, Math.floor(newStock));
        } else {
            console.warn(`updateProductStock: Produkt #${productId} nicht gefunden.`);
        }
    }

    placeOrder(userId: string, cart: CartItem[]): Order | null {
        const userItems = cart.filter((c) => c.userId === userId);
        if (userItems.length === 0) return null;

        const total = userItems.reduce((s, c) => s + c.product.price * c.quantity, 0);
        const order: Order = {
            orderId: ++this.lastOrderId,
            userId,
            items: userItems.map((i) => ({ ...i })), // flache Kopie
            total,
            paymentStatus: "Pending",
        };
        return order;
    }

    async processPayment(order: Order): Promise<boolean> {
        order.paymentStatus = "Pending";
        try {
            await new Promise<void>((resolve, reject) => {
                setTimeout(() => {
                    // einfache 90%-Erfolgswahrscheinlichkeit
                    Math.random() > 0.1 ? resolve() : reject(new Error("Payment failed"));
                }, 600);
            });
            order.paymentStatus = "Paid";
            return true;
        } catch {
            order.paymentStatus = "Failed";
            return false;
        }
    }
}

/* =========================
   4) Warenkorb-Operationen
   ========================= */

function addToCart(
    product: Product,
    quantity: number,
    userId: string,
    cart: CartItem[]
): void {
    // Menge absichern
    const qty = clamp(1, Math.floor(quantity), Math.min(product.stock, 999));

    // vorhandenes Item für denselben User + Produkt?
    const existing = cart.find((c) => c.userId === userId && c.product.id === product.id);

    if (existing) {
        const newQty = clamp(1, existing.quantity + qty, 999);
        // Zusätzlich Lager prüfen (vereinfacht: nicht mehr als Produkt-Stock)
        existing.quantity = Math.min(newQty, product.stock);
        console.log(`🛒 Menge erhöht: #${product.id} → ${existing.quantity} (User: ${userId})`);
    } else {
        cart.push({ product, quantity: qty, userId });
        console.log(`🛒 Hinzugefügt: #${product.id} (${product.name}) x${qty} (User: ${userId})`);
    }
}

function removeFromCart(
    productId: number,
    userId: string,
    cart: CartItem[]
): void {
    const idx = cart.findIndex((c) => c.product.id === productId && c.userId === userId);
    if (idx !== -1) {
        cart.splice(idx, 1);
        console.log(`🗑️ Entfernt: #${productId} (User: ${userId})`);
    } else {
        console.warn(`removeFromCart: Item #${productId} für ${userId} nicht gefunden.`);
    }
}

function getCartTotal(userId: string, cart: CartItem[]): number {
    return cart
        .filter((c) => c.userId === userId)
        .reduce((sum, c) => sum + c.product.price * c.quantity, 0);
}

/* =========================
   5) Persistenz (LocalStorage)
   ========================= */

function loadCart(userId: string): CartItem[] {
    try {
        const raw = localStorage.getItem(`cart:${userId}`);
        const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
        // Sanitize: nur valide Items mit gültigem Produkt/Quantity übernehmen
        return parsed.filter(
            (it) =>
                typeof it === "object" &&
                it !== null &&
                typeof (it as CartItem).userId === "string" &&
                typeof (it as CartItem).quantity === "number" &&
                (it as CartItem).quantity > 0 &&
                typeof (it as CartItem).product === "object" &&
                (it as CartItem).product !== null
        );
    } catch {
        return [];
    }
}

function saveCart(userId: string, cart: CartItem[]): void {
    try {
        const userItems = cart.filter((c) => c.userId === userId);
        localStorage.setItem(`cart:${userId}`, JSON.stringify(userItems));
    } catch {
        // Ignorieren – z. B. Storage voll oder geblockt
    }
}

/* =========================
   6) Demo-Daten
   ========================= */

const pm = new ProductManager();
pm.addProduct({ id: 1, name: "Kopfhörer Pro", price: 129.9, category: ProductCategory.Electronics, stock: 15 });
pm.addProduct({ id: 2, name: "Hoodie Warm Spring", price: 59.0, category: ProductCategory.Clothing, stock: 30 });
pm.addProduct({ id: 3, name: "Espressokocher 6T", price: 34.5, category: ProductCategory.HomeAppliances, stock: 20 });
pm.addProduct({ id: 4, name: "Roman: Der Tannenbaum", price: 12.0, category: ProductCategory.Books, stock: 50 });
pm.addProduct({ id: 5, name: "Bauklotz-Set 120", price: 22.5, category: ProductCategory.Toys, stock: 40 });

/* =========================
   7) App-Status
   ========================= */

const CURRENT_USER = "guest";
const cart: CartItem[] = loadCart(CURRENT_USER);

/* =========================
   8) DOM-Interaktion
   ========================= */

function initUI(): void {
    // Harte Guards – kein undefined
    const input = byId<HTMLInputElement>("inputText");
    const btn = byId<HTMLButtonElement>("runBtn");
    const out = byId<HTMLParagraphElement>("output");

    // Button-Klick: Produkt suchen & (falls vorhanden) hinzufügen
    btn.addEventListener("click", () => {
        const query = safeText(input.value).trim();
        if (!query) {
            out.textContent = "Bitte einen Suchbegriff eingeben.";
            return;
        }

        const matches = pm.findByName(query);
        if (matches.length === 0) {
            out.textContent = `Kein Produkt gefunden zu: "${query}"`;
            return;
        }

        // Nimm das erste Match (einfachste Variante)
        const product = matches[0];

        if (product && product.stock <= 0) {
            out.textContent = `Leider nicht auf Lager: ${product.name}`;
            return;
        }

        addToCart(product!, 1, CURRENT_USER, cart);
        saveCart(CURRENT_USER, cart);

        const total = getCartTotal(CURRENT_USER, cart).toFixed(2);
        out.textContent = `Zum Warenkorb hinzugefügt: ${product!.name}. Aktuelle Summe: € ${total}`;
    });
}

// DOMContentLoaded, damit die Elemente sicher existieren
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUI);
} else {
    initUI();
}