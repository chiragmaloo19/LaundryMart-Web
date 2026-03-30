// ============================================================
//  EMAILJS SETUP
// ============================================================
emailjs.init("fJKwMxfWJAK0i8sj1");
// ============================================================
//  SERVICES DATA
//  Each service has: id, emoji, display name, and price (₹)
// ============================================================
const SERVICES = [
  { id: 1, emoji: "👔", name: "Dry Cleaning",            price: 200  },
  { id: 2, emoji: "🧺", name: "Wash & Fold",              price: 100  },
  { id: 3, emoji: "👕", name: "Ironing",                  price: 30   },
  { id: 4, emoji: "🧴", name: "Stain Removal",            price: 500  },
  { id: 5, emoji: "🥻", name: "Leather & Suede Cleaning", price: 999  },
  { id: 6, emoji: "👗", name: "Wedding Dress Cleaning",   price: 2800 },
];
// ============================================================
//  CART STATE
//  cart is now an array of objects: { id, qty }
// ============================================================
let cart = [];
// ============================================================
//  CART HELPERS
// ============================================================
function getCartItem(id) {
  return cart.find(item => item.id === id);
}

function isInCart(id) {
  return !!getCartItem(id);
}
// ============================================================
//  RENDER SERVICE LIST
//  When NOT in cart → show "Add Item" button
//  When IN cart     → show − qty + controls + Remove button
// ============================================================
function renderServices() {
  const list = document.getElementById("serviceList");

  list.innerHTML = SERVICES.map(service => {
    const cartItem = getCartItem(service.id);
    const inCart   = !!cartItem;
    const qty      = inCart ? cartItem.qty : 1;

    return `
      <div class="service-item" id="service-${service.id}">
        <span class="service-emoji">${service.emoji}</span>
        <div class="service-info">
          <div class="service-name">${service.name}</div>
          <div class="service-price">₹${service.price.toFixed(2)} <span class="price-per">/ item</span></div>
        </div>
        ${inCart ? `
          <div class="qty-controls">
            <button type="button" class="qty-btn qty-minus" onclick="changeQty(${service.id}, -1)" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${qty}</span>
            <button type="button" class="qty-btn qty-plus"  onclick="changeQty(${service.id}, +1)" aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="btn-remove-item" onclick="removeFromCart(${service.id})">Remove ⊖</button>
        ` : `
          <button type="button" class="btn-add-item" onclick="addToCart(${service.id})">Add Item ⊕</button>
        `}
      </div>
    `;
  }).join("");
}
// ============================================================
//  RENDER CART TABLE
//  Shows: S.No | Service Name | Qty | Unit Price | Subtotal
// ============================================================
function renderCart() {
  const tbody   = document.getElementById("cartBody");
  const totalEl = document.getElementById("totalAmount");

  if (cart.length === 0) {
    tbody.innerHTML = `<tr id="emptyCartRow"><td colspan="5" class="empty-cart">No items added yet.</td></tr>`;
    totalEl.textContent = "₹0.00";
    return;
  }
  let grandTotal = 0;

  tbody.innerHTML = cart.map((cartItem, index) => {
    const service  = SERVICES.find(s => s.id === cartItem.id);
    const subtotal = service.price * cartItem.qty;
    grandTotal    += subtotal;
    return `
      <tr>
        <td>${index + 1}</td>
        <td>${service.name}</td>
        <td>${cartItem.qty}</td>
        <td>₹${service.price.toFixed(2)}</td>
        <td>₹${subtotal.toFixed(2)}</td>
      </tr>
    `;
  }).join("");

  totalEl.textContent = `₹${grandTotal.toFixed(2)}`;
}
// ============================================================
//  ADD TO CART  — default qty 1
// ============================================================
function addToCart(id) {
  if (!isInCart(id)) {
    cart.push({ id, qty: 1 });
    renderServices();
    renderCart();
  }
}
// ============================================================
//  CHANGE QTY  — delta is +1 or -1; min qty is 1
// ============================================================
function changeQty(id, delta) {
  const item = getCartItem(id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  renderServices();
  renderCart();
}
// ============================================================
//  REMOVE FROM CART
// ============================================================
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  renderServices();
  renderCart();
}
// ============================================================
//  BOOK NOW — Validation + EmailJS submission
// ============================================================
document.getElementById("bookNowBtn").addEventListener("click", function () {
  const name      = document.getElementById("bookName").value.trim();
  const email     = document.getElementById("bookEmail").value.trim();
  const phone     = document.getElementById("bookPhone").value.trim();
  const confirmEl = document.getElementById("bookingConfirm");

  confirmEl.textContent = "";
  confirmEl.style.color = "";

  if (!name || !email || !phone) {
    confirmEl.style.color = "#f44336";
    confirmEl.textContent = "Please fill in all fields before booking.";
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    confirmEl.style.color = "#f44336";
    confirmEl.textContent = "Please enter a valid email address (e.g. name@example.com).";
    return;
  }

  const phoneDigitsOnly  = phone.replace(/[\s\-]/g, "");
  const phoneFormatValid = /^[\d\s\-]+$/.test(phone);
  const phoneMinLength   = phoneDigitsOnly.length >= 7;

  if (!phoneFormatValid || !phoneMinLength) {
    confirmEl.style.color = "#f44336";
    confirmEl.textContent = "Please enter a valid phone number (min 7 digits; digits, spaces, or dashes only).";
    return;
  }

  if (cart.length === 0) {
    confirmEl.style.color = "#f44336";
    confirmEl.textContent = "Please add at least one service to the cart.";
    return;
  }

  // Build a detailed summary: "Dry Cleaning x2, Ironing x5"
  const serviceNames = cart.map(cartItem => {
    const s = SERVICES.find(sv => sv.id === cartItem.id);
    return `${s.name} x${cartItem.qty}`;
  }).join(", ");

  const totalAmount = cart.reduce((sum, cartItem) => {
    const s = SERVICES.find(sv => sv.id === cartItem.id);
    return sum + s.price * cartItem.qty;
  }, 0);

  const templateParams = {
    to_name:    "LaundryMart Team",
    from_name:  name,
    from_email: email,
    phone:      phone,
    services:   serviceNames,
    total:      `₹${totalAmount.toFixed(2)}`,
  };

  function resetAfterBooking() {
    confirmEl.style.color = "#4caf50";
    confirmEl.textContent = "Thank you For Booking the Service! We will get back to you soon.";
    document.getElementById("bookName").value  = "";
    document.getElementById("bookEmail").value = "";
    document.getElementById("bookPhone").value = "";
    cart = [];
    renderServices();
    renderCart();
  }

  emailjs.send("service_qqmcxls", "template_9lqedhp", templateParams)
    .then(() => {
      resetAfterBooking();
    })
    .catch((err) => {
      console.error("EmailJS error:", err);
      confirmEl.style.color = "#f44336";
      confirmEl.textContent = "Something went wrong. Please try again or contact us directly.";
    });
});


// ============================================================
//  NEWSLETTER SUBSCRIBE
// ============================================================
document.getElementById("subscribeBtn").addEventListener("click", function () {
  const name  = document.getElementById("nlName").value.trim();
  const email = document.getElementById("nlEmail").value.trim();
  const msgEl = document.getElementById("subscribeMsg");

  msgEl.textContent = "";

  if (!name || !email) {
    msgEl.textContent = "Please enter your name and email.";
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    msgEl.textContent = "Please enter a valid email address.";
    return;
  }

  const templateParams = {
    from_name:  name,
    from_email: email,
  };

  emailjs.send("service_qqmcxls", "template_gicwrnr", templateParams)
    .then(() => {
      msgEl.textContent = `✓ Thanks ${name}! You've subscribed successfully.`;
      document.getElementById("nlName").value  = "";
      document.getElementById("nlEmail").value = "";
    })
    .catch((err) => {
      console.error("EmailJS newsletter error:", err);
      msgEl.textContent = "Something went wrong. Please try again.";
    });
});
// ============================================================
//  MOBILE NAV TOGGLE
// ============================================================
document.getElementById("navToggle").addEventListener("click", function () {
  const navLinks = document.getElementById("navLinks");
  navLinks.classList.toggle("open");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", function () {
    const navLinks = document.getElementById("navLinks");
    navLinks.classList.remove("open");
  });
});
// ============================================================
//  INIT — Run on page load
// ============================================================
renderServices();
renderCart();
