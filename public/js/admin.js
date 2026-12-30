(() => {
  const state = {
    store: null,
    product: null,
    orders: [],
    adminId: "",
    adminPath: "/admin",
  };

  const els = {
    toast: document.getElementById("toast"),
    loginScreen: document.getElementById("loginScreen"),
    dashboardShell: document.getElementById("dashboardShell"),
    loginForm: document.getElementById("loginForm"),
    loginAdminId: document.getElementById("loginAdminId"),
    loginPassword: document.getElementById("loginPassword"),
    loginError: document.getElementById("loginError"),
    loginBtn: document.getElementById("loginBtn"),

    activeAdminIdPill: document.getElementById("activeAdminIdPill"),
    logoutBtn: document.getElementById("logoutBtn"),

    kpiTotalStock: document.getElementById("kpiTotalStock"),
    kpiPrice: document.getElementById("kpiPrice"),
    kpiOrders: document.getElementById("kpiOrders"),
    kpiWhatsapp: document.getElementById("kpiWhatsapp"),
    ordersCountBadge: document.getElementById("ordersCountBadge"),

    tabBtns: document.querySelectorAll(".tab-btn"),
    tabPanels: document.querySelectorAll(".tab-panel"),

    photoUploadInput: document.getElementById("photoUploadInput"),
    photoUrlInput: document.getElementById("photoUrlInput"),
    addPhotoUrlBtn: document.getElementById("addPhotoUrlBtn"),
    adminPhotoGrid: document.getElementById("adminPhotoGrid"),

    productForm: document.getElementById("productForm"),
    prodIsActive: document.getElementById("prodIsActive"),
    prodName: document.getElementById("prodName"),
    prodSubtitle: document.getElementById("prodSubtitle"),
    prodBadge: document.getElementById("prodBadge"),
    prodSku: document.getElementById("prodSku"),
    prodPrice: document.getElementById("prodPrice"),
    prodMrp: document.getElementById("prodMrp"),
    prodDescription: document.getElementById("prodDescription"),
    prodHighlights: document.getElementById("prodHighlights"),
    prodSizeGuide: document.getElementById("prodSizeGuide"),

    stockTableBody: document.getElementById("stockTableBody"),
    addSizeRowBtn: document.getElementById("addSizeRowBtn"),
    saveStockBtn: document.getElementById("saveStockBtn"),

    settingsForm: document.getElementById("settingsForm"),
    setBrandName: document.getElementById("setBrandName"),
    setTagline: document.getElementById("setTagline"),
    setWhatsappNumber: document.getElementById("setWhatsappNumber"),
    setCurrency: document.getElementById("setCurrency"),
    setWhatsappGreeting: document.getElementById("setWhatsappGreeting"),
    setSupportNote: document.getElementById("setSupportNote"),
    setDeliveryCharge: document.getElementById("setDeliveryCharge"),
    setCodCharge: document.getElementById("setCodCharge"),
    setCodEnabled: document.getElementById("setCodEnabled"),
    setUpiEnabled: document.getElementById("setUpiEnabled"),
    setAutoReduceStock: document.getElementById("setAutoReduceStock"),
    setUpiId: document.getElementById("setUpiId"),
    setUpiNote: document.getElementById("setUpiNote"),

    ordersContainer: document.getElementById("ordersContainer"),
    refreshOrdersBtn: document.getElementById("refreshOrdersBtn"),

    adminPathDisplay: document.getElementById("adminPathDisplay"),
    currentAdminIdDisplay: document.getElementById("currentAdminIdDisplay"),
    credentialsForm: document.getElementById("credentialsForm"),
    credNewAdminId: document.getElementById("credNewAdminId"),
    credCurrentPassword: document.getElementById("credCurrentPassword"),
    credNewPassword: document.getElementById("credNewPassword"),
  };

  let toastTimer = null;
  function showToast(message, isError = false) {
    els.toast.textContent = message;
    els.toast.classList.toggle("is-error", isError);
    els.toast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add("is-hidden");
    }, 3200);
  }

  function formatMoney(amount) {
    const cur = state.store?.currencySymbol || "₹";
    return `${cur}${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function renderKpis() {
    const totalStock = (state.product?.sizes || []).reduce(
      (sum, s) => sum + (Number(s.stock) || 0),
      0
    );
    els.kpiTotalStock.textContent = String(totalStock);
    els.kpiPrice.textContent = formatMoney(state.product?.price || 0);
    els.kpiOrders.textContent = String(state.orders.length);
    els.ordersCountBadge.textContent = String(state.orders.length);
    els.kpiWhatsapp.textContent = state.store?.whatsappNumber
      ? `+${state.store.whatsappNumber}`
      : "Not Set";
    els.activeAdminIdPill.textContent = `ID: ${state.adminId}`;
    els.currentAdminIdDisplay.textContent = state.adminId;
    els.adminPathDisplay.textContent = state.adminPath;
    els.credNewAdminId.value = state.adminId;
  }

  function renderPhotos() {
    const images = state.product.images || [];
    els.adminPhotoGrid.innerHTML = "";

    if (images.length === 0) {
      els.adminPhotoGrid.innerHTML =
        '<p class="empty-note">No photos added yet. Upload a dress photo above.</p>';
      return;
    }

    images.forEach((url, index) => {
      const tile = document.createElement("div");
      tile.className = "photo-tile";

      const thumb = document.createElement("div");
      thumb.className = "photo-thumb";

      if (index === 0) {
        const badge = document.createElement("span");
        badge.className = "cover-badge";
        badge.textContent = "Cover Photo";
        thumb.appendChild(badge);
      }

      const img = document.createElement("img");
      img.src = url;
      img.alt = `Product photo ${index + 1}`;
      thumb.appendChild(img);
      tile.appendChild(thumb);

      const actions = document.createElement("div");
      actions.className = "photo-actions";

      if (index > 0) {
        const coverBtn = document.createElement("button");
        coverBtn.type = "button";
        coverBtn.className = "btn btn-outline";
        coverBtn.textContent = "Set Cover";
        coverBtn.addEventListener("click", async () => {
          const next = [url, ...images.filter((_, i) => i !== index)];
          await savePartialStore({ product: { ...state.product, images: next } });
          showToast("Cover photo updated!");
        });
        actions.appendChild(coverBtn);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async () => {
        if (!confirm("Remove this photo from the storefront?")) return;
        try {
          const res = await fetch("/api/admin/images", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Delete failed");
          state.product.images = data.images;
          renderPhotos();
          showToast("Photo removed.");
        } catch (err) {
          showToast(err.message, true);
        }
      });
      actions.appendChild(delBtn);

      tile.appendChild(actions);
      els.adminPhotoGrid.appendChild(tile);
    });
  }

  function renderProductForm() {
    const p = state.product;
    els.prodIsActive.checked = Boolean(p.isActive);
    els.prodName.value = p.name || "";
    els.prodSubtitle.value = p.subtitle || "";
    els.prodBadge.value = p.badge || "";
    els.prodSku.value = p.sku || "";
    els.prodPrice.value = p.price || 0;
    els.prodMrp.value = p.mrp || 0;
    els.prodDescription.value = p.description || "";
    els.prodHighlights.value = (p.highlights || []).join("\n");
    els.prodSizeGuide.value = p.sizeGuideNote || "";
  }

  function getStockStatusBadge(qty) {
    const n = Number(qty) || 0;
    if (n <= 0) return { text: "Out of Stock", cls: "status-out" };
    if (n <= 4) return { text: "Low Stock", cls: "status-low" };
    return { text: "In Stock", cls: "status-in" };
  }

  function createStockRow(sizeObj) {
    const tr = document.createElement("tr");

    // Size label
    const tdLabel = document.createElement("td");
    const labelInput = document.createElement("input");
    labelInput.type = "text";
    labelInput.value = sizeObj.label || "";
    labelInput.placeholder = "e.g. M";
    labelInput.dataset.field = "label";
    tdLabel.appendChild(labelInput);
    tr.appendChild(tdLabel);

    // Chest / fit note
    const tdChest = document.createElement("td");
    const chestInput = document.createElement("input");
    chestInput.type = "text";
    chestInput.value = sizeObj.chest || "";
    chestInput.placeholder = 'e.g. 38"';
    chestInput.dataset.field = "chest";
    tdChest.appendChild(chestInput);
    tr.appendChild(tdChest);

    // Stock quantity
    const tdQty = document.createElement("td");
    const qtyWrap = document.createElement("div");
    qtyWrap.className = "stock-qty-group";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "qty-step-btn";
    minusBtn.textContent = "−";

    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.min = "0";
    qtyInput.step = "1";
    qtyInput.value = String(Math.max(0, Number(sizeObj.stock) || 0));
    qtyInput.dataset.field = "stock";

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "qty-step-btn";
    plusBtn.textContent = "+";

    qtyWrap.append(minusBtn, qtyInput, plusBtn);
    tdQty.appendChild(qtyWrap);
    tr.appendChild(tdQty);

    // Status pill
    const tdStatus = document.createElement("td");
    const pill = document.createElement("span");
    const updatePill = () => {
      const st = getStockStatusBadge(qtyInput.value);
      pill.className = `status-pill ${st.cls}`;
      pill.textContent = st.text;
    };
    updatePill();
    tdStatus.appendChild(pill);
    tr.appendChild(tdStatus);

    minusBtn.addEventListener("click", () => {
      qtyInput.value = String(Math.max(0, (Number(qtyInput.value) || 0) - 1));
      updatePill();
    });
    plusBtn.addEventListener("click", () => {
      qtyInput.value = String((Number(qtyInput.value) || 0) + 1);
      updatePill();
    });
    qtyInput.addEventListener("input", updatePill);

    // Delete button
    const tdDel = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-sm";
    delBtn.textContent = "Remove";
    delBtn.addEventListener("click", () => tr.remove());
    tdDel.appendChild(delBtn);
    tr.appendChild(tdDel);

    return tr;
  }

  function renderStockTable() {
    els.stockTableBody.innerHTML = "";
    (state.product.sizes || []).forEach((s) => {
      els.stockTableBody.appendChild(createStockRow(s));
    });
  }

  function renderSettingsForm() {
    const s = state.store;
    els.setBrandName.value = s.brandName || "";
    els.setTagline.value = s.tagline || "";
    els.setWhatsappNumber.value = s.whatsappNumber || "";
    els.setCurrency.value = s.currencySymbol || "₹";
    els.setWhatsappGreeting.value = s.whatsappGreeting || "";
    els.setSupportNote.value = s.supportNote || "";
    els.setDeliveryCharge.value = s.deliveryCharge || 0;
    els.setCodCharge.value = s.codCharge || 0;
    els.setCodEnabled.checked = Boolean(s.codEnabled);
    els.setUpiEnabled.checked = Boolean(s.upiEnabled);
    els.setAutoReduceStock.checked = s.autoReduceStock !== false;
    els.setUpiId.value = s.upiId || "";
    els.setUpiNote.value = s.upiNote || "";
  }

  function renderOrders() {
    els.ordersContainer.innerHTML = "";
    if (!state.orders.length) {
      els.ordersContainer.innerHTML =
        '<p class="empty-note">No orders yet. Once customers submit orders from your landing page, they will appear here.</p>';
      return;
    }

    state.orders.forEach((order) => {
      const card = document.createElement("div");
      card.className = "order-card";

      const head = document.createElement("div");
      head.className = "order-head";

      const left = document.createElement("div");
      const idEl = document.createElement("strong");
      idEl.textContent = `${order.id} `;
      const dateEl = document.createElement("span");
      dateEl.style.color = "#8ea18b";
      dateEl.style.fontSize = "0.8rem";
      dateEl.textContent = `• ${new Date(order.createdAt).toLocaleString()}`;
      left.append(idEl, dateEl);

      const amountEl = document.createElement("strong");
      amountEl.style.color = "#c7cbb8";
      amountEl.textContent = `${formatMoney(order.total)} (${order.paymentMethod})`;

      head.append(left, amountEl);
      card.appendChild(head);

      const meta = document.createElement("div");
      meta.className = "order-meta";
      const infoItems = [
        ["Customer", `${order.customer.name} (${order.customer.phone})`],
        ["Item", `${order.productName} • Size ${order.size} × ${order.quantity}`],
        [
          "Address",
          `${order.customer.address}${order.customer.landmark ? ", " + order.customer.landmark : ""}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pincode}`,
        ],
      ];
      if (order.customer.notes) {
        infoItems.push(["Customer Note", order.customer.notes]);
      }

      infoItems.forEach(([k, v]) => {
        const div = document.createElement("div");
        const b = document.createElement("strong");
        b.textContent = `${k}: `;
        div.append(b, document.createTextNode(v));
        meta.appendChild(div);
      });
      card.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "order-actions";

      const statusWrap = document.createElement("div");
      statusWrap.style.display = "flex";
      statusWrap.style.alignItems = "center";
      statusWrap.style.gap = "8px";

      const statusLabel = document.createElement("span");
      statusLabel.style.fontSize = "0.82rem";
      statusLabel.style.fontWeight = "600";
      statusLabel.textContent = "Status:";

      const select = document.createElement("select");
      ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"].forEach(
        (st) => {
          const opt = document.createElement("option");
          opt.value = st;
          opt.textContent = st;
          if (order.status === st) opt.selected = true;
          select.appendChild(opt);
        }
      );

      select.addEventListener("change", async () => {
        try {
          const res = await fetch(
            `/api/admin/orders/${encodeURIComponent(order.id)}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: select.value }),
            }
          );
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Update failed");
          order.status = data.order.status;
          if (data.sizes) {
            state.product.sizes = data.sizes;
            renderStockTable();
            renderKpis();
          }
          showToast(`Order ${order.id} marked as ${order.status}.`);
        } catch (err) {
          showToast(err.message, true);
        }
      });

      statusWrap.append(statusLabel, select);

      const rightBtns = document.createElement("div");
      rightBtns.style.display = "flex";
      rightBtns.style.gap = "8px";

      const custDigits = String(order.customer.phone || "").replace(/[^\d]/g, "");
      if (custDigits) {
        const waPhone = custDigits.length === 10 ? `91${custDigits}` : custDigits;
        const waReply = document.createElement("a");
        waReply.className = "btn btn-outline btn-sm";
        waReply.target = "_blank";
        waReply.rel = "noopener noreferrer";
        waReply.href = `https://wa.me/${waPhone}?text=${encodeURIComponent(
          `Hello ${order.customer.name}, regarding your order ${order.id} (${order.productName}, Size ${order.size}) — Total ${formatMoney(order.total)}:`
        )}`;
        waReply.textContent = "WhatsApp Customer";
        rightBtns.appendChild(waReply);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async () => {
        if (!confirm(`Delete order ${order.id} from the log?`)) return;
        try {
          const res = await fetch(
            `/api/admin/orders/${encodeURIComponent(order.id)}`,
            { method: "DELETE" }
          );
          if (!res.ok) throw new Error("Delete failed");
          state.orders = state.orders.filter((o) => o.id !== order.id);
          renderOrders();
          renderKpis();
          showToast("Order removed from log.");
        } catch (err) {
          showToast(err.message, true);
        }
      });
      rightBtns.appendChild(delBtn);

      actions.append(statusWrap, rightBtns);
      card.appendChild(actions);
      els.ordersContainer.appendChild(card);
    });
  }

  async function savePartialStore(payload) {
    const res = await fetch("/api/admin/store", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Save failed");
    state.store = data.store;
    state.product = data.product;
    renderAll();
    return data;
  }

  function renderAll() {
    renderKpis();
    renderPhotos();
    renderProductForm();
    renderStockTable();
    renderSettingsForm();
    renderOrders();
  }

  async function loadDashboard() {
    const res = await fetch("/api/admin/data", { cache: "no-store" });
    if (res.status === 401) {
      els.dashboardShell.classList.add("is-hidden");
      els.loginScreen.classList.remove("is-hidden");
      return;
    }
    const data = await res.json();
    state.store = data.store;
    state.product = data.product;
    state.orders = data.orders || [];
    state.adminId = data.adminId || "";
    state.adminPath = data.adminPath || "/admin";

    els.loginScreen.classList.add("is-hidden");
    els.dashboardShell.classList.remove("is-hidden");
    renderAll();
  }

  async function init() {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = await res.json();
      if (data.authenticated) {
        await loadDashboard();
      } else {
        els.dashboardShell.classList.add("is-hidden");
        els.loginScreen.classList.remove("is-hidden");
      }
    } catch {
      els.loginScreen.classList.remove("is-hidden");
    }
  }

  // Tabs switching
  els.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      els.tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      els.tabPanels.forEach((panel) =>
        panel.classList.toggle("is-hidden", panel.id !== targetId)
      );
    });
  });

  // Login submit
  els.loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    els.loginError.classList.add("is-hidden");
    els.loginBtn.disabled = true;
    els.loginBtn.textContent = "Signing In...";

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          adminId: els.loginAdminId.value.trim(),
          password: els.loginPassword.value,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials.");

      els.loginPassword.value = "";
      await loadDashboard();
      showToast("Signed in successfully.");
    } catch (err) {
      els.loginError.textContent = err.message;
      els.loginError.classList.remove("is-hidden");
    } finally {
      els.loginBtn.disabled = false;
      els.loginBtn.textContent = "Sign In to Dashboard";
    }
  });

  // Logout
  els.logoutBtn.addEventListener("click", async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    els.dashboardShell.classList.add("is-hidden");
    els.loginScreen.classList.remove("is-hidden");
    showToast("Signed out.");
  });

  // Upload photo files
  els.photoUploadInput.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      try {
        const dataBase64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read file."));
          reader.readAsDataURL(file);
        });

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            dataBase64,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");
        state.product.images = data.images;
        renderPhotos();
        showToast(`Uploaded ${file.name}`);
      } catch (err) {
        showToast(err.message, true);
      }
    }
    els.photoUploadInput.value = "";
  });

  // Add photo by URL
  els.addPhotoUrlBtn.addEventListener("click", async () => {
    const url = els.photoUrlInput.value.trim();
    if (!url || (!url.startsWith("http://") && !url.startsWith("https://") && !url.startsWith("/"))) {
      showToast("Please enter a valid image URL.", true);
      return;
    }
    try {
      const next = [...(state.product.images || []), url];
      await savePartialStore({ product: { ...state.product, images: next } });
      els.photoUrlInput.value = "";
      showToast("Photo URL added.");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Save product info
  els.productForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const highlights = els.prodHighlights.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      await savePartialStore({
        product: {
          ...state.product,
          isActive: els.prodIsActive.checked,
          name: els.prodName.value.trim(),
          subtitle: els.prodSubtitle.value.trim(),
          badge: els.prodBadge.value.trim(),
          sku: els.prodSku.value.trim(),
          price: Number(els.prodPrice.value) || 1,
          mrp: Number(els.prodMrp.value) || 0,
          description: els.prodDescription.value.trim(),
          highlights,
          sizeGuideNote: els.prodSizeGuide.value.trim(),
        },
      });
      showToast("Product details saved!");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Add size row
  els.addSizeRowBtn.addEventListener("click", () => {
    els.stockTableBody.appendChild(
      createStockRow({ label: "", chest: "", stock: 5 })
    );
  });

  // Save stock table
  els.saveStockBtn.addEventListener("click", async () => {
    const rows = Array.from(els.stockTableBody.querySelectorAll("tr"));
    const sizes = rows
      .map((tr) => ({
        label: tr.querySelector('[data-field="label"]').value.trim(),
        chest: tr.querySelector('[data-field="chest"]').value.trim(),
        stock: Math.max(
          0,
          Math.floor(Number(tr.querySelector('[data-field="stock"]').value) || 0)
        ),
      }))
      .filter((s) => s.label);

    if (!sizes.length) {
      showToast("Please keep at least one size.", true);
      return;
    }

    try {
      await savePartialStore({ product: { ...state.product, sizes } });
      showToast("Sizes & stock updated!");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Save settings
  els.settingsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await savePartialStore({
        store: {
          ...state.store,
          brandName: els.setBrandName.value.trim(),
          tagline: els.setTagline.value.trim(),
          whatsappNumber: els.setWhatsappNumber.value.replace(/[^\d]/g, ""),
          currencySymbol: els.setCurrency.value.trim() || "₹",
          whatsappGreeting: els.setWhatsappGreeting.value.trim(),
          supportNote: els.setSupportNote.value.trim(),
          deliveryCharge: Math.max(0, Number(els.setDeliveryCharge.value) || 0),
          codCharge: Math.max(0, Number(els.setCodCharge.value) || 0),
          codEnabled: els.setCodEnabled.checked,
          upiEnabled: els.setUpiEnabled.checked,
          autoReduceStock: els.setAutoReduceStock.checked,
          upiId: els.setUpiId.value.trim(),
          upiNote: els.setUpiNote.value.trim(),
        },
      });
      showToast("Store & WhatsApp settings saved!");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  // Refresh orders
  els.refreshOrdersBtn.addEventListener("click", async () => {
    await loadDashboard();
    showToast("Orders refreshed.");
  });

  // Update Admin ID & Password
  els.credentialsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newAdminId: els.credNewAdminId.value.trim(),
          currentPassword: els.credCurrentPassword.value,
          newPassword: els.credNewPassword.value.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");

      state.adminId = data.adminId;
      els.credCurrentPassword.value = "";
      els.credNewPassword.value = "";
      renderKpis();
      showToast("Admin ID & Password updated!");
    } catch (err) {
      showToast(err.message, true);
    }
  });

  init();
})();
