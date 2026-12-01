
/* =========================================================
   NEW YORK FLORAL DESIGN CENTER
   Shared JavaScript
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     SCROLL REVEAL
  ======================================================= */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("visible");
    });
  }


  /* =======================================================
     MOBILE NAVIGATION
  ======================================================= */

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", event => {
      if (
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }


  /* =======================================================
     SALE POPUP
  ======================================================= */

  const salePopup = document.getElementById("salePopup");
  const popupOverlay = document.getElementById("popupOverlay");
  const popupClose = document.getElementById("popupClose");

  function closePopup() {
    if (!salePopup || !popupOverlay) return;

    salePopup.classList.remove("show");
    popupOverlay.classList.remove("show");

    document.body.classList.remove("no-scroll");
  }

  function openPopup() {
    if (!salePopup || !popupOverlay) return;

    salePopup.classList.add("show");
    popupOverlay.classList.add("show");

    document.body.classList.add("no-scroll");
  }

  if (salePopup && popupOverlay) {
    const popupSeen = sessionStorage.getItem("floralPopupSeen");

    if (!popupSeen) {
      setTimeout(() => {
        openPopup();
        sessionStorage.setItem("floralPopupSeen", "true");
      }, 1800);
    }

    if (popupClose) {
      popupClose.addEventListener("click", closePopup);
    }

    popupOverlay.addEventListener("click", closePopup);
  }


  /* =======================================================
     SHOPPING CART
  ======================================================= */

  const cartToggle = document.getElementById("cartToggle");
  const cartClose = document.getElementById("cartClose");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");

  const cartItemsContainer = document.getElementById("cartItems");
  const cartCountElement = document.getElementById("cartCount");
  const cartTotalElement = document.getElementById("cartTotal");

  const checkoutBtn = document.getElementById("checkoutBtn");

  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem("floralCart")) || [];
  } catch (error) {
    cart = [];
  }

  function saveCart() {
    localStorage.setItem("floralCart", JSON.stringify(cart));
  }

  function openCart() {
    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.add("show");
    cartOverlay.classList.add("show");

    document.body.classList.add("no-scroll");
  }

  function closeCart() {
    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.remove("show");
    cartOverlay.classList.remove("show");

    document.body.classList.remove("no-scroll");
  }

  if (cartToggle) {
    cartToggle.addEventListener("click", openCart);
  }

  if (cartClose) {
    cartClose.addEventListener("click", closeCart);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener("click", closeCart);
  }


  /* =======================================================
     CART RENDER
  ======================================================= */

  function renderCart() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <p>Your bag is looking a little empty.</p>
          <p>Perhaps it needs a flower or two? ✿</p>
        </div>
      `;
    } else {
      cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
          <div>
            <h4>${escapeHTML(item.name)}</h4>
            <p>$${item.price.toFixed(2)} × ${item.quantity}</p>
          </div>
          <div>
            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
            <br>
            <button class="cart-item-remove" data-remove="${index}">
              Remove
            </button>
          </div>
        </div>
      `).join("");
    }

    const totalQuantity = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalPrice = cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    if (cartCountElement) {
      cartCountElement.textContent = totalQuantity;
    }

    if (cartTotalElement) {
      cartTotalElement.textContent = "$" + totalPrice.toFixed(2);
    }

    cartItemsContainer.querySelectorAll("[data-remove]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.remove);

        cart.splice(index, 1);

        saveCart();
        renderCart();
      });
    });
  }


  /* =======================================================
     HTML SAFETY
  ======================================================= */

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return entities[character];
    });
  }


  /* =======================================================
     ADD TO CART
  ======================================================= */

  document.querySelectorAll("[data-add]").forEach(button => {

    button.addEventListener("click", () => {

      const name = button.dataset.add;
      const price = Number(button.dataset.price);

      if (!name || !Number.isFinite(price)) return;

      const existingItem = cart.find(item => item.name === name);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
          name,
          price,
          quantity: 1
        });
      }

      saveCart();
      renderCart();

      button.textContent = "ADDED ✓";

      setTimeout(() => {
        button.textContent = "ADD TO BAG +";
      }, 1200);

    });

  });


  /* =======================================================
     CHECKOUT DEMO
  ======================================================= */

  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {

      if (cart.length === 0) {
        alert("Your flower bag is empty. Let's find something lovely!");
        return;
      }

      alert(
        "This is a portfolio demo. " +
        "The shopping bag works, but payment and checkout " +
        "have not been connected."
      );

    });
  }


  /* =======================================================
     PRODUCT FILTER
  ======================================================= */

  const productFilter = document.getElementById("productFilter");
  const shopProducts = document.getElementById("shopProducts");

  if (productFilter && shopProducts) {

    function applyFilter(filter) {
      const products = shopProducts.querySelectorAll(".product-card");

      products.forEach(product => {

        const categories = (product.dataset.category || "")
          .split(/\s+/)
          .filter(Boolean);

        const matches =
          filter === "all" ||
          categories.includes(filter);

        product.classList.toggle("hidden", !matches);

      });
    }

    productFilter.addEventListener("change", () => {
      applyFilter(productFilter.value);
    });

    const params = new URLSearchParams(window.location.search);
    const categoryFromURL = params.get("category");

    if (
      categoryFromURL &&
      [...productFilter.options].some(option => option.value === categoryFromURL)
    ) {
      productFilter.value = categoryFromURL;
      applyFilter(categoryFromURL);
    } else {
      applyFilter("all");
    }

  }


  /* =======================================================
     PROMO CODE COPY
  ======================================================= */

  const copyPromo = document.getElementById("copyPromo");
  const promoCode = document.getElementById("promoCode");
  const promoFeedback = document.getElementById("promoFeedback");

  if (copyPromo && promoCode) {

    copyPromo.addEventListener("click", async () => {

      const code = promoCode.textContent.trim();

      try {

        await navigator.clipboard.writeText(code);

        if (promoFeedback) {
          promoFeedback.textContent = "Copied! Now that's a little extra. ✿";
        }

        copyPromo.textContent = "COPIED ✓";

      } catch (error) {

        if (promoFeedback) {
          promoFeedback.textContent =
            "Copy unavailable. Please select the code manually.";
        }

      }

    });

  }


  /* =======================================================
     INITIAL RENDER
  ======================================================= */

  renderCart();

});
