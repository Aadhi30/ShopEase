 
const ADMIN_API = "http://localhost:8080/api";

let adminAuthHeader = "";
let products = [];

const $ = (id) => document.getElementById(id);

const loginScreen = $("login-screen");
const adminApp = $("admin-app");
const loginForm = $("login-form");
const loginMessage = $("login-message");
const appMessage = $("app-message");
const productDialog = $("product-dialog");
const productForm = $("product-form");
const productsTableBody = $("products-table-body");

function showMessage(element, message, type = "") {
    element.textContent = message;
    element.className = "message";
    if (type) element.classList.add(type);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function money(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

async function apiRequest(path, options = {}) {
    const response = await shopFetch(`${ADMIN_API}${path}`, {
        ...options,
        headers: {
            ...(options.headers || {}),
            "Authorization": adminAuthHeader,
            ...(options.body ? { "Content-Type": "application/json" } : {})
        }
    });

    if (response.status === 401 || response.status === 403) {
        throw new Error(
            response.status === 401
                ? "Login failed or your session is no longer authorized."
                : "Access denied. Please check your ADMIN role and backend security settings."
        );
    }

    if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || `Request failed (${response.status})`);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = $("username").value.trim();
    const password = $("password").value;

    if (!username || !password) return;

    $("login-button").disabled = true;
    showMessage(loginMessage, "Checking admin credentials...");

    adminAuthHeader = "Basic " + btoa(`${username}:${password}`);

    try {
        await apiRequest("/admin/profile");

        loginScreen.hidden = true;
        adminApp.hidden = false;
        $("password").value = "";

        await loadProducts();
    } catch (error) {
        adminAuthHeader = "";
        showMessage(loginMessage, error.message, "error");
    } finally {
        $("login-button").disabled = false;
    }
});

$("logout-button").addEventListener("click", () => {
    adminAuthHeader = "";
    products = [];
    loginForm.reset();
    adminApp.hidden = true;
    loginScreen.hidden = false;
    showMessage(loginMessage, "You have signed out.", "success");
});

async function loadProducts() {
    $("refresh-button").disabled = true;
    showMessage(appMessage, "Loading products...");

    try {
        const result = await apiRequest("/products");
        products = Array.isArray(result) ? result : [];
        renderDashboard();
        renderProducts();
        showMessage(appMessage, "Product data updated.", "success");
    } catch (error) {
        showMessage(appMessage, error.message, "error");
        productsTableBody.innerHTML =
            `<tr><td colspan="6" class="empty-cell">Could not load products.</td></tr>`;
    } finally {
        $("refresh-button").disabled = false;
    }
}

function renderDashboard() {
    $("total-products").textContent = products.length;

    $("total-stock").textContent = products.reduce(
        (total, product) => total + Math.max(0, Number(product.stockQuantity || 0)),
        0
    );

    $("out-of-stock").textContent = products.filter(
        product => Number(product.stockQuantity || 0) <= 0
    ).length;

    $("low-stock").textContent = products.filter(product => {
        const stock = Number(product.stockQuantity || 0);
        return stock > 0 && stock <= 5;
    }).length;
}

function getStockStatus(quantity) {
    const stock = Number(quantity || 0);

    if (stock <= 0) {
        return { text: "Out of Stock", className: "out-of-stock" };
    }

    if (stock <= 5) {
        return { text: "Low Stock", className: "low-stock" };
    }

    return { text: "In Stock", className: "in-stock" };
}

function renderProducts() {
    const search = $("product-search").value.trim().toLowerCase();

    const filtered = products.filter(product =>
        `${product.name || ""} ${product.category || ""}`
            .toLowerCase()
            .includes(search)
    );

    $("product-count").textContent =
        `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
        productsTableBody.innerHTML =
            `<tr><td colspan="6" class="empty-cell">No products found.</td></tr>`;
        return;
    }

    productsTableBody.innerHTML = filtered.map(product => {
        const status = getStockStatus(product.stockQuantity);
        const image = escapeHTML(product.imageUrl || "");

        return `
            <tr>
                <td>
                    <div class="product-cell">
                        <img class="product-thumb"
                             src="${image}"
                             alt=""
                             onerror="this.style.visibility='hidden'">
                        <span class="product-name">${escapeHTML(product.name)}</span>
                    </div>
                </td>
                <td>${escapeHTML(product.category || "—")}</td>
                <td>${money(product.price)}</td>
                <td>${Number(product.stockQuantity || 0)}</td>
                <td><span class="status ${status.className}">${status.text}</span></td>
                <td>
                    <div class="action-group">
                        <button class="action-button edit"
                                data-action="edit"
                                data-id="${Number(product.id)}">Edit</button>
                        <button class="action-button delete"
                                data-action="delete"
                                data-id="${Number(product.id)}">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

$("product-search").addEventListener("input", renderProducts);
$("refresh-button").addEventListener("click", loadProducts);

$("add-product-button").addEventListener("click", () => {
    productForm.reset();
    $("product-id").value = "";
    $("dialog-title").textContent = "Add Product";
    $("save-product").textContent = "Create Product";
    showMessage($("form-message"), "");
    productDialog.showModal();
});

function openEditProduct(product) {
    productForm.reset();

    $("product-id").value = product.id;
    $("product-name").value = product.name || "";
    $("product-category").value = product.category || "";
    $("product-price").value = product.price ?? "";
    $("product-stock").value = product.stockQuantity ?? 0;
    $("product-image").value = product.imageUrl || "";
    $("product-description").value = product.description || "";

    $("dialog-title").textContent = "Edit Product";
    $("save-product").textContent = "Save Changes";
    showMessage($("form-message"), "");
    productDialog.showModal();
}

$("close-dialog").addEventListener("click", () => productDialog.close());
$("cancel-product").addEventListener("click", () => productDialog.close());

productsTableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const product = products.find(item => Number(item.id) === id);
    if (!product) return;

    if (button.dataset.action === "edit") {
        openEditProduct(product);
        return;
    }

    if (button.dataset.action === "delete") {
        const confirmed = confirm(
            `Delete "${product.name}"?\n\nThis action cannot be undone.`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await apiRequest(`/products/${id}`, { method: "DELETE" });
            showMessage(appMessage, "Product deleted successfully.", "success");
            await loadProducts();
        } catch (error) {
            showMessage(appMessage, error.message, "error");
        } finally {
            button.disabled = false;
        }
    }
});

productForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = $("product-id").value;
    const stockQuantity = Number($("product-stock").value);
    const price = Number($("product-price").value);

    if (!Number.isFinite(price) || price <= 0) {
        showMessage($("form-message"), "Enter a price greater than zero.", "error");
        return;
    }

    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        showMessage($("form-message"), "Stock must be a whole number of zero or more.", "error");
        return;
    }

    const product = {
        name: $("product-name").value.trim(),
        category: $("product-category").value.trim(),
        price,
        stockQuantity,
        imageUrl: $("product-image").value.trim(),
        description: $("product-description").value.trim()
    };

    if (!product.name || !product.category) {
        showMessage($("form-message"), "Name and category are required.", "error");
        return;
    }

    const saveButton = $("save-product");
    saveButton.disabled = true;
    showMessage($("form-message"), "Saving product...");

    try {
        await apiRequest(
            id ? `/products/${Number(id)}` : "/products",
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(product)
            }
        );

        productDialog.close();
        showMessage(
            appMessage,
            id ? "Product updated successfully." : "Product created successfully.",
            "success"
        );

        await loadProducts();
    } catch (error) {
        showMessage($("form-message"), error.message, "error");
    } finally {
        saveButton.disabled = false;
    }
});
// Password Show / Hide
$("toggle-password").addEventListener("click", () => {
    const passwordInput = $("password");
    const toggleButton = $("toggle-password");

    const showPassword = passwordInput.type === "password";

    passwordInput.type = showPassword ? "text" : "password";
    toggleButton.textContent = showPassword ? "Hide" : "Show";

    toggleButton.setAttribute(
        "aria-label",
        showPassword ? "Hide password" : "Show password"
    );
});