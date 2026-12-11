/* ========================================= */
/* cart.js — cart and wishlist classes       */
/* ========================================= */

/* ========================================= */
/*  Cart class */
/* ========================================= */

class Cart {

    constructor(authObject) {
        this.auth = authObject;
    }

    // Storage key changes for each user
    storageKey() {
        var user = this.auth.getCurrentUser();

        if (user) {
            return "techhub_cart_" + user.email;
        }

        return "techhub_cart_guest";
    }

    // Get all cart items
    getItems() {
        return JSON.parse(localStorage.getItem(this.storageKey()) || "[]");
    }

    // Save cart items
    saveItems(items) {
        localStorage.setItem(this.storageKey(), JSON.stringify(items));
    }

    // Add product to cart
    add(productId) {
        var items = this.getItems();
        var found = false;

        for (var i = 0; i < items.length; i++) {
            if (items[i].id === productId) {
                items[i].qty++;
                found = true;
            }
        }

        if (!found) {
            items.push({
                id: productId,
                qty: 1
            });
        }

        this.saveItems(items);
    }

    // Change quantity
    changeQty(productId, delta) {
        var items = this.getItems();

        for (var i = 0; i < items.length; i++) {
            if (items[i].id === productId) {
                items[i].qty += delta;

                if (items[i].qty <= 0) {
                    this.remove(productId);
                    return;
                }
            }
        }

        this.saveItems(items);
    }

    // Remove item
    remove(productId) {
        var items = this.getItems();
        var newItems = [];

        for (var i = 0; i < items.length; i++) {
            if (items[i].id !== productId) {
                newItems.push(items[i]);
            }
        }

        this.saveItems(newItems);
    }

    // Empty the cart
    clear() {
        this.saveItems([]);
    }

    // Count all units
    count() {
        var items = this.getItems();
        var total = 0;

        for (var i = 0; i < items.length; i++) {
            total += items[i].qty;
        }

        return total;
    }

    // Calculate total price
    total() {
        var items = this.getItems();
        var total = 0;

        for (var i = 0; i < items.length; i++) {
            var product = findProduct(items[i].id);

            if (product) {
                total += product.price * items[i].qty;
            }
        }

        return total;
    }
}

/* ========================================= */
/*  Wishlist class */
/* ========================================= */

class Wishlist {

    constructor(authObject) {
        this.auth = authObject;
    }

    // Storage key changes for each user
    storageKey() {
        var user = this.auth.getCurrentUser();

        if (user) {
            return "techhub_likes_" + user.email;
        }

        return "techhub_likes_guest";
    }

    // Get liked product ids
    getIds() {
        return JSON.parse(localStorage.getItem(this.storageKey()) || "[]");
    }

    // Check if product is liked
    has(productId) {
        var ids = this.getIds();

        return ids.includes(productId);
    }

    // Like or unlike product
    toggle(productId) {
        var ids = this.getIds();
        var index = ids.indexOf(productId);
        var liked;

        if (index === -1) {
            ids.push(productId);
            liked = true;
        } else {
            ids.splice(index, 1);
            liked = false;
        }

        localStorage.setItem(this.storageKey(), JSON.stringify(ids));

        return liked;
    }
}

/* ========================================= */
/*  Shared cart objects */
/* ========================================= */

var cart = new Cart(auth);
var wishlist = new Wishlist(auth);