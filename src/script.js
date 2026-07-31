document.addEventListener("DOMContentLoaded", () => {
  const storageKey = "taste-and-see-cart";
  const currencyFormatter = new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    minimumFractionDigits: 0,
  });

  const getCart = () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch (error) {
      return [];
    }
  };

  const saveCart = (cart) => {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  };

  const formatCurrency = (value) => currencyFormatter.format(value);

  const addToCart = (item) => {
    const cart = getCart();
    const existingItem = cart.find((entry) => entry.name === item.name);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }

    saveCart(cart);
    renderCartSummary();
    renderCheckoutSummary();
  };

  const removeFromCart = (name) => {
    const cart = getCart().filter((item) => item.name !== name);
    saveCart(cart);
    renderCartSummary();
    renderCheckoutSummary();
  };

  const renderCartSummary = () => {
    const cart = getCart();
    const countElements = document.querySelectorAll("[data-cart-count]");
    const totalElements = document.querySelectorAll("[data-cart-total]");
    const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
    const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);

    countElements.forEach((element) => {
      element.textContent = itemCount;
    });

    totalElements.forEach((element) => {
      element.textContent = formatCurrency(totalAmount);
    });
  };

  const renderCheckoutSummary = () => {
    const cart = getCart();
    const itemsContainer = document.querySelector("[data-checkout-items]");
    const totalElement = document.querySelector("[data-checkout-total]");
    const emptyMessage = document.querySelector("[data-empty-cart]");

    if (!itemsContainer || !totalElement) {
      return;
    }

    if (cart.length === 0) {
      itemsContainer.innerHTML = "<li class='empty-state'>No items selected yet.</li>";
      totalElement.textContent = "Estimated total: GH₵ 0";
      if (emptyMessage) {
        emptyMessage.style.display = "block";
      }
      return;
    }

    if (emptyMessage) {
      emptyMessage.style.display = "none";
    }

    itemsContainer.innerHTML = cart
      .map(
        (item) => `
          <li class="checkout-item">
            <div>
              <strong>${item.name}</strong>
              <span>${item.quantity} × ${formatCurrency(item.price)}</span>
            </div>
            <button class="remove-item-btn" type="button" data-remove-item="${item.name}">
              Remove
            </button>
          </li>
        `
      )
      .join("");

    const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    totalElement.textContent = `Estimated total: ${formatCurrency(totalAmount)}`;
  };

  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart({
        name: button.dataset.name,
        price: Number(button.dataset.price),
      });

      button.textContent = "Added ✓";
      window.setTimeout(() => {
        button.textContent = "Buy now";
      }, 1200);

      if (window.location.pathname.endsWith("/shop.html") || window.location.pathname.endsWith("shop.html")) {
        window.location.href = "checkout.html";
      }
    });
  });

  document.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-item]");

    if (removeButton) {
      removeFromCart(removeButton.dataset.removeItem);
    }
  });

  const forms = document.querySelectorAll("form");

  forms.forEach((form) => {
    const status = form.querySelector(".status-message");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (status) {
        status.textContent = "Thanks! Your request has been received.";
        status.style.display = "block";
      }

      if (form.id === "checkout-form") {
        saveCart([]);
        renderCartSummary();
        renderCheckoutSummary();
      }

      form.reset();
    });
  });

  renderCartSummary();
  renderCheckoutSummary();
});
