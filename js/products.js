/* ========================================= */
/* products.js — products data and helpers   */
/* ========================================= */

/* ========================================= */
/*  Product class */
/* ========================================= */

class Product {

    // Create one product object
    constructor(data) {
        this.id = data.id;
        this.name = data.name;
        this.category = data.category;
        this.price = data.price;
        this.img = data.img;
        this.desc = data.desc;
    }

    // Return price as text
    getFormattedPrice() {
        return formatPrice(this.price);
    }

    // Backup image if the main image cannot load
    getFallbackImage(width, height) {
        return "https://picsum.photos/seed/tech" + this.id + "/" + width + "/" + height;
    }

    // Search inside product name and description
    matches(query) {
        var text = query.toLowerCase();

        return this.name.toLowerCase().includes(text) ||
               this.desc.toLowerCase().includes(text);
    }
}

/* ========================================= */
/*  Backup products */
/* ========================================= */

var PRODUCTS = [];

var PRODUCT_BACKUP_DATA = [
    { id: 1, name: "AeroSound Wireless Earbuds", category: "Audio", price: 79.99, img: "img/photo-1590658268037-6bf12165a8df.avif", desc: "Bluetooth 5.3 earbuds with active noise cancellation and 30h battery life." },
    { id: 2, name: "Studio Pro Over-Ear Headphones", category: "Audio", price: 149.99, img: "img/photo-1505740420928-5e560c06d30e.avif", desc: "Hi-fi sound, memory-foam ear cushions and a foldable premium design." },
    { id: 3, name: "Pulse Smartwatch Series 5", category: "Wearables", price: 199.99, img: "img/photo-1546868871-7041f2a55e12.avif", desc: "AMOLED display, GPS, heart-rate monitor and 7-day battery." },
    { id: 4, name: "FitTrack Sport Band", category: "Wearables", price: 49.99, img: "img/photo-1579586337278-3befd40fd17a.avif", desc: "Lightweight fitness band with sleep tracking and 5ATM water resistance." },
    { id: 5, name: "MechMaster Mechanical Keyboard", category: "Computing", price: 89.99, img: "img/photo-1587829741301-dc798b83add3.avif", desc: "Hot-swappable switches, RGB backlight and aluminium frame." },
    { id: 6, name: "Precision Pro Gaming Mouse", category: "Gaming", price: 59.99, img: "img/photo-1527864550417-7fd91fc51a46.avif", desc: "16,000 DPI optical sensor, 6 programmable buttons, 70g ultralight shell." },
    { id: 7, name: "UltraView 27\" 4K Monitor", category: "Computing", price: 249.99, img: "img/photo-1527443224154-c4a3942d3acf.avif", desc: "27-inch 4K UHD IPS panel with 99% sRGB and slim bezels." },
    { id: 8, name: "AirBolt 4K Camera Drone", category: "Cameras", price: 499.99, img: "img/photo-1473968512647-3e447244af8f.avif", desc: "4K stabilized camera, 30-min flight time and GPS return-to-home." },
    { id: 9, name: "ClearShot HD Webcam", category: "Cameras", price: 69.99, img: "img/photo-1526170375885-4d8ecf77b99f.avif", desc: "1080p webcam with dual mics and auto low-light correction." },
    { id: 10, name: "EchoBase Smart Speaker", category: "Smart Home", price: 99.99, img: "img/photo-1545454675-3531b543be5d.avif", desc: "360° room-filling sound with built-in voice assistant." },
    { id: 11, name: "Vortex Wireless Controller", category: "Gaming", price: 54.99, img: "img/photo-1606813907291-d86efa9b94db.avif", desc: "Multi-platform controller with hall-effect sticks and 40h battery." },
    { id: 12, name: "PowerCell 20000mAh Power Bank", category: "Accessories", price: 39.99, img: "img/photo-1609091839311-d5365f9ff1c5.avif", desc: "Fast-charge 22.5W, dual USB-C ports, charge 3 devices at once." },
    { id: 13, name: "Quantum 1TB Portable SSD", category: "Accessories", price: 109.99, img: "img/photo-1597852074816-d933c7d2b988.avif", desc: "Pocket-size SSD with 1050MB/s read speeds and shock resistance." },
    { id: 14, name: "ZenBook 14 Laptop", category: "Computing", price: 899.99, img: "img/photo-1496181133206-80ce9b88a853.avif", desc: "14\" 2.8K OLED, 16GB RAM, 512GB SSD — only 1.3kg thin." },
    { id: 15, name: "Nova X Smartphone", category: "Phones", price: 699.99, img: "img/photo-1511707171634-5f897ff02aa9.avif", desc: "6.7\" 120Hz display, 50MP triple camera and all-day battery." }
];

/* ========================================= */
/*  Product service — AJAX + JSON */
/* ========================================= */

class ProductService {

    // Convert normal objects into Product objects
    static buildProducts(data) {
        var list = [];

        for (var i = 0; i < data.length; i++) {
            list.push(new Product(data[i]));
        }

        return list;
    }

    // Load products from JSON file using AJAX
    static load(callback) {
        var xhr = new XMLHttpRequest();

        xhr.open("GET", "data/products.json", true);

        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        var data = JSON.parse(xhr.responseText);
                        PRODUCTS = ProductService.buildProducts(data);
                    } catch (error) {
                        PRODUCTS = ProductService.buildProducts(PRODUCT_BACKUP_DATA);
                    }
                } else {
                    PRODUCTS = ProductService.buildProducts(PRODUCT_BACKUP_DATA);
                }

                callback();
            }
        };

        xhr.onerror = function () {
            PRODUCTS = ProductService.buildProducts(PRODUCT_BACKUP_DATA);
            callback();
        };

        xhr.send();
    }
}

/* ========================================= */
/*  Helper functions */
/* ========================================= */

function formatPrice(price) {
    return "$" + price.toFixed(2);
}

function findProduct(productId) {
    for (var i = 0; i < PRODUCTS.length; i++) {
        if (PRODUCTS[i].id === productId) {
            return PRODUCTS[i];
        }
    }

    return null;
}