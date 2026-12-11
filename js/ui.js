/* ========================================= */
/* ui.js — shared UI classes and helpers     */
/* ========================================= */

/* ========================================= */
/*  Toast class */
/* ========================================= */

class Toast {

    constructor() {
        this.timer = null;
    }

    // Show small feedback message
    show(message, type) {
        var toast = document.getElementById("toast");

        if (!toast) {
            return;
        }

        toast.textContent = message;
        toast.className = "";

        if (type === "success") {
            toast.classList.add("toast-success");
        }

        if (type === "error") {
            toast.classList.add("toast-error");
        }

        toast.classList.add("show");

        clearTimeout(this.timer);

        this.timer = setTimeout(function () {
            toast.classList.remove("show");
        }, 2600);
    }
}

/* ========================================= */
/*  Theme class */
/* ========================================= */

class Theme {

    constructor() {
        this.storageKey = "techhub_theme";
        this.button = null;
    }

    // Connect dark mode button
    init() {
        this.button = document.getElementById("theme-toggle");

        if (!this.button) {
            return;
        }

        var self = this;

        this.button.addEventListener("click", function () {
            self.toggle();
        });

        this.updateIcon();
    }

    // Change theme and save it
    toggle() {
        var isDark = document.documentElement.classList.toggle("dark");

        if (isDark) {
            localStorage.setItem(this.storageKey, "dark");
        } else {
            localStorage.setItem(this.storageKey, "light");
        }

        this.updateIcon();
    }

    // Change button icon
    updateIcon() {
        if (!this.button) {
            return;
        }

        var isDark = document.documentElement.classList.contains("dark");

        if (isDark) {
            this.button.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            this.button.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
    }
}

/* ========================================= */
/*  Reveal class */
/* ========================================= */

class Reveal {

    constructor() {
        var self = this;

        this.observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    self.observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1
        });
    }

    // Watch many elements
    watch(elements) {
        elements.forEach(function (element) {
            this.observer.observe(element);
        }, this);
    }
}

/* ========================================= */
/*  Cart HTML helpers */
/* ========================================= */

function buildCartRow(product, qty, isCheckout) {
    var itemClass = "cart-item";
    var metaText = product.category;
    var priceClass = "text-sm";
    var removeButton = "";

    removeButton =
        '<button class="ml-auto text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors" data-remove="' + product.id + '" title="Remove">' +
            '<i class="fa-solid fa-trash-can"></i>' +
        '</button>';

    if (isCheckout) {
        itemClass = "cart-item reveal revealed";
        metaText = product.category + " · " + product.getFormattedPrice() + " each";
        priceClass = "text-base";
        removeButton =
            '<button class="ml-3 text-xs text-red-400 hover:text-red-600 font-semibold" data-remove="' + product.id + '">' +
                'Remove' +
            '</button>';
    }

    return '' +
        '<div class="' + itemClass + '">' +
            '<img src="' + product.img + '" alt="' + product.name + '" onerror="this.onerror=null;this.src=\'' + product.getFallbackImage(400, 300) + '\';">' +

            '<div class="flex-1 min-w-0">' +
                '<h4 class="text-sm font-semibold truncate">' + product.name + '</h4>' +
                '<p class="text-xs text-slate-500 dark:text-slate-400">' + metaText + '</p>' +

                '<div class="flex items-center gap-2 mt-2">' +
                    '<button class="qty-btn" data-id="' + product.id + '" data-delta="-1">' +
                        '<i class="fa-solid fa-minus"></i>' +
                    '</button>' +

                    '<span class="text-sm font-bold w-5 text-center">' + qty + '</span>' +

                    '<button class="qty-btn" data-id="' + product.id + '" data-delta="1">' +
                        '<i class="fa-solid fa-plus"></i>' +
                    '</button>' +

                    removeButton +
                '</div>' +
            '</div>' +

            '<div class="' + priceClass + ' font-bold whitespace-nowrap">' +
                formatPrice(product.price * qty) +
            '</div>' +
        '</div>';
}

function buildCartRows(items, isCheckout) {
    var html = "";

    for (var i = 0; i < items.length; i++) {
        var product = findProduct(items[i].id);

        if (product) {
            html += buildCartRow(product, items[i].qty, isCheckout);
        }
    }

    return html;
}

function handleCartClick(event, cartObject) {
    var qtyButton = event.target.closest(".qty-btn");

    if (qtyButton) {
        cartObject.changeQty(Number(qtyButton.dataset.id), Number(qtyButton.dataset.delta));
        return true;
    }

    var removeButton = event.target.closest("[data-remove]");

    if (removeButton) {
        cartObject.remove(Number(removeButton.dataset.remove));
        return true;
    }

    return false;
}

/* ========================================= */
/*  CartDrawer class */
/* ========================================= */

class CartDrawer {

    constructor(cartObject, toastObject) {
        this.cart = cartObject;
        this.toast = toastObject;
    }

    // Connect drawer buttons
    init() {
        var closeButton = document.getElementById("cart-close");
        var overlay = document.getElementById("cart-overlay");
        var cartItems = document.getElementById("cart-items");
        var self = this;

        if (closeButton) {
            closeButton.addEventListener("click", function () {
                self.close();
            });
        }

        if (overlay) {
            overlay.addEventListener("click", function () {
                self.close();
            });
        }

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                self.close();
            }
        });

        if (cartItems) {
            cartItems.addEventListener("click", function (event) {
                var changed = handleCartClick(event, self.cart);

                if (changed) {
                    self.render();
                    self.updateBadge();
                }
            });
        }
    }

    // Open drawer
    open() {
        this.render();

        document.getElementById("cart-overlay").classList.add("open");
        document.getElementById("cart-drawer").classList.add("open");
        document.body.style.overflow = "hidden";
    }

    // Close drawer
    close() {
        document.getElementById("cart-overlay").classList.remove("open");
        document.getElementById("cart-drawer").classList.remove("open");
        document.body.style.overflow = "";
    }

    // Update cart badge number
    updateBadge() {
        var badge = document.getElementById("cart-badge");

        if (!badge) {
            return;
        }

        var count = this.cart.count();

        badge.textContent = count;
        badge.classList.toggle("hidden", count === 0);
        badge.classList.add("bump");

        badge.addEventListener("animationend", function () {
            badge.classList.remove("bump");
        }, {
            once: true
        });
    }

    // Render drawer content
    render() {
        var cartItems = document.getElementById("cart-items");
        var subtotal = document.getElementById("cart-subtotal");
        var items = this.cart.getItems();

        if (!cartItems || !subtotal) {
            return;
        }

        if (items.length === 0) {
            cartItems.innerHTML =
                '<div class="h-full flex flex-col items-center justify-center text-center gap-3 py-16 text-slate-500 dark:text-slate-400">' +
                    '<i class="fa-solid fa-cart-shopping text-5xl"></i>' +
                    '<p class="text-sm font-medium">Your cart is empty.<br>Add some gadgets!</p>' +
                '</div>';
        } else {
            cartItems.innerHTML = buildCartRows(items, false);
        }

        subtotal.textContent = formatPrice(this.cart.total());
    }
}

/* ========================================= */
/*  Shared UI objects */
/* ========================================= */

var toast = new Toast();
var reveal = new Reveal();
var cartDrawer = new CartDrawer(cart, toast);