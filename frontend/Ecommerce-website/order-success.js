const ORDER_API_URL = "http://localhost:8080/api/orders";

const orderDetails = document.getElementById("order-details");

function getCustomerAuthHeaders() {
    const customerToken = localStorage.getItem("customerToken");

    return {
        "Authorization": `Bearer ${customerToken}`
    };
}

function formatCurrency(value) {
    return Number(value || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

async function loadOrderDetails() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("orderId");

    if (!orderId) {
        orderDetails.textContent = "Order ID is missing from the page URL.";
        return;
    }

    const token = localStorage.getItem("customerToken");

    if (!token) {
        orderDetails.textContent = "Please log in to view your order details.";
        return;
    }

    try {
        const headers = getCustomerAuthHeaders();

        const [summaryResponse, itemsResponse] = await Promise.all([
            shopFetch(`${ORDER_API_URL}/${encodeURIComponent(orderId)}/summary`, {
                headers
            }),
            shopFetch(`${ORDER_API_URL}/${encodeURIComponent(orderId)}/items`, {
                headers
            })
        ]);

        if (!summaryResponse.ok || !itemsResponse.ok) {
            throw new Error("Unable to load this order. Please check your login and try again.");
        }

        const order = await summaryResponse.json();
        const items = await itemsResponse.json();

        orderDetails.replaceChildren();

        const orderNumber = document.createElement("p");
        orderNumber.textContent = `Order ID: ${order.id}`;

        const orderStatus = document.createElement("p");
        orderStatus.textContent = `Status: ${order.status}`;

        const orderDate = document.createElement("p");
        orderDate.textContent =
            `Order date: ${new Date(order.orderDate).toLocaleString("en-IN")}`;

        const productsHeading = document.createElement("h2");
        productsHeading.textContent = "Items ordered";

        const productList = document.createElement("ul");

        items.forEach(function (item) {
            const listItem = document.createElement("li");
            listItem.textContent =
                `${item.productName} — ${item.quantity} × ` +
                `${formatCurrency(item.unitPrice)} = ${formatCurrency(item.subtotal)}`;

            productList.appendChild(listItem);
        });

        const total = document.createElement("p");
        total.className = "order-total";
        total.textContent = `Order total: ${formatCurrency(order.totalAmount)}`;

        orderDetails.append(
            orderNumber,
            orderStatus,
            orderDate,
            productsHeading,
            productList,
            total
        );

    } catch (error) {
        console.error("Unable to load order details:", error);
        orderDetails.textContent =
            error.message || "Unable to load your order details.";
    }
}

loadOrderDetails();