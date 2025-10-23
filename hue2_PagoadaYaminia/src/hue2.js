/* =========================
   1) Hilfsfunktionen/Guards
   ========================= */
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
function byId(id) {
    var el = document.getElementById(id);
    if (!el) {
        // Harte Absicherung: lieber klarer Fehler statt "possibly undefined"
        throw new Error("Element mit ID \"".concat(id, "\" nicht gefunden."));
    }
    return el;
}
function isPositiveInt(n) {
    return Number.isInteger(n) && n > 0;
}
function clamp(min, v, max) {
    return Math.max(min, Math.min(max, v));
}
function safeText(s) {
    return typeof s === "string" ? s : "";
}
/* =========================
   2) Domänen-Typen
   ========================= */
var ProductCategory;
(function (ProductCategory) {
    ProductCategory[ProductCategory["Electronics"] = 0] = "Electronics";
    ProductCategory[ProductCategory["Clothing"] = 1] = "Clothing";
    ProductCategory[ProductCategory["HomeAppliances"] = 2] = "HomeAppliances";
    ProductCategory[ProductCategory["Books"] = 3] = "Books";
    ProductCategory[ProductCategory["Toys"] = 4] = "Toys";
})(ProductCategory || (ProductCategory = {}));
/* =========================
   3) Produktverwaltung
   ========================= */
var ProductManager = /** @class */ (function () {
    function ProductManager() {
        this.products = [];
        this.lastOrderId = 0;
    }
    ProductManager.prototype.addProduct = function (p) {
        // Absicherung: keine Duplikate per ID
        var exists = this.products.some(function (x) { return x.id === p.id; });
        if (!exists) {
            this.products.push(p);
        }
        else {
            console.warn("Produkt #".concat(p.id, " existiert bereits und wurde nicht erneut hinzugef\u00FCgt."));
        }
    };
    ProductManager.prototype.findById = function (id) {
        var p = this.products.find(function (x) { return x.id === id; });
        return p !== null && p !== void 0 ? p : null;
    };
    ProductManager.prototype.findByName = function (name) {
        var q = name.trim().toLowerCase();
        if (!q)
            return [];
        return this.products.filter(function (p) { return p.name.toLowerCase().includes(q); });
    };
    ProductManager.prototype.displayAllProducts = function () {
        console.table(this.products);
    };
    ProductManager.prototype.displayProductsByCategory = function (category) {
        console.table(this.products.filter(function (p) { return p.category === category; }));
    };
    ProductManager.prototype.updateProductStock = function (productId, newStock) {
        var p = this.findById(productId);
        if (p) {
            p.stock = Math.max(0, Math.floor(newStock));
        }
        else {
            console.warn("updateProductStock: Produkt #".concat(productId, " nicht gefunden."));
        }
    };
    ProductManager.prototype.placeOrder = function (userId, cart) {
        var userItems = cart.filter(function (c) { return c.userId === userId; });
        if (userItems.length === 0)
            return null;
        var total = userItems.reduce(function (s, c) { return s + c.product.price * c.quantity; }, 0);
        var order = {
            orderId: ++this.lastOrderId,
            userId: userId,
            items: userItems.map(function (i) { return (__assign({}, i)); }), // flache Kopie
            total: total,
            paymentStatus: "Pending",
        };
        return order;
    };
    ProductManager.prototype.processPayment = function (order) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        order.paymentStatus = "Pending";
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, new Promise(function (resolve, reject) {
                                setTimeout(function () {
                                    // einfache 90%-Erfolgswahrscheinlichkeit
                                    Math.random() > 0.1 ? resolve() : reject(new Error("Payment failed"));
                                }, 600);
                            })];
                    case 2:
                        _b.sent();
                        order.paymentStatus = "Paid";
                        return [2 /*return*/, true];
                    case 3:
                        _a = _b.sent();
                        order.paymentStatus = "Failed";
                        return [2 /*return*/, false];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    return ProductManager;
}());
/* =========================
   4) Warenkorb-Operationen
   ========================= */
function addToCart(product, quantity, userId, cart) {
    // Menge absichern
    var qty = clamp(1, Math.floor(quantity), Math.min(product.stock, 999));
    // vorhandenes Item für denselben User + Produkt?
    var existing = cart.find(function (c) { return c.userId === userId && c.product.id === product.id; });
    if (existing) {
        var newQty = clamp(1, existing.quantity + qty, 999);
        // Zusätzlich Lager prüfen (vereinfacht: nicht mehr als Produkt-Stock)
        existing.quantity = Math.min(newQty, product.stock);
        console.log("\uD83D\uDED2 Menge erh\u00F6ht: #".concat(product.id, " \u2192 ").concat(existing.quantity, " (User: ").concat(userId, ")"));
    }
    else {
        cart.push({ product: product, quantity: qty, userId: userId });
        console.log("\uD83D\uDED2 Hinzugef\u00FCgt: #".concat(product.id, " (").concat(product.name, ") x").concat(qty, " (User: ").concat(userId, ")"));
    }
}
function removeFromCart(productId, userId, cart) {
    var idx = cart.findIndex(function (c) { return c.product.id === productId && c.userId === userId; });
    if (idx !== -1) {
        cart.splice(idx, 1);
        console.log("\uD83D\uDDD1\uFE0F Entfernt: #".concat(productId, " (User: ").concat(userId, ")"));
    }
    else {
        console.warn("removeFromCart: Item #".concat(productId, " f\u00FCr ").concat(userId, " nicht gefunden."));
    }
}
function getCartTotal(userId, cart) {
    return cart
        .filter(function (c) { return c.userId === userId; })
        .reduce(function (sum, c) { return sum + c.product.price * c.quantity; }, 0);
}
/* =========================
   5) Persistenz (LocalStorage)
   ========================= */
function loadCart(userId) {
    try {
        var raw = localStorage.getItem("cart:".concat(userId));
        var parsed = raw ? JSON.parse(raw) : [];
        // Sanitize: nur valide Items mit gültigem Produkt/Quantity übernehmen
        return parsed.filter(function (it) {
            return typeof it === "object" &&
                it !== null &&
                typeof it.userId === "string" &&
                typeof it.quantity === "number" &&
                it.quantity > 0 &&
                typeof it.product === "object" &&
                it.product !== null;
        });
    }
    catch (_a) {
        return [];
    }
}
function saveCart(userId, cart) {
    try {
        var userItems = cart.filter(function (c) { return c.userId === userId; });
        localStorage.setItem("cart:".concat(userId), JSON.stringify(userItems));
    }
    catch (_a) {
        // Ignorieren – z. B. Storage voll oder geblockt
    }
}
/* =========================
   6) Demo-Daten
   ========================= */
var pm = new ProductManager();
pm.addProduct({ id: 1, name: "Kopfhörer Pro", price: 129.9, category: ProductCategory.Electronics, stock: 15 });
pm.addProduct({ id: 2, name: "Hoodie Warm Spring", price: 59.0, category: ProductCategory.Clothing, stock: 30 });
pm.addProduct({ id: 3, name: "Espressokocher 6T", price: 34.5, category: ProductCategory.HomeAppliances, stock: 20 });
pm.addProduct({ id: 4, name: "Roman: Der Tannenbaum", price: 12.0, category: ProductCategory.Books, stock: 50 });
pm.addProduct({ id: 5, name: "Bauklotz-Set 120", price: 22.5, category: ProductCategory.Toys, stock: 40 });
/* =========================
   7) App-Status
   ========================= */
var CURRENT_USER = "guest";
var cart = loadCart(CURRENT_USER);
/* =========================
   8) DOM-Interaktion
   ========================= */
function initUI() {
    // Harte Guards – kein undefined
    var input = byId("inputText");
    var btn = byId("runBtn");
    var out = byId("output");
    // Button-Klick: Produkt suchen & (falls vorhanden) hinzufügen
    btn.addEventListener("click", function () {
        var query = safeText(input.value).trim();
        if (!query) {
            out.textContent = "Bitte einen Suchbegriff eingeben.";
            return;
        }
        var matches = pm.findByName(query);
        if (matches.length === 0) {
            out.textContent = "Kein Produkt gefunden zu: \"".concat(query, "\"");
            return;
        }
        // Nimm das erste Match (einfachste Variante)
        var product = matches[0];
        if (product && product.stock <= 0) {
            out.textContent = "Leider nicht auf Lager: ".concat(product.name);
            return;
        }
        addToCart(product, 1, CURRENT_USER, cart);
        saveCart(CURRENT_USER, cart);
        var total = getCartTotal(CURRENT_USER, cart).toFixed(2);
        out.textContent = "Zum Warenkorb hinzugef\u00FCgt: ".concat(product.name, ". Aktuelle Summe: \u20AC ").concat(total);
    });
}
// DOMContentLoaded, damit die Elemente sicher existieren
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUI);
}
else {
    initUI();
}
