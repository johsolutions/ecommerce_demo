(() => {
  const state = {
    store: null,
    product: null,
    activeImageIndex: 0,
    selectedSize: null,
    quantity: 1,
    paymentMethod: "COD",
    lastOrderResponse: null,
  };

  const els = {
    loadingState: document.getElementById("loadingState"),
    step1Section: document.getElementById("step1Section"),
    step2Section: document.getElementById("step2Section"),
    step3Section: document.getElementById("step3Section"),
    stepItems: document.querySelectorAll(".step-item"),

    supportNote: document.getElementById("supportNote"),
    brandName: document.getElementById("brandName"),
    brandTagline: document.getElementById("brandTagline"),
    footerBrand: document.getElementById("footerBrand"),
    footerYear: document.getElementById("footerYear"),
    headerStockPill: document.getElementById("headerStockPill"),

    productBadge: document.getElementById("productBadge"),
    mainImageFrame: document.getElementById("mainImageFrame"),
    mainProductImage: document.getElementById("mainProductImage"),
    galleryPrevBtn: document.getElementById("galleryPrevBtn"),
    galleryNextBtn: document.getElementById("galleryNextBtn"),
    galleryCounter: document.getElementById("galleryCounter"),
    thumbnailStrip: document.getElementById("thumbnailStrip"),

    productSku: document.getElementById("productSku"),
    overallStockChip: document.getElementById("overallStockChip"),
    productName: document.getElementById("productName"),
    productSubtitle: document.getElementById("productSubtitle"),
    sellingPrice: document.getElementById("sellingPrice"),
    mrpPrice: document.getElementById("mrpPrice"),
    discountTag: document.getElementById("discountTag"),
    deliveryHint: document.getElementById("deliveryHint"),
    soldOutBanner: document.getElementById("soldOutBanner"),
    purchaseControls: document.getElementById("purchaseControls"),

    sizeGrid: document.getElementById("sizeGrid"),
    selectedSizeStatus: document.getElementById("selectedSizeStatus"),
    sizeGuideNote: document.getElementById("sizeGuideNote"),
    qtyMinusBtn: document.getElementById("qtyMinusBtn"),
    qtyPlusBtn: document.getElementById("qtyPlusBtn"),
    qtyValue: document.getElementById("qtyValue"),
    step1Error: document.getElementById("step1Error"),
    goToStep2Btn: document.getElementById("goToStep2Btn"),

    paymentMethodsBadge: document.getElementById("paymentMethodsBadge"),
    productDescription: document.getElementById("productDescription"),
    highlightsList: document.getElementById("highlightsList"),

    backToStep1Btn: document.getElementById("backToStep1Btn"),
    checkoutForm: document.getElementById("checkoutForm"),
    codOptionCard: document.getElementById("codOptionCard"),
    upiOptionCard: document.getElementById("upiOptionCard"),
    codFeeBadge: document.getElementById("codFeeBadge"),
    upiOptionDesc: document.getElementById("upiOptionDesc"),
    upiCallout: document.getElementById("upiCallout"),
    upiIdDisplay: document.getElementById("upiIdDisplay"),
    upiNoteDisplay: document.getElementById("upiNoteDisplay"),
    step2Error: document.getElementById("step2Error"),
    submitOrderBtn: document.getElementById("submitOrderBtn"),

    summaryThumb: document.getElementById("summaryThumb"),
    summaryProductName: document.getElementById("summaryProductName"),
    summaryVariant: document.getElementById("summaryVariant"),
    summarySubtotal: document.getElementById("summarySubtotal"),
    summaryDelivery: document.getElementById("summaryDelivery"),
    summaryCodRow: document.getElementById("summaryCodRow"),
    summaryCodCharge: document.getElementById("summaryCodCharge"),
    summaryPaymentLabel: document.getElementById("summaryPaymentLabel"),
    summaryTotal: document.getElementById("summaryTotal"),

    confirmOrderId: document.getElementById("confirmOrderId"),
    confirmSummaryBox: document.getElementById("confirmSummaryBox"),
    openWhatsappLink: document.getElementById("openWhatsappLink"),
    copyOrderBtn: document.getElementById("copyOrderBtn"),
    newOrderBtn: document.getElementById("newOrderBtn"),

    lightboxModal: document.getElementById("lightboxModal"),
    lightboxImage: document.getElementById("lightboxImage"),
    lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
  };

  function formatMoney(amount) {
    const cur = state.store?.currencySymbol || "₹";
    return `${cur}${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function setStep(stepNumber) {
    els.step1Section.classList.toggle("is-hidden", stepNumber !== 1);
    els.step2Section.classList.toggle("is-hidden", stepNumber !== 2);
    els.step3Section.classList.toggle("is-hidden", stepNumber !== 3);

    els.stepItems.forEach((item) => {
      const n = Number(item.dataset.step);
      item.classList.toggle("is-active", n === stepNumber);
      item.classList.toggle("is-done", n < stepNumber);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getSelectedSizeObj() {
    if (!state.product || !state.selectedSize) return null;
    return state.product.sizes.find((s) => s.label === state.selectedSize) || null;
  }

  function renderGallery() {
    const images = state.product.images || [];
    if (images.length === 0) {
      els.mainProductImage.src = "";
      els.mainProductImage.alt = state.product.name;
      els.galleryCounter.textContent = "0 / 0";
      els.galleryPrevBtn.classList.add("is-hidden");
      els.galleryNextBtn.classList.add("is-hidden");
      els.thumbnailStrip.innerHTML = "";
      return;
    }

    if (state.activeImageIndex >= images.length) state.activeImageIndex = 0;
    if (state.activeImageIndex < 0) state.activeImageIndex = images.length - 1;

    const currentUrl = images[state.activeImageIndex];
    if (els.mainProductImage.getAttribute("src") !== currentUrl) {
      els.mainProductImage.classList.remove("is-switching");
      void els.mainProductImage.offsetWidth;
      els.mainProductImage.src = currentUrl;
      els.mainProductImage.classList.add("is-switching");
    }
    els.mainProductImage.alt = `${state.product.name} - view ${state.activeImageIndex + 1}`;
    els.galleryCounter.textContent = `${state.activeImageIndex + 1} / ${images.length}`;

    const multi = images.length > 1;
    els.galleryPrevBtn.classList.toggle("is-hidden", !multi);
    els.galleryNextBtn.classList.toggle("is-hidden", !multi);

    els.thumbnailStrip.innerHTML = "";
    images.forEach((url, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `thumb-btn${idx === state.activeImageIndex ? " is-active" : ""}`;
      btn.setAttribute("aria-label", `View photo ${idx + 1}`);
      const img = document.createElement("img");
      img.src = url;
      img.alt = `Thumbnail ${idx + 1}`;
      btn.appendChild(img);
      btn.addEventListener("click", () => {
        state.activeImageIndex = idx;
        renderGallery();
      });
      els.thumbnailStrip.appendChild(btn);
    });
  }

  function renderSizes() {
    const sizes = state.product.sizes || [];
    const totalStock = sizes.reduce((sum, s) => sum + (Number(s.stock) || 0), 0);
    const available = state.product.isActive && totalStock > 0;

    // Header & Overall stock badge
    els.headerStockPill.classList.toggle("is-soldout", !available);
    els.headerStockPill.querySelector("span:last-child").textContent = available
      ? "In Stock • Ready to Ship"
      : "Currently Sold Out";

    els.overallStockChip.className = "stock-chip";
    if (!available) {
      els.overallStockChip.textContent = "Sold Out";
      els.overallStockChip.classList.add("is-out");
    } else if (totalStock <= 5) {
      els.overallStockChip.textContent = `Only ${totalStock} Left`;
      els.overallStockChip.classList.add("is-low");
    } else {
      els.overallStockChip.textContent = "In Stock";
    }

    els.soldOutBanner.classList.toggle("is-hidden", available);
    els.purchaseControls.classList.toggle("is-hidden", !available);

    // Ensure selected size is valid and in stock
    const currentObj = getSelectedSizeObj();
    if (!currentObj || currentObj.stock <= 0) {
      const firstAvailable = sizes.find((s) => s.stock > 0);
      state.selectedSize = firstAvailable ? firstAvailable.label : null;
      state.quantity = 1;
    }

    els.sizeGrid.innerHTML = "";
    sizes.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const out = s.stock <= 0;
      const isSelected = !out && state.selectedSize === s.label;
      btn.className = `size-btn${isSelected ? " is-selected" : ""}`;
      btn.disabled = out;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));

      const labelEl = document.createElement("span");
      labelEl.className = "size-btn-label";
      labelEl.textContent = s.label;
      btn.appendChild(labelEl);

      const subEl = document.createElement("span");
      subEl.className = "size-btn-sub";
      subEl.textContent = out ? "Sold Out" : s.chest || `${s.stock} left`;
      btn.appendChild(subEl);

      btn.addEventListener("click", () => {
        state.selectedSize = s.label;
        state.quantity = Math.min(state.quantity, s.stock);
        if (state.quantity < 1) state.quantity = 1;
        els.step1Error.classList.add("is-hidden");
        renderSizes();
      });

      els.sizeGrid.appendChild(btn);
    });

    const activeSize = getSelectedSizeObj();
    if (activeSize) {
      els.selectedSizeStatus.className = "size-stock-status";
      if (activeSize.stock <= 4) {
        els.selectedSizeStatus.textContent = `Hurry! Only ${activeSize.stock} left in ${activeSize.label}`;
        els.selectedSizeStatus.classList.add("is-low");
      } else {
        els.selectedSizeStatus.textContent = `${activeSize.stock} pieces available in ${activeSize.label}`;
      }
      if (state.quantity > activeSize.stock) state.quantity = activeSize.stock;
      els.qtyValue.textContent = String(state.quantity);
      els.qtyMinusBtn.disabled = state.quantity <= 1;
      els.qtyPlusBtn.disabled = state.quantity >= activeSize.stock;
    } else {
      els.selectedSizeStatus.textContent = "Out of stock";
    }
  }

  function renderPaymentMethods() {
    const { codEnabled, upiEnabled, codCharge, upiId, upiNote } = state.store;

    els.codOptionCard.classList.toggle("is-hidden", !codEnabled);
    els.upiOptionCard.classList.toggle("is-hidden", !upiEnabled);

    els.codFeeBadge.textContent =
      codCharge > 0 ? `+${formatMoney(codCharge)}` : "Free";

    if (upiNote) {
      els.upiOptionDesc.textContent = upiNote;
      els.upiNoteDisplay.textContent = upiNote;
    }
    if (upiId) {
      els.upiIdDisplay.textContent = upiId;
      els.upiIdDisplay.parentElement.classList.remove("is-hidden");
    } else {
      els.upiIdDisplay.parentElement.classList.add("is-hidden");
    }

    if (codEnabled && upiEnabled) {
      els.paymentMethodsBadge.textContent = "COD & UPI";
    } else if (codEnabled) {
      els.paymentMethodsBadge.textContent = "Cash on Delivery";
    } else {
      els.paymentMethodsBadge.textContent = "UPI Accepted";
    }

    // Ensure valid default payment choice
    if (state.paymentMethod === "COD" && !codEnabled) {
      state.paymentMethod = "UPI";
    } else if (state.paymentMethod === "UPI" && !upiEnabled) {
      state.paymentMethod = "COD";
    }

    const radio = els.checkoutForm.querySelector(
      `input[name="paymentMethod"][value="${state.paymentMethod}"]`
    );
    if (radio) radio.checked = true;
    updateOrderSummary();
  }

  function updateOrderSummary() {
    if (!state.store || !state.product) return;

    const unit = Number(state.product.price) || 0;
    const subtotal = unit * state.quantity;
    const delivery = Number(state.store.deliveryCharge) || 0;
    const codCharge =
      state.paymentMethod === "COD" ? Number(state.store.codCharge) || 0 : 0;
    const total = subtotal + delivery + codCharge;

    els.summaryThumb.src = state.product.images[0] || "";
    els.summaryProductName.textContent = state.product.name;
    els.summaryVariant.textContent = `Size: ${state.selectedSize || "-"} • Qty: ${state.quantity}`;
    els.summarySubtotal.textContent = formatMoney(subtotal);
    els.summaryDelivery.textContent = delivery > 0 ? formatMoney(delivery) : "FREE";

    els.summaryCodRow.classList.toggle("is-hidden", codCharge <= 0);
    els.summaryCodCharge.textContent = formatMoney(codCharge);

    els.summaryPaymentLabel.textContent =
      state.paymentMethod === "UPI" ? "UPI Payment" : "Cash on Delivery";
    els.summaryTotal.textContent = formatMoney(total);

    els.upiCallout.classList.toggle("is-hidden", state.paymentMethod !== "UPI");
  }

  function renderStorefront() {
    const { store, product } = state;

    document.title = `${product.name} | ${store.brandName}`;
    els.brandName.textContent = store.brandName;
    els.brandTagline.textContent = store.tagline || "";
    els.footerBrand.textContent = store.brandName;
    els.footerYear.textContent = String(new Date().getFullYear());
    els.supportNote.textContent =
      store.supportNote || "Direct WhatsApp Order Confirmation";

    els.productBadge.textContent = product.badge || "";
    els.productBadge.classList.toggle("is-hidden", !product.badge);

    els.productSku.textContent = product.sku ? `SKU: ${product.sku}` : "";
    els.productName.textContent = product.name;
    els.productSubtitle.textContent = product.subtitle || "";
    els.sellingPrice.textContent = formatMoney(product.price);

    if (product.mrp && product.mrp > product.price) {
      const pct = Math.round(((product.mrp - product.price) / product.mrp) * 100);
      els.mrpPrice.textContent = formatMoney(product.mrp);
      els.mrpPrice.classList.remove("is-hidden");
      els.discountTag.textContent = `${pct}% OFF`;
      els.discountTag.classList.remove("is-hidden");
    } else {
      els.mrpPrice.classList.add("is-hidden");
      els.discountTag.classList.add("is-hidden");
    }

    els.deliveryHint.textContent =
      store.deliveryCharge > 0
        ? `Inclusive of all taxes • Delivery ${formatMoney(store.deliveryCharge)}`
        : "Inclusive of all taxes • Free Delivery";

    els.sizeGuideNote.textContent = product.sizeGuideNote || "";
    els.productDescription.textContent = product.description || "";

    els.highlightsList.innerHTML = "";
    (product.highlights || []).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      els.highlightsList.appendChild(li);
    });

    renderGallery();
    renderSizes();
    renderPaymentMethods();

    els.loadingState.classList.add("is-hidden");
    setStep(1);
  }

  async function loadStore() {
    try {
      const res = await fetch("/api/store", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load store");
      const data = await res.json();
      state.store = data.store;
      state.product = data.product;
      renderStorefront();
    } catch (err) {
      els.loadingState.innerHTML =
        "<p>Unable to load product details right now. Please refresh the page.</p>";
    }
  }

  // Event Listeners
  els.galleryPrevBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    state.activeImageIndex -= 1;
    renderGallery();
  });

  els.galleryNextBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    state.activeImageIndex += 1;
    renderGallery();
  });

  els.mainImageFrame.addEventListener("click", () => {
    const url = state.product?.images?.[state.activeImageIndex];
    if (!url) return;
    els.lightboxImage.src = url;
    els.lightboxModal.classList.remove("is-hidden");
  });

  els.lightboxCloseBtn.addEventListener("click", () => {
    els.lightboxModal.classList.add("is-hidden");
  });

  els.lightboxModal.addEventListener("click", (e) => {
    if (e.target === els.lightboxModal) {
      els.lightboxModal.classList.add("is-hidden");
    }
  });

  els.qtyMinusBtn.addEventListener("click", () => {
    if (state.quantity > 1) {
      state.quantity -= 1;
      renderSizes();
    }
  });

  els.qtyPlusBtn.addEventListener("click", () => {
    const sizeObj = getSelectedSizeObj();
    if (sizeObj && state.quantity < sizeObj.stock) {
      state.quantity += 1;
      renderSizes();
    }
  });

  els.goToStep2Btn.addEventListener("click", () => {
    const sizeObj = getSelectedSizeObj();
    if (!sizeObj || sizeObj.stock < state.quantity) {
      els.step1Error.textContent = "Please select an available size to continue.";
      els.step1Error.classList.remove("is-hidden");
      return;
    }
    els.step1Error.classList.add("is-hidden");
    updateOrderSummary();
    setStep(2);
  });

  els.backToStep1Btn.addEventListener("click", () => {
    els.step2Error.classList.add("is-hidden");
    setStep(1);
  });

  els.checkoutForm
    .querySelectorAll('input[name="paymentMethod"]')
    .forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.paymentMethod = e.target.value;
        updateOrderSummary();
      });
    });

  els.checkoutForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.step2Error.classList.add("is-hidden");

    const formData = new FormData(els.checkoutForm);
    const customer = {
      name: String(formData.get("name") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      address: String(formData.get("address") || "").trim(),
      landmark: String(formData.get("landmark") || "").trim(),
      city: String(formData.get("city") || "").trim(),
      state: String(formData.get("state") || "").trim(),
      pincode: String(formData.get("pincode") || "").trim(),
      notes: String(formData.get("notes") || "").trim(),
    };

    if (
      !customer.name ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode
    ) {
      els.step2Error.textContent =
        "Please fill in all required fields marked with *.";
      els.step2Error.classList.remove("is-hidden");
      return;
    }

    const phoneDigits = customer.phone.replace(/[^\d]/g, "");
    if (phoneDigits.length < 10) {
      els.step2Error.textContent =
        "Please enter a valid 10-digit mobile / WhatsApp number.";
      els.step2Error.classList.remove("is-hidden");
      return;
    }

    els.submitOrderBtn.disabled = true;
    els.submitOrderBtn.querySelector("span").textContent =
      "Preparing WhatsApp Order...";

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          size: state.selectedSize,
          quantity: state.quantity,
          paymentMethod: state.paymentMethod,
          customer,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Could not submit order.");
      }

      state.lastOrderResponse = result;
      if (result.sizes) {
        state.product.sizes = result.sizes;
      }

      const ord = result.order;
      els.confirmOrderId.textContent = `Order ID: ${result.orderId}`;
      els.openWhatsappLink.href = result.whatsappUrl;

      els.confirmSummaryBox.innerHTML = "";
      const summaryRows = [
        ["Product", `${ord.productName} (Size ${ord.size} × ${ord.quantity})`],
        ["Total Payable", formatMoney(ord.total)],
        [
          "Payment Method",
          ord.paymentMethod === "UPI"
            ? "UPI Payment (Confirm on WhatsApp)"
            : "Cash on Delivery (COD)",
        ],
        ["Customer", `${ord.customer.name} • ${ord.customer.phone}`],
        [
          "Delivery Address",
          `${ord.customer.address}${ord.customer.landmark ? ", " + ord.customer.landmark : ""}, ${ord.customer.city}, ${ord.customer.state} - ${ord.customer.pincode}`,
        ],
      ];

      summaryRows.forEach(([label, val]) => {
        const div = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        div.appendChild(strong);
        div.appendChild(document.createTextNode(val));
        els.confirmSummaryBox.appendChild(div);
      });

      setStep(3);

      // Automatically trigger WhatsApp handoff in new tab
      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      els.step2Error.textContent = err.message || "Something went wrong.";
      els.step2Error.classList.remove("is-hidden");
    } finally {
      els.submitOrderBtn.disabled = false;
      els.submitOrderBtn.querySelector("span").textContent =
        "Confirm Order on WhatsApp";
    }
  });

  els.copyOrderBtn.addEventListener("click", async () => {
    const url = state.lastOrderResponse?.whatsappUrl;
    if (!url) return;
    try {
      const parsed = new URL(url);
      const text = parsed.searchParams.get("text") || "";
      await navigator.clipboard.writeText(text);
      els.copyOrderBtn.textContent = "Copied Order Message ✓";
      setTimeout(() => {
        els.copyOrderBtn.textContent = "Copy Order Message";
      }, 2000);
    } catch {
      els.copyOrderBtn.textContent = "Could not copy";
    }
  });

  els.newOrderBtn.addEventListener("click", () => {
    els.checkoutForm.reset();
    state.quantity = 1;
    renderSizes();
    renderPaymentMethods();
    setStep(1);
  });

  loadStore();
})();
