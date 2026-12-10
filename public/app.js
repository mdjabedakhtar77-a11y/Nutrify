(() => {
  const TOKEN_KEY = "nutrify_token";
  const USER_KEY = "nutrify_user";

  const authView = document.getElementById("auth-view");
  const appShell = document.getElementById("app-shell");

  const tabSignin = document.getElementById("tab-signin");
  const tabSignup = document.getElementById("tab-signup");
  const authHeading = document.getElementById("auth-heading");
  const authSubtitle = document.getElementById("auth-subtitle");
  const signinForm = document.getElementById("signin-form");
  const signupForm = document.getElementById("signup-form");
  const signinFeedback = document.getElementById("signin-feedback");
  const signupFeedback = document.getElementById("signup-feedback");

  // Topbar & navigation
  const userBadge = document.getElementById("user-badge");
  const navAdminBtn = document.getElementById("nav-admin-btn");
  const navLogDot = document.getElementById("nav-log-dot");
  const refreshBtn = document.getElementById("refresh-btn");
  const signoutBtn = document.getElementById("signout-btn");
  const gridToggleBtn = document.getElementById("grid-toggle-btn");

  const trackerSection = document.getElementById("tracker-section");
  const logsSection = document.getElementById("logs-section");
  const macrosSection = document.getElementById("macros-section");

  // Recent strip & controls
  const recentStripEl = document.getElementById("recent-strip");
  const recentPrevBtn = document.getElementById("recent-prev");
  const recentNextBtn = document.getElementById("recent-next");
  const categoryCardsEl = document.getElementById("category-cards");
  const foodsGridEl = document.getElementById("foods-grid");
  const foodSearchInput = document.getElementById("food-search");
  const sortCalBtn = document.getElementById("sort-cal-btn");
  const statusBarEl = document.getElementById("status-bar");

  // Logs & Meal Summary subviews
  const trackDateInput = document.getElementById("track-date-input");
  const filterDateBtn = document.getElementById("filter-date-btn");
  const clearDateBtn = document.getElementById("clear-date-btn");
  const logsListEl = document.getElementById("logs-list");
  const summaryDateInput = document.getElementById("summary-date-input");
  const calcSummaryBtn = document.getElementById("calc-summary-btn");
  const personSummaryBanner = document.getElementById("person-summary-banner");
  const mealBreakdownGrid = document.getElementById("meal-breakdown-grid");
  const macrosCardsEl = document.getElementById("macros-cards");
  const openSummaryBtn = document.getElementById("open-summary-btn");

  // Right Plate Sidebar
  const plateClockEl = document.getElementById("plate-clock");
  const calorieGoalSelect = document.getElementById("calorie-goal-select");
  const plateDateInput = document.getElementById("plate-date-input");
  const plateCountEl = document.getElementById("plate-count");
  const plateItemsEl = document.getElementById("plate-items");
  const sumProteinEl = document.getElementById("sum-protein");
  const sumCarbsEl = document.getElementById("sum-carbs");
  const sumFatsFiberEl = document.getElementById("sum-fats-fiber");
  const sumCaloriesEl = document.getElementById("sum-calories");
  const plateFeedbackEl = document.getElementById("plate-feedback");
  const saveTrackBtn = document.getElementById("save-track-btn");

  const quickHistoryBtn = document.getElementById("quick-history-btn");
  const quickMacrosBtn = document.getElementById("quick-macros-btn");
  const quickClearBtn = document.getElementById("quick-clear-btn");
  const quickRefreshBtn = document.getElementById("quick-refresh-btn");
  const quickTodayBtn = document.getElementById("quick-today-btn");
  const quickSignoutBtn = document.getElementById("quick-signout-btn");

  // Dialogs
  const foodDialog = document.getElementById("food-dialog");
  const foodDialogImg = document.getElementById("food-dialog-img");
  const foodDialogCat = document.getElementById("food-dialog-cat");
  const foodDialogTitle = document.getElementById("food-dialog-title");
  const foodDialogDiet = document.getElementById("food-dialog-diet");
  const foodDialogServing = document.getElementById("food-dialog-serving");
  const foodDialogNutrients = document.getElementById("food-dialog-nutrients");
  const dialogAddPlateBtn = document.getElementById("dialog-add-plate-btn");
  const closeFoodDialogBtn = document.getElementById("close-food-dialog");
  const dialogCloseBtn = document.getElementById("dialog-close-btn");

  const addFoodDialog = document.getElementById("addfood-dialog");
  const addFoodForm = document.getElementById("addfood-form");
  const closeAddFoodBtn = document.getElementById("close-addfood-btn");
  const addFoodFeedback = document.getElementById("addfood-feedback");

  const FALLBACK_FOOD_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250">
        <rect width="400" height="250" fill="#fff7e0"/>
        <circle cx="200" cy="115" r="46" fill="#ff9800" opacity="0.22"/>
        <path d="M200 76c14 0 26 11 26 28 0 21-14 39-30 39-14 0-23-12-23-29 0-21 12-38 27-38z" fill="#ff9800"/>
        <text x="200" y="205" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="16" font-weight="700" fill="#b45309">Nutrify Food</text>
      </svg>`
    );

  const CATEGORY_ICONS = {
    All: "🍽️",
    Fruits: "🍌",
    Vegetables: "🥦",
    Grains: "🌾",
    "Indian Dishes": "🍛",
    Protein: "🥚",
    Dairy: "🥛",
    Nuts: "🥜"
  };

  let allFoods = [];
  let myTracks = [];
  let plate = new Map(); // foodId -> { food, servings }
  let activeNav = "tracker";
  let activeLogFilter = "all";
  let activeDiet = "All";
  let activeCategory = "All";
  let searchQuery = "";
  let sortAsc = false;
  let activeMealType = "Breakfast";
  let selectedDialogFood = null;

  // --- Helpers ---
  const toggleSection = (el, visible) => {
    el.hidden = !visible;
    el.inert = !visible;
  };

  const setFeedback = (el, msg, type = "info") => {
    el.textContent = msg;
    el.className = msg ? `form-feedback is-${type}` : "form-feedback";
  };

  const setPlateFeedback = (msg, type = "") => {
    plateFeedbackEl.textContent = msg;
    plateFeedbackEl.className = type ? `plate-feedback is-${type}` : "plate-feedback";
  };

  const optimizeImageUrl = (url, width = 500) => {
    if (!url || typeof url !== "string") return FALLBACK_FOOD_SVG;
    if (url.includes("images.unsplash.com") && !url.includes("?")) {
      return `${url}?auto=format&fit=crop&w=${width}&q=80`;
    }
    return url;
  };

  const attachSafeImage = (img, src, alt) => {
    img.alt = alt;
    img.src = optimizeImageUrl(src);
    img.addEventListener(
      "error",
      () => {
        if (img.src !== FALLBACK_FOOD_SVG) {
          img.src = FALLBACK_FOOD_SVG;
        }
      },
      { once: true }
    );
  };

  const parseResponse = async (res) => {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return res.json();
    const text = await res.text();
    return { message: text };
  };

  const toInputDate = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const toBackendDate = (isoDate) => {
    const d = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  };

  const updateClock = () => {
    const now = new Date();
    plateClockEl.textContent = now.toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // --- Accessible Validation Fallback ---
  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();

  document.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (supportsUserInvalid || !el.matches?.("#auth-view input")) return;
      const st = dirtyState.get(el) || { blurred: false };
      st.blurred = true;
      dirtyState.set(el, st);
      const invalid = !el.validity.valid;
      el.classList.toggle("user-invalid-fallback", invalid);
      el.setAttribute("aria-invalid", String(invalid));
    },
    true
  );

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (supportsUserInvalid || !el.matches?.("#auth-view input")) return;
    if (dirtyState.get(el)?.blurred) {
      const invalid = !el.validity.valid;
      el.classList.toggle("user-invalid-fallback", invalid);
      el.setAttribute("aria-invalid", String(invalid));
    }
  });

  // Password toggles
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.getAttribute("aria-controls"));
      if (!input) return;
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      btn.setAttribute("aria-pressed", String(reveal));
      btn.textContent = reveal ? "Hide" : "Show";
    });
  });

  // --- Auth Switching ---
  const switchAuthTab = (mode) => {
    const isSignin = mode === "signin";
    tabSignin.classList.toggle("is-active", isSignin);
    tabSignup.classList.toggle("is-active", !isSignin);
    tabSignin.setAttribute("aria-selected", String(isSignin));
    tabSignup.setAttribute("aria-selected", String(!isSignin));

    toggleSection(signinForm, isSignin);
    toggleSection(signupForm, !isSignin);

    authHeading.textContent = isSignin ? "Welcome back to Nutrify" : "Create your Nutrify account";
    authSubtitle.textContent = isSignin
      ? "Sign in to browse nutrition profiles and track your daily meals."
      : "Set up your profile to track daily calories, protein, and macros.";
  };

  tabSignin.addEventListener("click", () => switchAuthTab("signin"));
  tabSignup.addEventListener("click", () => switchAuthTab("signup"));

  // --- App View Switching ---
  const switchNav = (nav) => {
    activeNav = nav;
    if (nav === "addfood") {
      addFoodFeedback.textContent = "";
      if (typeof addFoodDialog.showModal === "function") addFoodDialog.showModal();
      return;
    }

    document.querySelectorAll(".nav-pill[data-nav]").forEach((btn) => {
      if (btn.dataset.nav !== "addfood") {
        btn.classList.toggle("is-active", btn.dataset.nav === nav);
      }
    });

    toggleSection(trackerSection, nav === "tracker");
    toggleSection(logsSection, nav === "logs");
    toggleSection(macrosSection, nav === "macros");

    if (nav === "logs") renderLogsView(myTracks);
    if (nav === "macros") renderMacrosView();
  };

  document.querySelectorAll(".nav-pill[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => switchNav(btn.dataset.nav));
  });

  gridToggleBtn.addEventListener("click", () => {
    activeCategory = "All";
    activeDiet = "All";
    searchQuery = "";
    foodSearchInput.value = "";
    switchNav("tracker");
    renderCategoryCards();
    renderFoodsGrid();
  });

  // --- Render Recent Tracked Meals ---
  const renderRecentStrip = () => {
    recentStripEl.replaceChildren();
    const foodMap = new Map(allFoods.map((f) => [f._id, f]));
    const todayStr = toBackendDate(toInputDate());
    const goal = Number(calorieGoalSelect.value) || 2000;

    let items = [...myTracks].reverse();
    if (activeLogFilter === "today") {
      items = items.filter((t) => t.date === todayStr);
    } else if (activeLogFilter === "highcal") {
      items = items.filter((t) => {
        const food = foodMap.get(t.foodId);
        if (!food) return false;
        const kcal = (food.calories * (t.quantity || 100)) / (food.servingSize || 100);
        return kcal >= 180;
      });
    }

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "recent-empty";
      empty.textContent =
        "No tracked meals yet for this filter. Use + on any food card below and click Log to My Track.";
      recentStripEl.append(empty);
      return;
    }

    items.slice(0, 10).forEach((entry) => {
      const food = foodMap.get(entry.foodId);
      const qty = entry.quantity || 100;
      const kcal = food
        ? Math.round((food.calories * qty) / (food.servingSize || 100))
        : 0;
      const pct = Math.min(100, Math.round((kcal / (goal / 4)) * 100));

      const card = document.createElement("article");
      card.className = "recent-card";

      const top = document.createElement("div");
      top.className = "recent-card-top";

      const info = document.createElement("div");
      info.style.minWidth = "0";
      const dateEl = document.createElement("div");
      dateEl.className = "recent-date";
      dateEl.textContent = entry.date || todayStr;
      const nameEl = document.createElement("div");
      nameEl.className = "recent-name";
      nameEl.textContent = food ? food.name : "Logged Food";
      info.append(dateEl, nameEl);

      const badge = document.createElement("span");
      badge.className = `recent-badge${kcal >= 250 ? " is-high" : kcal >= 150 ? " is-med" : ""}`;
      badge.textContent = `${kcal} kcal`;

      top.append(info, badge);

      const meta = document.createElement("div");
      meta.className = "recent-meta";
      const qtySpan = document.createElement("span");
      qtySpan.textContent = `${qty}${food?.servingUnit || "g"}`;
      const protSpan = document.createElement("span");
      protSpan.textContent = food
        ? `${((food.protein * qty) / (food.servingSize || 100)).toFixed(1)}g protein`
        : "";
      meta.append(qtySpan, protSpan);

      const bar = document.createElement("div");
      bar.className = "recent-bar";
      const fill = document.createElement("div");
      fill.className = "recent-bar-fill";
      fill.style.width = `${pct}%`;
      bar.append(fill);

      card.append(top, meta, bar);
      recentStripEl.append(card);
    });
  };

  // --- Render Category Cards ---
  const renderCategoryCards = () => {
    categoryCardsEl.replaceChildren();
    const counts = new Map();
    allFoods.forEach((f) => {
      counts.set(f.category, (counts.get(f.category) || 0) + 1);
    });

    const entries = [["All", allFoods.length], ...counts.entries()];
    entries.forEach(([cat, count]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-card${activeCategory === cat ? " is-active" : ""}`;
      btn.setAttribute("aria-pressed", String(activeCategory === cat));

      const icon = document.createElement("span");
      icon.className = "cat-emoji";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = CATEGORY_ICONS[cat] || "🥗";

      const txt = document.createElement("span");
      const name = document.createElement("span");
      name.className = "cat-name";
      name.textContent = cat === "All" ? "All Foods" : cat;
      const sub = document.createElement("span");
      sub.className = "cat-count";
      sub.textContent = `${count} Foods`;
      txt.append(name, sub);

      btn.append(icon, txt);
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderCategoryCards();
        renderFoodsGrid();
      });
      categoryCardsEl.append(btn);
    });
  };

  // --- Plate Mutation ---
  const adjustPlate = (food, delta) => {
    const existing = plate.get(food._id);
    const nextQty = (existing?.servings || 0) + delta;
    if (nextQty <= 0) {
      plate.delete(food._id);
    } else {
      plate.set(food._id, { food, servings: nextQty });
    }
    setPlateFeedback("");
    renderFoodsGrid();
    renderPlateSidebar();
    if (activeNav === "macros") renderMacrosView();
  };

  // --- Render Food Grid ---
  const renderFoodsGrid = () => {
    const q = searchQuery.trim().toLowerCase();
    let list = allFoods.filter((f) => {
      const matchDiet = activeDiet === "All" || f.foodType === activeDiet;
      const matchCat = activeCategory === "All" || f.category === activeCategory;
      const matchQuery =
        !q || f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
      return matchDiet && matchCat && matchQuery;
    });

    if (sortAsc) {
      list = [...list].sort((a, b) => a.calories - b.calories);
    }

    foodsGridEl.replaceChildren();
    statusBarEl.textContent = `Showing ${list.length} of ${allFoods.length} food items${
      sortAsc ? " (sorted by lowest calories)" : ""
    }`;

    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "recent-empty";
      empty.textContent = "No matching foods found. Try clearing your search or filters.";
      foodsGridEl.append(empty);
      return;
    }

    list.forEach((food, idx) => {
      const card = document.createElement("article");
      card.className = "food-card";

      const media = document.createElement("div");
      media.className = "food-media";
      media.addEventListener("click", () => openFoodDetails(food));

      const img = document.createElement("img");
      img.width = 400;
      img.height = 250;
      if (idx === 0) img.fetchPriority = "high";
      else if (idx >= 5) img.loading = "lazy";
      attachSafeImage(img, food.image, food.name);
      media.append(img);

      if (food.protein >= 12) {
        const tag = document.createElement("span");
        tag.className = "food-tag is-protein";
        tag.textContent = "High Protein";
        media.append(tag);
      } else if (food.calories <= 55) {
        const tag = document.createElement("span");
        tag.className = "food-tag";
        tag.textContent = "Low Cal";
        media.append(tag);
      }

      const meta = document.createElement("div");
      meta.className = "food-meta-line";
      const catSpan = document.createElement("span");
      catSpan.textContent = food.category;

      const dietSpan = document.createElement("span");
      dietSpan.className = "food-diet-inline";
      const dot = document.createElement("span");
      const isVeg = food.foodType === "Vegetarian";
      dot.className = isVeg ? "dot-veg" : "dot-nonveg";
      const dietTxt = document.createElement("span");
      dietTxt.textContent = isVeg ? "Veg" : "Non Veg";
      dietSpan.append(dot, dietTxt);
      meta.append(catSpan, dietSpan);

      const titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "food-title-btn";
      titleBtn.textContent = food.name;
      titleBtn.title = `View ${food.name} nutrition details`;
      titleBtn.addEventListener("click", () => openFoodDetails(food));

      const bottom = document.createElement("div");
      bottom.className = "food-card-bottom";

      const kcalEl = document.createElement("div");
      kcalEl.className = "food-kcal";
      kcalEl.textContent = `${food.calories} kcal `;
      const unitSmall = document.createElement("small");
      unitSmall.textContent = `/ ${food.servingSize}${food.servingUnit}`;
      kcalEl.append(unitSmall);

      const stepper = document.createElement("div");
      stepper.className = "stepper";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "step-btn";
      minusBtn.setAttribute("aria-label", `Remove one serving of ${food.name}`);
      minusBtn.textContent = "−";
      minusBtn.addEventListener("click", () => adjustPlate(food, -1));

      const qtyVal = document.createElement("span");
      qtyVal.className = "step-qty";
      qtyVal.textContent = String(plate.get(food._id)?.servings || 0);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "step-btn";
      plusBtn.setAttribute("aria-label", `Add one serving of ${food.name}`);
      plusBtn.textContent = "+";
      plusBtn.addEventListener("click", () => adjustPlate(food, 1));

      stepper.append(minusBtn, qtyVal, plusBtn);
      bottom.append(kcalEl, stepper);

      card.append(media, meta, titleBtn, bottom);
      foodsGridEl.append(card);
    });
  };

  // --- Render Right-Hand Track Sidebar ---
  const renderPlateSidebar = () => {
    plateItemsEl.replaceChildren();
    plateCountEl.textContent = `Total Items : ${plate.size}`;

    let totalCal = 0;
    let totalProt = 0;
    let totalCarbs = 0;
    let totalFats = 0;
    let totalFiber = 0;

    if (plate.size === 0) {
      const empty = document.createElement("div");
      empty.className = "plate-empty";
      empty.textContent = "Click + on any food card to build your meal and log it to MongoDB.";
      plateItemsEl.append(empty);
    } else {
      plate.forEach(({ food, servings }) => {
        const cal = Math.round(food.calories * servings);
        const prot = food.protein * servings;
        const carbs = food.carbs * servings;
        const fats = food.fats * servings;
        const fiber = food.fiber * servings;

        totalCal += cal;
        totalProt += prot;
        totalCarbs += carbs;
        totalFats += fats;
        totalFiber += fiber;

        const row = document.createElement("div");
        row.className = "plate-item";

        const top = document.createElement("div");
        top.className = "plate-item-top";

        const img = document.createElement("img");
        img.width = 42;
        img.height = 42;
        attachSafeImage(img, food.image, food.name);

        const info = document.createElement("div");
        info.style.minWidth = "0";
        const name = document.createElement("div");
        name.className = "plate-item-title";
        name.textContent = food.name;
        const sub = document.createElement("div");
        sub.className = "plate-item-sub";
        sub.textContent = `${servings * (food.servingSize || 100)}${food.servingUnit || "g"} • ${activeMealType}`;
        info.append(name, sub);

        const ctrls = document.createElement("div");
        ctrls.className = "plate-item-controls";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.className = "step-btn";
        minus.textContent = "−";
        minus.addEventListener("click", () => adjustPlate(food, -1));

        const qty = document.createElement("span");
        qty.className = "step-qty";
        qty.textContent = String(servings);

        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "step-btn";
        plus.textContent = "+";
        plus.addEventListener("click", () => adjustPlate(food, 1));

        const del = document.createElement("button");
        del.type = "button";
        del.className = "remove-btn";
        del.setAttribute("aria-label", `Remove ${food.name}`);
        del.textContent = "×";
        del.addEventListener("click", () => adjustPlate(food, -servings));

        ctrls.append(minus, qty, plus, del);
        top.append(img, info, ctrls);

        const macros = document.createElement("div");
        macros.className = "plate-item-macros";

        const pCell = document.createElement("div");
        pCell.textContent = "Protein";
        const pStrong = document.createElement("strong");
        pStrong.textContent = `${prot.toFixed(1)} g`;
        pCell.append(pStrong);

        const cCell = document.createElement("div");
        cCell.textContent = "Carbs";
        const cStrong = document.createElement("strong");
        cStrong.textContent = `${carbs.toFixed(1)} g`;
        cCell.append(cStrong);

        const kCell = document.createElement("div");
        kCell.textContent = "Calories";
        const kStrong = document.createElement("strong");
        kStrong.textContent = `${cal} kcal`;
        kCell.append(kStrong);

        macros.append(pCell, cCell, kCell);
        row.append(top, macros);
        plateItemsEl.append(row);
      });
    }

    sumProteinEl.textContent = `${totalProt.toFixed(1)} g`;
    sumCarbsEl.textContent = `${totalCarbs.toFixed(1)} g`;
    sumFatsFiberEl.textContent = `${totalFats.toFixed(1)}g / ${totalFiber.toFixed(1)}g`;
    sumCaloriesEl.textContent = `${totalCal} kcal`;
  };

  // --- Render Logs History Subview ---
  const renderLogsView = (records) => {
    logsListEl.replaceChildren();
    const foodMap = new Map(allFoods.map((f) => [f._id, f]));

    if (!records || records.length === 0) {
      const empty = document.createElement("div");
      empty.className = "recent-empty";
      empty.textContent = "No tracked meals found for the selected filter.";
      logsListEl.append(empty);
      return;
    }

    [...records].reverse().forEach((rec) => {
      const food = foodMap.get(rec.foodId);
      const qty = rec.quantity || 100;
      const kcal = food ? Math.round((food.calories * qty) / (food.servingSize || 100)) : 0;

      const row = document.createElement("div");
      row.className = "log-row";

      const img = document.createElement("img");
      img.width = 48;
      img.height = 48;
      attachSafeImage(img, food?.image, food?.name || "Food");

      const info = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = food ? food.name : `Food #${rec.foodId}`;
      const sub = document.createElement("div");
      sub.className = "recent-date";
      sub.textContent = `${rec.mealType || "Breakfast"} • ${rec.date || "Today"} • ${qty}${food?.servingUnit || "g"}`;
      info.append(name, sub);

      const macroTxt = document.createElement("div");
      macroTxt.className = "recent-date";
      macroTxt.textContent = food
        ? `P: ${((food.protein * qty) / (food.servingSize || 100)).toFixed(1)}g • C: ${((food.carbs * qty) / (food.servingSize || 100)).toFixed(1)}g`
        : "";

      const calBadge = document.createElement("span");
      calBadge.className = "recent-badge";
      calBadge.textContent = `${kcal} kcal`;

      row.append(img, info, macroTxt, calBadge);
      logsListEl.append(row);
    });
  };

  // --- Render All Meals Summary & Calculator (Breakfast, Lunch, Snack, Dinner) ---
  const renderMacrosView = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (!token || !user?.id) return;

    const selectedIso = summaryDateInput.value || toInputDate();
    personSummaryBanner.replaceChildren();
    mealBreakdownGrid.replaceChildren();
    macrosCardsEl.replaceChildren();

    const loadingMsg = document.createElement("div");
    loadingMsg.className = "recent-empty";
    loadingMsg.textContent = "Calculating your Breakfast, Lunch, Snack, and Dinner totals...";
    mealBreakdownGrid.append(loadingMsg);

    try {
      const res = await fetch(`/mytracks/summary/${user.id}/${selectedIso}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        loadingMsg.textContent = "Could not load daily meal summary.";
        return;
      }

      const summary = await res.json();
      const { user: profile, date, meals, dailyTotal } = summary;
      const remaining = profile.recommendedCalories - dailyTotal.calories;

      // Person profile & daily goal banner
      const pInfo = document.createElement("div");
      pInfo.className = "person-banner-info";
      const pName = document.createElement("strong");
      pName.textContent = `${profile.name} — ${date}`;
      const pStats = document.createElement("span");
      pStats.textContent = `Age ${profile.age} • ${profile.height} cm • ${profile.weight} kg`;
      pInfo.append(pName, pStats);

      const pCals = document.createElement("div");
      pCals.className = "person-banner-calories";
      [
        ["Daily Target", `${profile.recommendedCalories} kcal`],
        ["All Meals Consumed", `${dailyTotal.calories} kcal`],
        [remaining >= 0 ? "Remaining" : "Over Target", `${Math.abs(remaining)} kcal`]
      ].forEach(([lbl, val]) => {
        const box = document.createElement("div");
        box.className = "banner-stat";
        const sp = document.createElement("span");
        sp.textContent = lbl;
        const st = document.createElement("strong");
        st.textContent = val;
        box.append(sp, st);
        pCals.append(box);
      });
      personSummaryBanner.append(pInfo, pCals);

      // Four Meal Breakdown Cards
      mealBreakdownGrid.replaceChildren();
      ["Breakfast", "Lunch", "Snack", "Dinner"].forEach((mealName) => {
        const mealData = meals[mealName] || { items: [], totals: { calories: 0, protein: 0, carbs: 0, fats: 0 } };
        const card = document.createElement("article");
        card.className = "meal-summary-card";

        const head = document.createElement("div");
        head.className = "meal-summary-head";
        const h3 = document.createElement("h3");
        h3.textContent = mealName;
        const pill = document.createElement("span");
        pill.className = "meal-kcal-pill";
        pill.textContent = `${mealData.totals.calories} kcal`;
        head.append(h3, pill);

        const macroLine = document.createElement("div");
        macroLine.className = "meal-macros-line";
        [
          ["Protein", `${mealData.totals.protein}g`],
          ["Carbs", `${mealData.totals.carbs}g`],
          ["Fats", `${mealData.totals.fats}g`]
        ].forEach(([mLbl, mVal]) => {
          const cell = document.createElement("div");
          cell.textContent = mLbl;
          const strong = document.createElement("strong");
          strong.textContent = mVal;
          cell.append(strong);
          macroLine.append(cell);
        });

        card.append(head, macroLine);

        if (mealData.items.length === 0) {
          const emptyNote = document.createElement("p");
          emptyNote.className = "meal-empty-note";
          emptyNote.textContent = `No foods logged for ${mealName}.`;
          card.append(emptyNote);
        } else {
          const ul = document.createElement("ul");
          ul.className = "meal-items-list";
          mealData.items.forEach((item) => {
            const li = document.createElement("li");
            const left = document.createElement("span");
            left.textContent = `${item.name} (${item.quantity}${item.servingUnit})`;
            const right = document.createElement("strong");
            right.textContent = `${item.calories} kcal`;
            li.append(left, right);
            ul.append(li);
          });
          card.append(ul);
        }

        mealBreakdownGrid.append(card);
      });

      // Combined Full-Day Nutrition Cards
      const combinedCards = [
        ["Total Calories", `${dailyTotal.calories} kcal`],
        ["Total Protein", `${dailyTotal.protein} g`],
        ["Total Carbs", `${dailyTotal.carbs} g`],
        ["Total Fats", `${dailyTotal.fats} g`],
        ["Total Fiber", `${dailyTotal.fiber} g`],
        ["Total Sugar", `${dailyTotal.sugar} g`],
        ["Vitamin C", `${dailyTotal.vitaminC} mg`],
        ["Calcium / Iron", `${dailyTotal.calcium}mg / ${dailyTotal.iron}mg`]
      ];

      combinedCards.forEach(([label, val]) => {
        const card = document.createElement("div");
        card.className = "macro-card";
        const sp = document.createElement("span");
        sp.textContent = label;
        const st = document.createElement("strong");
        st.textContent = val;
        card.append(sp, st);
        macrosCardsEl.append(card);
      });
    } catch {
      mealBreakdownGrid.replaceChildren();
      loadingMsg.textContent = "Error loading meal summary from server.";
      mealBreakdownGrid.append(loadingMsg);
    }
  };

  // --- Open Nutrition Details Dialog ---
  const openFoodDetails = (food) => {
    selectedDialogFood = food;
    attachSafeImage(foodDialogImg, food.image, food.name);
    foodDialogCat.textContent = food.category;
    foodDialogTitle.textContent = food.name;

    const isVeg = food.foodType === "Vegetarian";
    foodDialogDiet.textContent = food.foodType;
    foodDialogDiet.className = `diet-pill-sm${isVeg ? "" : " is-nonveg"}`;
    foodDialogServing.textContent = `Per ${food.servingSize}${food.servingUnit} serving`;

    const metrics = [
      ["Calories", `${food.calories} kcal`],
      ["Protein", `${food.protein} g`],
      ["Carbs", `${food.carbs} g`],
      ["Fats", `${food.fats} g`],
      ["Fiber", `${food.fiber} g`],
      ["Sugar", `${food.sugar} g`],
      ["Sat Fat", `${food.saturatedFat} g`],
      ["Cholesterol", `${food.cholesterol} mg`],
      ["Sodium", `${food.sodium} mg`],
      ["Potassium", `${food.potassium} mg`],
      ["Vitamin C", `${food.vitaminC} mg`],
      ["Calcium", `${food.calcium} mg`],
      ["Iron", `${food.iron} mg`]
    ];

    foodDialogNutrients.replaceChildren();
    metrics.forEach(([label, val]) => {
      const box = document.createElement("div");
      box.className = "nutrient-box";
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = val;
      box.append(dt, dd);
      foodDialogNutrients.append(box);
    });

    if (typeof foodDialog.showModal === "function") foodDialog.showModal();
  };

  closeFoodDialogBtn.addEventListener("click", () => foodDialog.close());
  dialogCloseBtn.addEventListener("click", () => foodDialog.close());
  dialogAddPlateBtn.addEventListener("click", () => {
    if (selectedDialogFood) {
      adjustPlate(selectedDialogFood, 1);
      foodDialog.close();
    }
  });

  // --- Data Loading ---
  const loadAppData = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (!token) {
      handleSignOut();
      return;
    }

    statusBarEl.textContent = "Loading foods from MongoDB...";
    try {
      const foodsRes = await fetch("/foods", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (foodsRes.status === 401) {
        handleSignOut("Session expired. Please sign in again.");
        return;
      }

      const foodsData = await parseResponse(foodsRes);
      if (!foodsRes.ok || !Array.isArray(foodsData)) {
        statusBarEl.textContent = foodsData.message || "Could not load foods.";
        return;
      }

      allFoods = foodsData;
      renderCategoryCards();
      renderFoodsGrid();

      if (user?.id) {
        const trackRes = await fetch(`/mytracks/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (trackRes.ok) {
          const trackData = await trackRes.json();
          myTracks = Array.isArray(trackData) ? trackData : [];
          navLogDot.hidden = myTracks.length === 0;
        }
      }

      renderRecentStrip();
      renderPlateSidebar();
      if (activeNav === "logs") renderLogsView(myTracks);
      if (activeNav === "macros") renderMacrosView();
    } catch {
      statusBarEl.textContent = "Unable to connect to the Nutrify server.";
    }
  };

  // --- Save Track Plate ---
  saveTrackBtn.addEventListener("click", async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");

    if (!token || !user?.id) {
      setPlateFeedback("Sign out and sign back in to link your account.", "error");
      return;
    }

    if (plate.size === 0) {
      setPlateFeedback("Add at least one food item using + first.", "error");
      return;
    }

    saveTrackBtn.disabled = true;
    setPlateFeedback("Saving meals to your track...");

    const targetDate = toBackendDate(plateDateInput.value);

    try {
      for (const { food, servings } of plate.values()) {
        const res = await fetch("/addfoodtrack", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: user.id,
            foodId: food._id,
            mealType: activeMealType,
            quantity: servings * (food.servingSize || 100),
            date: targetDate
          })
        });
        if (!res.ok) {
          const err = await parseResponse(res);
          throw new Error(err.message || "Failed to log item");
        }
      }

      const count = plate.size;
      plate.clear();
      setPlateFeedback(`Saved ${count} food item(s) to ${targetDate}!`, "success");
      await loadAppData();
    } catch (err) {
      setPlateFeedback(err.message || "Error saving track.", "error");
    } finally {
      saveTrackBtn.disabled = false;
    }
  });

  // --- Date Filter in My Logs ---
  filterDateBtn.addEventListener("click", async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    if (!token || !user?.id || !trackDateInput.value) return;

    try {
      const res = await fetch(`/mytracks/${user.id}/${trackDateInput.value}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        renderLogsView(Array.isArray(data) ? data : []);
      }
    } catch {
      // Ignore transient failure
    }
  });

  clearDateBtn.addEventListener("click", () => {
    trackDateInput.value = "";
    renderLogsView(myTracks);
  });

  // --- Controls Listeners ---
  foodSearchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderFoodsGrid();
  });

  sortCalBtn.addEventListener("click", () => {
    sortAsc = !sortAsc;
    sortCalBtn.classList.toggle("is-active", sortAsc);
    renderFoodsGrid();
  });

  document.querySelectorAll(".diet-pill[data-diet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDiet = btn.dataset.diet || "All";
      document.querySelectorAll(".diet-pill[data-diet]").forEach((b) => {
        const cur = b === btn;
        b.classList.toggle("is-active", cur);
        b.setAttribute("aria-pressed", String(cur));
      });
      renderFoodsGrid();
    });
  });

  document.querySelectorAll(".pill-btn[data-logfilter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLogFilter = btn.dataset.logfilter || "all";
      document.querySelectorAll(".pill-btn[data-logfilter]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderRecentStrip();
    });
  });

  recentPrevBtn.addEventListener("click", () => {
    recentStripEl.scrollBy({ left: -240, behavior: "smooth" });
  });
  recentNextBtn.addEventListener("click", () => {
    recentStripEl.scrollBy({ left: 240, behavior: "smooth" });
  });

  document.querySelectorAll(".meal-tab[data-meal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeMealType = btn.dataset.meal || "Breakfast";
      document.querySelectorAll(".meal-tab[data-meal]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderPlateSidebar();
    });
  });

  calorieGoalSelect.addEventListener("change", () => {
    renderRecentStrip();
    if (activeNav === "macros") renderMacrosView();
  });

  // Quick sidebar actions
  quickHistoryBtn.addEventListener("click", () => switchNav("logs"));
  quickMacrosBtn.addEventListener("click", () => switchNav("macros"));
  openSummaryBtn.addEventListener("click", () => {
    summaryDateInput.value = plateDateInput.value || toInputDate();
    switchNav("macros");
  });
  calcSummaryBtn.addEventListener("click", renderMacrosView);
  quickClearBtn.addEventListener("click", () => {
    plate.clear();
    setPlateFeedback("");
    renderFoodsGrid();
    renderPlateSidebar();
  });
  quickRefreshBtn.addEventListener("click", loadAppData);
  refreshBtn.addEventListener("click", loadAppData);
  quickTodayBtn.addEventListener("click", () => {
    plateDateInput.value = toInputDate();
    switchNav("tracker");
  });

  // Admin Add Food
  closeAddFoodBtn.addEventListener("click", () => addFoodDialog.close());
  addFoodForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const token = localStorage.getItem(TOKEN_KEY);
    const fd = new FormData(addFoodForm);
    const payload = Object.fromEntries(fd.entries());
    [
      "servingSize",
      "calories",
      "protein",
      "carbs",
      "fats",
      "fiber",
      "sugar",
      "saturatedFat",
      "cholesterol",
      "sodium",
      "potassium",
      "vitaminC",
      "calcium",
      "iron"
    ].forEach((k) => {
      payload[k] = Number(payload[k]);
    });

    try {
      const res = await fetch("/addfood", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await parseResponse(res);
      if (!res.ok) {
        setFeedback(addFoodFeedback, data.message || "Failed to add food.", "error");
        return;
      }
      addFoodForm.reset();
      addFoodDialog.close();
      await loadAppData();
    } catch {
      setFeedback(addFoodFeedback, "Network error adding food.", "error");
    }
  });

  // --- Auth Form Submissions ---
  signinForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("signin-submit");
    const email = document.getElementById("signin-email").value.trim();
    const password = document.getElementById("signin-password").value;

    setFeedback(signinFeedback, "Signing in...", "info");
    btn.disabled = true;

    try {
      const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await parseResponse(res);

      if (!res.ok) {
        setFeedback(signinFeedback, data.message || "Invalid credentials.", "error");
        return;
      }

      const token = data.token || data.Token;
      if (token) localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user || { email }));

      signinForm.reset();
      enterDashboard();
    } catch {
      setFeedback(signinFeedback, "Could not reach Nutrify server.", "error");
    } finally {
      btn.disabled = false;
    }
  });

  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("signup-submit");
    const payload = {
      name: document.getElementById("signup-name").value.trim(),
      email: document.getElementById("signup-email").value.trim(),
      password: document.getElementById("signup-password").value,
      age: Number(document.getElementById("signup-age").value),
      height: Number(document.getElementById("signup-height").value),
      weight: Number(document.getElementById("signup-weight").value),
      role: "user"
    };

    setFeedback(signupFeedback, "Creating account...", "info");
    btn.disabled = true;

    try {
      const res = await fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await parseResponse(res);

      if (!res.ok) {
        setFeedback(signupFeedback, data.message || "Could not create account.", "error");
        return;
      }

      const email = payload.email;
      signupForm.reset();
      document.getElementById("signin-email").value = email;
      switchAuthTab("signin");
      setFeedback(signinFeedback, "Account created! Sign in to continue.", "success");
      document.getElementById("signin-password").focus();
    } catch {
      setFeedback(signupFeedback, "Could not reach Nutrify server.", "error");
    } finally {
      btn.disabled = false;
    }
  });

  // --- Enter / Exit App Shell ---
  const enterDashboard = () => {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    userBadge.textContent = user?.name || user?.email || "User";
    navAdminBtn.hidden = user?.role !== "admin";
    plateDateInput.value = toInputDate();
    trackDateInput.value = toInputDate();
    summaryDateInput.value = toInputDate();

    toggleSection(authView, false);
    toggleSection(appShell, true);
    updateClock();
    switchNav("tracker");
    loadAppData();
  };

  const handleSignOut = (msg = "You have been signed out.") => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    allFoods = [];
    myTracks = [];
    plate.clear();
    toggleSection(appShell, false);
    toggleSection(authView, true);
    switchAuthTab("signin");
    setFeedback(signinFeedback, msg, "info");
  };

  signoutBtn.addEventListener("click", () => handleSignOut());
  quickSignoutBtn.addEventListener("click", () => handleSignOut());

  setInterval(updateClock, 30000);

  if (localStorage.getItem(TOKEN_KEY)) {
    enterDashboard();
  } else {
    toggleSection(appShell, false);
    toggleSection(authView, true);
  }
})();
