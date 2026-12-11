/* ========================================= */
/* main.js — page controllers                */
/* ========================================= */

/* ========================================= */
/*  Header */
/* ========================================= */

function renderHeader() {
    var nav = document.getElementById("nav-area");

    if (!nav) {
        return;
    }

    var user = auth.getCurrentUser();

    if (user) {
        nav.innerHTML =
            '<span class="hidden sm:block text-sm text-slate-500 dark:text-slate-400">' +
                'Hi, <span class="font-semibold" id="user-name"></span>' +
            '</span>' +

            '<button id="cart-toggle" title="Shopping cart" class="relative w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-blue-600 hover:border-blue-300 transition-all">' +
                '<i class="fa-solid fa-cart-shopping"></i>' +
                '<span class="cart-badge hidden" id="cart-badge">0</span>' +
            '</button>' +

            '<button id="logout-btn" class="btn-outline !py-2 !px-3 shrink-0 whitespace-nowrap" title="Log out">' +
                '<i class="fa-solid fa-right-from-bracket"></i>' +
                '<span class="hidden sm:inline">Log out</span>' +
            '</button>';

        document.getElementById("user-name").textContent = user.name;

        document.getElementById("logout-btn").addEventListener("click", function () {
            auth.logout();
            window.location.href = "index.html";
        });

        document.getElementById("cart-toggle").addEventListener("click", function () {
            cartDrawer.open();
        });

        cartDrawer.updateBadge();
    } else {
        nav.innerHTML =
            '<a href="login.html" title="Log in" class="btn-outline !py-2 !px-3 text-xs sm:text-sm whitespace-nowrap shrink-0">' +
                '<i class="fa-solid fa-user"></i>' +
                '<span class="hidden min-[400px]:inline">Log in</span>' +
            '</a>' +

            '<a href="signup.html" title="Sign up" class="btn-primary !py-2 !px-3 text-xs sm:text-sm whitespace-nowrap shrink-0">' +
                '<i class="fa-solid fa-user-plus"></i>' +
                '<span class="hidden min-[400px]:inline">Sign up</span>' +
            '</a>';
    }
}

/* ========================================= */
/*  Login guard */
/* ========================================= */

function requireLogin(message) {
    if (auth.getCurrentUser()) {
        return true;
    }

    toast.show(message + " Please log in first.", "error");
    return false;
}

/* ========================================= */
/*  ProductList class */
/* ========================================= */

class ProductList {

    constructor() {
        this.grid = document.getElementById("products-grid");
        this.searchInput = document.getElementById("search-input");
        this.sortSelect = document.getElementById("sort-select");
        this.chipsBar = document.getElementById("category-chips");
        this.countLabel = document.getElementById("results-count");
        this.activeCategory = "All";
    }

    // Start products section
    init() {
        this.buildChips();
        this.addEvents();
        this.render();
    }

    // Build category buttons
    buildChips() {
        var categories = ["All"];

        for (var i = 0; i < PRODUCTS.length; i++) {
            if (!categories.includes(PRODUCTS[i].category)) {
                categories.push(PRODUCTS[i].category);
            }
        }

        var html = "";

        for (var x = 0; x < categories.length; x++) {
            var activeClass = categories[x] === "All" ? "active" : "";

            html += '<button class="chip ' + activeClass + '" data-cat="' + categories[x] + '">' +
                        categories[x] +
                    '</button>';
        }

        this.chipsBar.innerHTML = html;
    }

    // Return filtered and sorted products
    getFilteredProducts() {
        var query = this.searchInput.value.trim();
        var list = [];

        for (var i = 0; i < PRODUCTS.length; i++) {
            var product = PRODUCTS[i];
            var matchCategory = this.activeCategory === "All" || product.category === this.activeCategory;

            if (matchCategory && product.matches(query)) {
                list.push(product);
            }
        }

        if (this.sortSelect.value === "price-asc") {
            list.sort(function (a, b) {
                return a.price - b.price;
            });
        } else if (this.sortSelect.value === "price-desc") {
            list.sort(function (a, b) {
                return b.price - a.price;
            });
        } else if (this.sortSelect.value === "name") {
            list.sort(function (a, b) {
                return a.name.localeCompare(b.name);
            });
        }

        return list;
    }

    // Build one product card
    buildCard(product) {
        var liked = wishlist.has(product.id);
        var heartIcon = liked ? "fa-solid" : "fa-regular";
        var likedClass = liked ? "liked" : "";

        return '' +
            '<article class="product-card reveal">' +
                '<div class="img-wrap">' +
                    '<img src="' + product.img + '" alt="' + product.name + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + product.getFallbackImage(600, 450) + '\';">' +

                    '<button class="like-btn ' + likedClass + '" data-like="' + product.id + '" title="Like this product">' +
                        '<i class="' + heartIcon + ' fa-heart"></i>' +
                    '</button>' +
                '</div>' +

                '<div class="p-4 flex flex-col flex-1">' +
                    '<span class="text-[11px] font-bold uppercase tracking-wider text-blue-600">' + product.category + '</span>' +
                    '<h3 class="font-semibold text-[15px] mt-1 leading-snug">' + product.name + '</h3>' +
                    '<p class="text-[13px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 flex-1">' + product.desc + '</p>' +

                    '<div class="flex items-center justify-between mt-4">' +
                        '<span class="text-lg font-bold">' + product.getFormattedPrice() + '</span>' +

                        '<button class="btn-primary !py-2 !px-3 !text-xs" data-add="' + product.id + '">' +
                            '<i class="fa-solid fa-cart-plus"></i>' +
                            ' Add' +
                        '</button>' +
                    '</div>' +
                '</div>' +
            '</article>';
    }

    // Show products on page
    render() {
        var list = this.getFilteredProducts();

        this.countLabel.textContent = list.length + " product" + (list.length === 1 ? "" : "s");

        if (list.length === 0) {
            this.grid.innerHTML =
                '<div class="col-span-full text-center py-20 text-slate-500 dark:text-slate-400">' +
                    '<i class="fa-solid fa-magnifying-glass text-4xl mb-3"></i>' +
                    '<p class="font-medium">No products match your search.</p>' +
                '</div>';

            return;
        }

        var html = "";

        for (var i = 0; i < list.length; i++) {
            html += this.buildCard(list[i]);
        }

        this.grid.innerHTML = html;

        reveal.watch(this.grid.querySelectorAll(".reveal"));
    }

    // Connect products events
    addEvents() {
        var self = this;

        this.searchInput.addEventListener("input", function () {
            self.render();
        });

        this.sortSelect.addEventListener("change", function () {
            self.render();
        });

        this.chipsBar.addEventListener("click", function (event) {
            var chip = event.target.closest(".chip");

            if (!chip) {
                return;
            }

            self.chipsBar.querySelectorAll(".chip").forEach(function (item) {
                item.classList.remove("active");
            });

            chip.classList.add("active");
            self.activeCategory = chip.dataset.cat;
            self.render();
        });

        this.grid.addEventListener("click", function (event) {
            var addButton = event.target.closest("[data-add]");

            if (addButton) {
                self.addToCart(Number(addButton.dataset.add));
                return;
            }

            var likeButton = event.target.closest("[data-like]");

            if (likeButton) {
                self.toggleLike(likeButton);
            }
        });
    }

    // Add item to cart
    addToCart(productId) {
        if (!requireLogin("You need an account to add items to the cart.")) {
            return;
        }

        cart.add(productId);
        cartDrawer.updateBadge();
        toast.show("Added to cart!", "success");
    }

    // Like or unlike product
    toggleLike(button) {
        if (!requireLogin("You need an account to like products.")) {
            return;
        }

        var liked = wishlist.toggle(Number(button.dataset.like));

        button.classList.toggle("liked", liked);

        if (liked) {
            button.innerHTML = '<i class="fa-solid fa-heart"></i>';
            toast.show("Added to your wishlist ❤");
        } else {
            button.innerHTML = '<i class="fa-regular fa-heart"></i>';
            toast.show("Removed from wishlist");
        }

        button.classList.add("pop");

        button.addEventListener("animationend", function () {
            button.classList.remove("pop");
        }, {
            once: true
        });
    }
}

/* ========================================= */
/*  Home page */
/* ========================================= */

function initHomePage() {
    var productList = new ProductList();
    productList.init();
}

/* ========================================= */
/*  Signup page */
/* ========================================= */

function initSignupPage() {
    var form = document.getElementById("signup-form");
    var msg = document.getElementById("form-message");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        var result = auth.signup(
            form.name.value,
            form.email.value,
            form.password.value,
            form.confirm.value
        );

        msg.className = "form-message show " + (result.ok ? "success" : "error");
        msg.textContent = result.message;

        if (result.ok) {
            auth.setCurrentUser(result.user);

            setTimeout(function () {
                window.location.href = "index.html";
            }, 900);
        }
    });
}

/* ========================================= */
/*  Login page */
/* ========================================= */

function initLoginPage() {
    var form = document.getElementById("login-form");
    var msg = document.getElementById("form-message");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        var result = auth.login(form.email.value, form.password.value);

        msg.className = "form-message show " + (result.ok ? "success" : "error");
        msg.textContent = result.message;

        if (result.ok) {
            auth.setCurrentUser(result.user);

            setTimeout(function () {
                window.location.href = "index.html";
            }, 800);
        }
    });
}

/* ========================================= */
/*  CheckoutPage class */
/* ========================================= */

class CheckoutPage {

    constructor() {
        this.cartList = document.getElementById("checkout-items");
        this.totalLabel = document.getElementById("checkout-total");
        this.subtotalLabel = document.getElementById("summary-subtotal");
        this.likesSection = document.getElementById("liked-section");
        this.likedGrid = document.getElementById("liked-grid");
    }

    // Start checkout page
    init() {
        this.addEvents();
        this.render();
    }

    // Render cart and totals
    render() {
        var items = cart.getItems();

        if (items.length === 0) {
            this.cartList.innerHTML =
                '<div class="text-center py-14 text-slate-500 dark:text-slate-400">' +
                    '<i class="fa-solid fa-cart-shopping text-4xl mb-3"></i>' +
                    '<p class="font-medium">Your cart is empty.</p>' +
                    '<a href="index.html" class="btn-primary mt-5 inline-flex">' +
                        '<i class="fa-solid fa-arrow-left"></i>' +
                        ' Back to shop' +
                    '</a>' +
                '</div>';
        } else {
            this.cartList.innerHTML = buildCartRows(items, true);
        }

        this.totalLabel.textContent = formatPrice(cart.total());
        this.subtotalLabel.textContent = formatPrice(cart.total());

        this.renderLiked(items);
    }

    // Get liked products that are not in cart
    getLikedNotInCart(cartItems) {
        var result = [];
        var ids = wishlist.getIds();

        for (var i = 0; i < ids.length; i++) {
            var product = findProduct(ids[i]);
            var inCart = false;

            for (var x = 0; x < cartItems.length; x++) {
                if (cartItems[x].id === ids[i]) {
                    inCart = true;
                }
            }

            if (product && !inCart) {
                result.push(product);
            }
        }

        return result;
    }

    // Render liked products
    renderLiked(cartItems) {
        var likedProducts = this.getLikedNotInCart(cartItems);

        if (likedProducts.length === 0) {
            this.likesSection.classList.add("hidden");
            return;
        }

        this.likesSection.classList.remove("hidden");

        var html = "";

        for (var i = 0; i < likedProducts.length; i++) {
            var product = likedProducts[i];

            html +=
                '<div class="product-card reveal revealed">' +
                    '<div class="img-wrap !aspect-square">' +
                        '<img src="' + product.img + '" alt="' + product.name + '" onerror="this.onerror=null;this.src=\'' + product.getFallbackImage(600, 450) + '\';">' +
                    '</div>' +

                    '<div class="p-3">' +
                        '<h4 class="text-sm font-semibold truncate">' + product.name + '</h4>' +

                        '<div class="flex items-center justify-between mt-2">' +
                            '<span class="font-bold text-sm">' + product.getFormattedPrice() + '</span>' +

                            '<button class="btn-primary !py-1.5 !px-2.5 !text-[11px]" data-add="' + product.id + '">' +
                                '<i class="fa-solid fa-cart-plus"></i>' +
                                ' Add' +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        this.likedGrid.innerHTML = html;
    }

    // Connect checkout events
    addEvents() {
        var self = this;

        this.cartList.addEventListener("click", function (event) {
            var changed = handleCartClick(event, cart);

            if (changed) {
                self.render();
                cartDrawer.updateBadge();
            }
        });

        this.likedGrid.addEventListener("click", function (event) {
            var addButton = event.target.closest("[data-add]");

            if (addButton) {
                cart.add(Number(addButton.dataset.add));
                cartDrawer.updateBadge();
                toast.show("Added to cart!", "success");
                self.render();
            }
        });

        document.getElementById("place-order").addEventListener("click", function () {
            if (cart.getItems().length === 0) {
                toast.show("Your cart is empty.", "error");
                return;
            }

            cart.clear();
            cartDrawer.updateBadge();

            document.getElementById("order-success").classList.remove("hidden");

            self.render();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }
}

/* ========================================= */
/*  Checkout page */
/* ========================================= */

function initCheckoutPage() {
    if (!auth.getCurrentUser()) {
        window.location.href = "login.html";
        return;
    }

    var page = new CheckoutPage();
    page.init();
}

/* ========================================= */
/*  App start */
/* ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // Load products first using AJAX
    ProductService.load(function () {

        var theme = new Theme();
        theme.init();

        cartDrawer.init();
        renderHeader();

        var page = document.body.dataset.page;

        if (page === "home") {
            initHomePage();
        } else if (page === "signup") {
            initSignupPage();
        } else if (page === "login") {
            initLoginPage();
        } else if (page === "checkout") {
            initCheckoutPage();
        }

        reveal.watch(document.querySelectorAll(".reveal"));
    });
});