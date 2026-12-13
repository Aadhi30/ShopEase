
const CART_PAGE_API_URL = "http://localhost:8080/api/cart";
const CART_PAGE_ID = "shopease-cart-001";
const CHECKOUT_API_URL = "http://localhost:8080/api/orders/checkout";

const cartItemsContainer = document.getElementById("cart-items");
const itemCountElement = document.getElementById("cart-item-count");
const subtotalElement = document.getElementById("cart-subtotal");
const totalElement = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart-button");
const checkoutButton = document.getElementById("checkout-button");
const summaryMessage = document.getElementById("cart-summary-message");

function getCustomerAuthHeaders() {
    const customerToken = localStorage.getItem("customerToken");

    return {
        "Authorization": `Bearer ${customerToken}`
    };
}

// Format prices in Indian Rupees
function formatCurrency(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Read backend error responses safely

async function getErrorMessage(response) {
    const responseText = await response.text();

    console.error("API error status:", response.status);
    console.error("API error response:", responseText);

    if (!responseText) {
        return `Request failed with status ${response.status}`;
    }

    try {
        const data = JSON.parse(responseText);
        return data.detail ||
            data.message ||
            data.error ||
            responseText;
    } catch {
        return responseText;
    }
}


// Load cart from Spring Boot
async function loadCart() {
    cartItemsContainer.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "cart-status";
    loading.textContent = "Loading your cart...";
    cartItemsContainer.appendChild(loading);

    try {
        const response = await shopFetch(
    `${CART_PAGE_API_URL}/${encodeURIComponent(CART_PAGE_ID)}`,
    {
        headers: getCustomerAuthHeaders()
    }
);

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const cart = await response.json();
        renderCart(cart);

    } catch (error) {
        console.error("Unable to load cart:", error);

        cartItemsContainer.replaceChildren();

        const message = document.createElement("p");
        message.className = "cart-status error";
        message.textContent =
            "Unable to load your cart. Check that Spring Boot is running and refresh the page.";

        cartItemsContainer.appendChild(message);

        itemCountElement.textContent = "(—)";
        subtotalElement.textContent = formatCurrency(0);
        totalElement.textContent = formatCurrency(0);
        clearCartButton.disabled = true;
        checkoutButton.disabled = true;
    }
}

// Display cart items
function renderCart(cart) {
    const items = Array.isArray(cart.items) ? cart.items : [];

    cartItemsContainer.replaceChildren();

    const totalQuantity = items.reduce(function (sum, item) {
        return sum + Number(item.quantity || 0);
    }, 0);

    itemCountElement.textContent = `(${totalQuantity})`;
    subtotalElement.textContent = formatCurrency(cart.total);
    totalElement.textContent = formatCurrency(cart.total);

    clearCartButton.disabled = items.length === 0;
    checkoutButton.disabled = items.length === 0;

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "cart-status";

        const title = document.createElement("h3");
        title.textContent = "Your cart is empty";

        const description = document.createElement("p");
        description.textContent =
            "Browse our products and add something you love.";

        const link = document.createElement("a");
        link.href = "Products.html";
        link.textContent = "Explore products";

        empty.append(title, description, link);
        cartItemsContainer.appendChild(empty);
        return;
    }

    items.forEach(function (item) {
        const row = document.createElement("article");
        row.className = "cart-item";

        // Product name and unit price
        const main = document.createElement("div");
        main.className = "cart-item-main";

        const name = document.createElement("h3");
        name.className = "cart-item-name";
        name.textContent = item.name || "Product";

        const unitPrice = document.createElement("p");
        unitPrice.className = "cart-item-meta";
        unitPrice.textContent = `${formatCurrency(item.price)} each`;

        // Remove item button
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "cart-remove";
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function () {
            removeItem(item.id, removeButton);
        });

        main.append(name, unitPrice, removeButton);

        // Quantity controls
        const quantityControl = document.createElement("div");
        quantityControl.className = "quantity-control";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";
        decreaseButton.setAttribute("aria-label", "Decrease quantity");
        decreaseButton.disabled = Number(item.quantity) <= 1;

        decreaseButton.addEventListener("click", function () {
            updateQuantity(
                item.id,
                Number(item.quantity) - 1,
                decreaseButton
            );
        });

        const quantity = document.createElement("span");
        quantity.className = "quantity-value";
        quantity.textContent = String(item.quantity);

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.setAttribute("aria-label", "Increase quantity");

        increaseButton.addEventListener("click", function () {
            updateQuantity(
                item.id,
                Number(item.quantity) + 1,
                increaseButton
            );
        });

        quantityControl.append(
            decreaseButton,
            quantity,
            increaseButton
        );

        // Item subtotal
        const subtotal = document.createElement("div");
        subtotal.className = "cart-item-subtotal";
        subtotal.textContent = formatCurrency(item.subtotal);

        row.append(main, quantityControl, subtotal);
        cartItemsContainer.appendChild(row);
    });
}

// Update item quantity
async function updateQuantity(itemId, quantity, button) {
    button.disabled = true;
    summaryMessage.textContent = "Updating quantity...";

    try {
        const response = await shopFetch(
            `${CART_PAGE_API_URL}/${encodeURIComponent(CART_PAGE_ID)}/items/${itemId}?quantity=${quantity}`,
            {
                method: "PUT",
                headers: getCustomerAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        summaryMessage.textContent = "";
        await loadCart();

    } catch (error) {
        console.error("Unable to update quantity:", error);
        summaryMessage.textContent =
            error.message || "Could not update quantity.";
        button.disabled = false;
    }
}

// Remove one item
async function removeItem(itemId, button) {
    button.disabled = true;
    summaryMessage.textContent = "Removing item...";

    try {
        const response = await shopFetch(
            `${CART_PAGE_API_URL}/${encodeURIComponent(CART_PAGE_ID)}/items/${itemId}`,
           {
                method: "DELETE",
                headers: getCustomerAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        summaryMessage.textContent = "";
        await loadCart();

    } catch (error) {
        console.error("Unable to remove item:", error);
        summaryMessage.textContent =
            error.message || "Could not remove item.";
        button.disabled = false;
    }
}

// Clear the entire cart
async function clearCart() {
    const confirmed = window.confirm(
        "Are you sure you want to remove all items from your cart?"
    );

    if (!confirmed) return;

    clearCartButton.disabled = true;
    summaryMessage.textContent = "Clearing cart...";

    try {
        const response = await shopFetch(
            `${CART_PAGE_API_URL}/${encodeURIComponent(CART_PAGE_ID)}`,
            { method: "DELETE",
              headers: getCustomerAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        summaryMessage.textContent = "";
        await loadCart();

    } catch (error) {
        console.error("Unable to clear cart:", error);
        summaryMessage.textContent =
            error.message || "Could not clear cart.";
        clearCartButton.disabled = false;
    }
}

// Checkout: create an order using the logged-in customer's JWT
async function proceedToCheckout() {
    if (checkoutButton.disabled) return;

    const customerToken = localStorage.getItem("customerToken");

    if (!customerToken) {
        summaryMessage.textContent = "Please log in before checkout.";
        return;
    }

    let orderPlaced = false;
    checkoutButton.disabled = true;
    clearCartButton.disabled = true;
    checkoutButton.textContent = "Processing...";
    summaryMessage.textContent = "Placing your order...";

    try {
        const response = await shopFetch(CHECKOUT_API_URL, {
            method: "POST",
            headers: {
                ...getCustomerAuthHeaders(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                cartId: CART_PAGE_ID
            })
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        const order = await response.json();

       orderPlaced = true;
        window.location.href =
            `OrderSuccess.html?orderId=${encodeURIComponent(order.id)}`;
        return;

        summaryMessage.textContent = "Order placed successfully!";

    } catch (error) {
        console.error("Checkout failed:", error);

        summaryMessage.textContent =
            error.message || "Checkout failed.";

        alert("Checkout failed: " + (error.message || "Please try again."));

    } finally {
        if (!orderPlaced) {
        checkoutButton.textContent = "Proceed to Checkout";
        await loadCart();
    }
    }
}

// Event listeners — register each button only once
clearCartButton.addEventListener("click", clearCart);
checkoutButton.addEventListener("click", proceedToCheckout);

// Load cart when Cart.html opens
loadCart();
