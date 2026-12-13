const API_URL = "http://localhost:8080/api/products";
const CART_API_URL = "http://localhost:8080/api/cart";
const CART_ID = "shopease-cart-001";

const productList = document.getElementById("product-list");

const categoryFilters = document.querySelectorAll(
    'input[name="category"]'
);

const priceFilters = document.querySelectorAll(
    'input[name="price"]'
);

// Load products from Spring Boot backend
async function loadProducts() {
    if (!productList) return;

    try {
        productList.textContent = "Loading products...";

        const response = await shopFetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }

        const products = await response.json();

        productList.replaceChildren();

        if (!Array.isArray(products) || products.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No products available at the moment.";
            productList.appendChild(message);
            return;
        }

        products.forEach(function(product) {
            const card = document.createElement("div");
            card.className = "product-card";

            card.dataset.category = product.category || "";
            card.dataset.price = product.price ?? 0;

            // Product image
            const image = document.createElement("img");

            image.src = product.imageUrl ||
                "https://placehold.co/600x400?text=ShopEase+Product";

            image.alt = product.name || "ShopEase product";
            image.loading = "lazy";

            image.onerror = function() {
                image.onerror = null;
                image.src =
                    "https://placehold.co/600x400?text=ShopEase+Product";
            };

            // Product information
            const info = document.createElement("div");
            info.className = "product-info";

            const category = document.createElement("span");
            category.className = "category";
            category.textContent = product.category || "General";

            const name = document.createElement("h3");
            name.textContent = product.name || "Unnamed Product";

            const description = document.createElement("p");
            description.textContent =
                product.description || "No description available.";

            const rating = document.createElement("div");
            rating.className = "rating";
            rating.textContent = "";

            const price = document.createElement("h4");

            price.textContent = Number(product.price || 0).toLocaleString(
                "en-IN",
                {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 2
                }
            );
            
            // Stock availability
            const stock = Number(product.stockQuantity ?? 0);

            const stockStatus = document.createElement("p");
            stockStatus.className = stock > 0
                ? "stock-status in-stock"
                : "stock-status out-of-stock";

            stockStatus.textContent = stock > 0
                ? `In Stock — ${stock} available`
                : "Out of Stock";



            // Add to Cart button
            
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = stock > 0
                ? "Add to Cart"
                : "Out of Stock";

            button.disabled = stock <= 0;

            if (stock <= 0) {
                button.className = "out-of-stock-button";
            }


            button.addEventListener("click", async function() {
                const originalText = button.textContent;

                button.disabled = true;
                button.textContent = "Adding...";

                try {
                    const cartResponse = await shopFetch(
                        `${CART_API_URL}/items`,
                        {
                            method: "POST",
                           headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${localStorage.getItem("customerToken")}`
                            },
                            body: JSON.stringify({
                                cartId: CART_ID,
                                productId: product.id,
                                quantity: 1
                            })
                        }
                    );

                    if (!cartResponse.ok) {
                        let errorMessage = "Unable to add product to cart.";

                        try {
                            const errorData = await cartResponse.json();

                            if (errorData.detail) {
                                errorMessage = errorData.detail;
                            } else if (errorData.message) {
                                errorMessage = errorData.message;
                            } else if (errorData.error) {
                                errorMessage = errorData.error;
                            }
                        } catch {
                            // Keep the default error message.
                        }

                        throw new Error(errorMessage);
                    }

                    const addedItem = await cartResponse.json();

                    button.textContent = "Added ✓";
                    await updateNavbarCartCount();

                    alert(
                        `${addedItem.name || product.name} added to your cart!`
                    );

                } catch (error) {
                    console.error("Add to cart failed:", error);

                    alert(
                        error.message ||
                        "Could not add the product. Please try again."
                    );

                    button.textContent = originalText;

                } finally {
                    button.disabled = false;
                }
            });

            info.appendChild(category);
            info.appendChild(name);
            info.appendChild(description);
            info.appendChild(rating);
            info.appendChild(price);
            info.appendChild(stockStatus);
            info.appendChild(button);

            card.appendChild(image);
            card.appendChild(info);

            productList.appendChild(card);
        });

        // Apply the selected filters
        filterProducts();

    } catch (error) {
        console.error("Error loading products:", error);

        productList.replaceChildren();

        const message = document.createElement("p");
        message.textContent =
            "Unable to load products. Check that the backend is running and try again.";

        productList.appendChild(message);
    }
}

// Filter products by category and price
function filterProducts() {
    let selectedCategory = "all";
    let selectedPrice = "all";

    categoryFilters.forEach(function(filter) {
        if (filter.checked) {
            selectedCategory = filter.value.toLowerCase();
        }
    });

    priceFilters.forEach(function(filter) {
        if (filter.checked) {
            selectedPrice = filter.value;
        }
    });

    const products = document.querySelectorAll(".product-card");

    products.forEach(function(product) {
        const category = (
            product.dataset.category || ""
        ).toLowerCase();

        const price = Number(product.dataset.price);

        const categoryMatch =
            selectedCategory === "all" ||
            selectedCategory === category;

        let priceMatch = false;

        if (selectedPrice === "all") {
            priceMatch = true;
        } else if (
            selectedPrice === "low" &&
            price < 3000
        ) {
            priceMatch = true;
        } else if (
            selectedPrice === "medium" &&
            price >= 3000 &&
            price <= 20000
        ) {
            priceMatch = true;
        } else if (
            selectedPrice === "high" &&
            price > 20000
        ) {
            priceMatch = true;
        }

        product.style.display =
            categoryMatch && priceMatch ? "" : "none";
    });
}

// Category filter events
categoryFilters.forEach(function(filter) {
    filter.addEventListener("change", filterProducts);
});

// Price filter events
priceFilters.forEach(function(filter) {
    filter.addEventListener("change", filterProducts);
});

// Start loading products
if (productList) {
    loadProducts();
}


async function updateNavbarCartCount() {
    const countElements = document.querySelectorAll(".cart-count");

    if (countElements.length === 0) return;

    try {
        const customerToken = localStorage.getItem("customerToken");

        const response = await shopFetch(
            `${CART_API_URL}/${CART_ID}`,
    {
        headers: {
            "Authorization": `Bearer ${customerToken}`
        }
    }
);

        if (!response.ok) {
            throw new Error("Unable to fetch cart");
        }

        const cart = await response.json();

        const totalItems = (cart.items || []).reduce(
            (total, item) => total + item.quantity,
            0
        );

        countElements.forEach(element => {
            element.textContent = totalItems;
        });

    } catch (error) {
        console.error("Cart count error:", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateNavbarCartCount();
});

// Update customer navbar based on login status
function updateCustomerNavbar() {
    const loginLink = document.getElementById("customer-login-link");

    if (!loginLink) return;

    const customerToken = localStorage.getItem("customerToken");

    if (customerToken) {
        loginLink.textContent = "Logout";
        loginLink.href = "#";

        loginLink.onclick = function(event) {
            event.preventDefault();

            localStorage.removeItem("customerToken");
            localStorage.removeItem("customerId");
            localStorage.removeItem("customerName");
            localStorage.removeItem("customerEmail");

            window.location.reload();
        };

    } else {
        loginLink.textContent = "Login";
        loginLink.href = "Login.html";
        loginLink.onclick = null;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateCustomerNavbar();
});
const contactForm = document.querySelector('.contact-form');
if (contactForm) contactForm.addEventListener('submit', async e => {
 e.preventDefault(); const button = contactForm.querySelector('button'); button.disabled = true;
 const result = document.getElementById('contact-result');
 try { const response = await shopFetch('http://localhost:8080/api/contact', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.fromEntries(new FormData(contactForm)))});
 if (!response.ok) throw Error('Unable to submit message.');
 result.textContent = SHOP_DEMO ? 'Demo only: no message was sent.' : 'Message submitted successfully.'; contactForm.reset();
 } catch(e) { result.textContent = e.message; } finally {button.disabled=false;}
});
