const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Street Wear White T-Shirt",
        category: "T-Shirts",
        price: 499,
        image: "https://tse2.mm.bing.net/th/id/OIP.cnCBFDkkmWQ13SxqAbsWjwHaHa?r=0&w=740&h=740&rs=1&pid=ImgDetMain&o=7&rm=3"
    },
    {
        id: 2,
        name: "Classic Gray Hoodie",
        category: "Hoodies",
        price: 899,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "Relaxed Baggy Pants",
        category: "Pants",
        price: 799,
        image: "https://th.bing.com/th/id/OIP.XOQ5UnIvkx7LGUFF9epejwHaHg?w=208&h=211&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
    },
    {
        id: 4,
        name: "Street Wear Black T-Shirt",
        category: "T-Shirts",
        price: 399,
        image: "https://th.bing.com/th/id/OIP.Z5qARa_Msb_NDDVx5p8vlgHaHa?w=187&h=187&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
    },
    {
        id: 5,
        name: "Urban Long Sleeve Jacket",
        category: "Hoodies",
        price: 999,
        image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Tailored Relaxed Trousers",
        category: "Pants",
        price: 699,
        image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Heavyweight Plain Tee",
        category: "T-Shirts",
        price: 449,
        image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "Premium Street Zip Hoodie",
        category: "Hoodies",
        price: 849,
        image: "https://th.bing.com/th/id/OIP.jCUutwr4cRCkeudBemAjeAHaHa?w=208&h=208&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
    }
];

const FALLBACK_PRODUCT_IMG = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80";

let products = JSON.parse(localStorage.getItem("gs_products")) || DEFAULT_PRODUCTS;
let orders = JSON.parse(localStorage.getItem("gs_orders")) || [];
let adminAccounts = JSON.parse(localStorage.getItem("gs_admin_accounts")) || [
    { fullName: "Store Administrator", username: "admin", password: "gsstyle2026" }
];
let currentAdmin = JSON.parse(sessionStorage.getItem("gs_current_admin")) || null;

let cart = [];
let activeCategory = "All";
let toastTimer;

function money(amount) {
    return "₱" + Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function saveProducts() {
    localStorage.setItem("gs_products", JSON.stringify(products));
}

function saveOrders() {
    localStorage.setItem("gs_orders", JSON.stringify(orders));
}

// Storefront Rendering
function displayProducts(category = activeCategory) {
    activeCategory = category;
    const list = document.getElementById("product-list");

    const filteredProducts = category === "All"
        ? products
        : products.filter(product => product.category === category);

    if (filteredProducts.length === 0) {
        list.innerHTML = `<p class="empty-state">No products found in this category.</p>`;
        return;
    }

    list.innerHTML = filteredProducts.map(product => `
        <article class="product-card">
            <img
                src="${product.image}"
                alt="${product.name}"
                loading="lazy"
                onerror="this.onerror=null;this.src='${FALLBACK_PRODUCT_IMG}';">

            <div class="product-info">
                <p class="category">${product.category}</p>
                <h3>${product.name}</h3>
                <p class="price">${money(product.price)}</p>

                <select class="size-select" id="size-${product.id}" aria-label="Choose size for ${product.name}">
                    <option value="S">Size: Small (S)</option>
                    <option value="M" selected>Size: Medium (M)</option>
                    <option value="L">Size: Large (L)</option>
                    <option value="XL">Size: Extra Large (XL)</option>
                </select>

                <button type="button" class="add-button" onclick="addToCart(${product.id})">
                    Add to bag
                </button>
            </div>
        </article>
    `).join("");
}

function filterProducts(category, button) {
    displayProducts(category);
    document.querySelectorAll(".filter").forEach(filter => filter.classList.remove("active"));
    button.classList.add("active");
}

// Cart Management
function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const size = document.getElementById(`size-${productId}`).value;
    const existingItem = cart.find(item => item.id === productId && item.size === size);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, size, quantity: 1 });
    }

    renderCart();
    showToast(`${product.name} (${size}) added to bag.`);
}

function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = money(totalPrice);
    document.getElementById("checkout-total").textContent = money(totalPrice);

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty-state">Your shopping bag is currently empty.</p>`;
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img
                src="${item.image}"
                alt="${item.name}"
                onerror="this.onerror=null;this.src='${FALLBACK_PRODUCT_IMG}';">

            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>Size ${item.size} &middot; ${money(item.price)} each</p>

                <div class="quantity-controls">
                    <button type="button" aria-label="Decrease quantity" onclick="changeQuantity(${item.id}, '${item.size}', -1)">&minus;</button>
                    <span>${item.quantity}</span>
                    <button type="button" aria-label="Increase quantity" onclick="changeQuantity(${item.id}, '${item.size}', 1)">+</button>
                </div>
            </div>

            <button type="button" class="remove-button" onclick="removeItem(${item.id}, '${item.size}')">
                Remove
            </button>
        </div>
    `).join("");
}

function changeQuantity(productId, size, amount) {
    const item = cart.find(entry => entry.id === productId && entry.size === size);
    if (!item) return;

    item.quantity += amount;
    if (item.quantity <= 0) {
        cart = cart.filter(entry => !(entry.id === productId && entry.size === size));
    }
    renderCart();
}

function removeItem(productId, size) {
    cart = cart.filter(entry => !(entry.id === productId && entry.size === size));
    renderCart();
    showToast("Item removed from bag.");
}

function toggleCart() {
    document.getElementById("cart-overlay").classList.toggle("show");
}

function closeCartOutside(event) {
    if (event.target.id === "cart-overlay") {
        toggleCart();
    }
}

// Checkout Flow
function checkout() {
    if (cart.length === 0) {
        showToast("Your bag is empty.");
        return;
    }

    document.getElementById("checkout-form").style.display = "flex";
    document.getElementById("order-confirmation").style.display = "none";
    document.getElementById("cart-overlay").classList.remove("show");
    document.getElementById("checkout-overlay").classList.add("show");
}

function closeCheckout() {
    document.getElementById("checkout-overlay").classList.remove("show");
}

function closeCheckoutOutside(event) {
    if (event.target.id === "checkout-overlay") {
        closeCheckout();
    }
}

document.getElementById("checkout-form").addEventListener("submit", function (event) {
    event.preventDefault();

    if (cart.length === 0) {
        closeCheckout();
        showToast("Your bag is empty.");
        return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const payment = document.getElementById("payment-method").value;

    if (!name || !address) {
        showToast("Please fill in your name and delivery address.");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const orderNumber = "GS-" + Date.now().toString().slice(-6);

    orders.unshift({
        orderNumber,
        name,
        address,
        payment,
        total,
        itemCount,
        status: "Pending"
    });
    saveOrders();
    renderAdminOrders();

    document.getElementById("order-receipt-details").innerHTML = `
        <div><strong>Order Reference:</strong> ${orderNumber}</div>
        <div><strong>Customer:</strong> ${name}</div>
        <div><strong>Payment Method:</strong> ${payment}</div>
        <div><strong>Items:</strong> ${itemCount}</div>
        <div><strong>Total Paid:</strong> ${money(total)}</div>
        <div><strong>Delivery Address:</strong> ${address}</div>
    `;

    document.getElementById("checkout-form").style.display = "none";
    document.getElementById("order-confirmation").style.display = "block";
    document.getElementById("checkout-form").reset();

    cart = [];
    renderCart();
});

// Admin Auth & Dashboard
function setAuthFeedback(message, type = "error") {
    const feedback = document.getElementById("auth-feedback");
    if (!message) {
        feedback.textContent = "";
        feedback.className = "form-feedback";
        return;
    }
    feedback.textContent = message;
    feedback.className = `form-feedback show ${type}`;
}

function switchAuthTab(tab) {
    const loginForm = document.getElementById("admin-login-form");
    const registerForm = document.getElementById("admin-register-form");
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");

    setAuthFeedback("");

    if (tab === "login") {
        loginForm.style.display = "flex";
        registerForm.style.display = "none";
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
    } else {
        loginForm.style.display = "none";
        registerForm.style.display = "flex";
        tabLogin.classList.remove("active");
        tabRegister.classList.add("active");
    }
}

function updateAdminButtonUI() {
    const btn = document.getElementById("admin-nav-button");
    if (currentAdmin) {
        btn.textContent = "Admin Panel";
        btn.classList.add("logged-in");
    } else {
        btn.textContent = "Admin Portal";
        btn.classList.remove("logged-in");
    }
}

function syncAdminView() {
    const authContainer = document.getElementById("admin-auth-container");
    const dashboard = document.getElementById("admin-dashboard");
    const welcomeText = document.getElementById("admin-welcome-text");

    if (currentAdmin) {
        authContainer.style.display = "none";
        dashboard.style.display = "flex";
        welcomeText.textContent = `SIGNED IN AS ${currentAdmin.fullName.toUpperCase()}`;
        renderAdminInventory();
        renderAdminOrders();
    } else {
        authContainer.style.display = "block";
        dashboard.style.display = "none";
    }
    updateAdminButtonUI();
}

function openAdminModal() {
    setAuthFeedback("");
    syncAdminView();
    document.getElementById("admin-overlay").classList.add("show");
}

function closeAdminModal() {
    document.getElementById("admin-overlay").classList.remove("show");
}

function closeAdminOutside(event) {
    if (event.target.id === "admin-overlay") {
        closeAdminModal();
    }
}

document.getElementById("admin-register-form").addEventListener("submit", function (event) {
    event.preventDefault();

    const fullName = document.getElementById("reg-fullname").value.trim();
    const username = document.getElementById("reg-username").value.trim();
    const password = document.getElementById("reg-password").value;
    const confirm = document.getElementById("reg-confirm").value;

    if (password !== confirm) {
        setAuthFeedback("Passwords do not match.", "error");
        return;
    }

    const exists = adminAccounts.some(
        acc => acc.username.toLowerCase() === username.toLowerCase()
    );

    if (exists) {
        setAuthFeedback("That username is already registered.", "error");
        return;
    }

    const newAccount = { fullName, username, password };
    adminAccounts.push(newAccount);
    localStorage.setItem("gs_admin_accounts", JSON.stringify(adminAccounts));

    currentAdmin = { fullName, username };
    sessionStorage.setItem("gs_current_admin", JSON.stringify(currentAdmin));

    this.reset();
    syncAdminView();
    showToast(`Account created. Welcome, ${fullName}.`);
});

document.getElementById("admin-login-form").addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("login-username").value.trim();
    const password = document.getElementById("login-password").value;

    const match = adminAccounts.find(
        acc => acc.username.toLowerCase() === username.toLowerCase() && acc.password === password
    );

    if (!match) {
        setAuthFeedback("Invalid username or password.", "error");
        return;
    }

    currentAdmin = { fullName: match.fullName, username: match.username };
    sessionStorage.setItem("gs_current_admin", JSON.stringify(currentAdmin));

    this.reset();
    setAuthFeedback("");
    syncAdminView();
    showToast(`Welcome back, ${match.fullName}.`);
});

function logoutAdmin() {
    currentAdmin = null;
    sessionStorage.removeItem("gs_current_admin");
    switchAuthTab("login");
    syncAdminView();
    showToast("Signed out of Admin Portal.");
}

document.getElementById("add-product-form").addEventListener("submit", function (event) {
    event.preventDefault();
    if (!currentAdmin) return;

    const name = document.getElementById("new-product-name").value.trim();
    const category = document.getElementById("new-product-category").value;
    const price = parseFloat(document.getElementById("new-product-price").value);
    const imageInput = document.getElementById("new-product-image").value.trim();

    if (!name || Number.isNaN(price) || price <= 0) {
        showToast("Please enter a valid product name and price.");
        return;
    }

    const newProduct = {
        id: Date.now(),
        name,
        category,
        price,
        image: imageInput || FALLBACK_PRODUCT_IMG
    };

    products.push(newProduct);
    saveProducts();
    displayProducts();
    renderAdminInventory();

    this.reset();
    showToast(`Added "${name}" to collection.`);
});

function deleteProduct(productId) {
    if (!currentAdmin) return;

    const target = products.find(item => item.id === productId);
    products = products.filter(item => item.id !== productId);
    saveProducts();
    displayProducts();
    renderAdminInventory();

    if (target) {
        showToast(`Removed "${target.name}".`);
    }
}

function renderAdminInventory() {
    const listEl = document.getElementById("admin-inventory-list");
    const countEl = document.getElementById("inventory-count");

    countEl.textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;

    if (products.length === 0) {
        listEl.innerHTML = `<p class="empty-state">No products in inventory.</p>`;
        return;
    }

    listEl.innerHTML = products.map(item => `
        <div class="inventory-row">
            <div class="inventory-meta">
                <strong>${item.name}</strong>
                <span>${item.category} &middot; ${money(item.price)}</span>
            </div>
            <button type="button" class="delete-item-btn" onclick="deleteProduct(${item.id})">
                Delete
            </button>
        </div>
    `).join("");
}

function renderAdminOrders() {
    const countEl = document.getElementById("order-count");
    const listEl = document.getElementById("admin-orders-list");

    countEl.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;

    if (orders.length === 0) {
        listEl.innerHTML = `<p class="empty-state">No orders received yet.</p>`;
        return;
    }

    listEl.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-top">
                <strong>${order.orderNumber}</strong>
                <span class="order-status">${order.status || "Pending"}</span>
            </div>
            <div>${order.name} &middot; ${order.itemCount} ${order.itemCount === 1 ? "item" : "items"} &middot; <strong>${money(order.total)}</strong></div>
            <div style="color: var(--text-muted); font-size: 12px;">${order.payment} &mdash; ${order.address}</div>
        </div>
    `).join("");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2400);
}

// Initialize
updateAdminButtonUI();
displayProducts();
renderCart();