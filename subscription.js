"use strict";

const TIN_VIN_BADGES = [
  {
    badge: "blue",
    title: "Blue Badge",
    accentLight: "#1d9bf0",
    accentDark: "#38bdf8",
    isGold: false,
    monthly: {
      planId: "blue_monthly",
      regularPrice: 8.99,
      firstTimePrice: 1.99,
      period: "/mo",
      note: "First time $1.99"
    },
    yearly: {
      planId: "blue_yearly",
      regularPrice: 89.99,
      firstTimePrice: null,
      period: "/yr",
      note: "Save $17.89/yr"
    }
  },
  {
    badge: "pink",
    title: "Pink Badge",
    accentLight: "#db2777",
    accentDark: "#f472b6",
    isGold: false,
    monthly: {
      planId: "pink_monthly",
      regularPrice: 8.99,
      firstTimePrice: 1.99,
      period: "/mo",
      note: "First time $1.99"
    },
    yearly: {
      planId: "pink_yearly",
      regularPrice: 89.99,
      firstTimePrice: null,
      period: "/yr",
      note: "Save $17.89/yr"
    }
  },
  {
    badge: "gold",
    title: "Gold Badge",
    accentLight: "#b88b22",
    accentDark: "#f5d77f",
    isGold: true,
    monthly: {
      planId: "gold_monthly",
      regularPrice: 199.00,
      firstTimePrice: null,
      period: "/mo",
      note: "VIP Monthly Access"
    },
    yearly: {
      planId: "gold_yearly",
      regularPrice: 1999.00,
      firstTimePrice: null,
      period: "/yr",
      note: "Save $389/yr"
    }
  }
];

let tvCurrentCycle = "monthly";
let tvLastFirstTime = true;

function tvEscapeHTML(str) {
  if (typeof esc === "function") return esc(String(str ?? ""));
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tvInjectCycleStyles() {
  if (document.getElementById("tvCycleToggleStyle")) return;
  const style = document.createElement("style");
  style.id = "tvCycleToggleStyle";
  style.textContent = `
    .tv-cycle-switch {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 4px !important;
      padding: 4px !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.85) !important;
      border: 1px solid rgba(184, 139, 34, 0.28) !important;
      box-sizing: border-box !important;
      max-width: 100% !important;
      overflow: hidden !important;
    }

    .tv-cycle-switch .tv-cycle-btn,
    #tvBtnMonthly,
    #tvBtnYearly {
      flex: 0 0 102px !important;
      width: 102px !important;
      min-width: 102px !important;
      max-width: 102px !important;
      height: 34px !important;
      min-height: 34px !important;
      padding: 0 10px !important;
      margin: 0 !important;
      border-radius: 999px !important;
      border: none !important;
      background: transparent !important;
      color: #4b5563 !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      line-height: 34px !important;
      text-align: center !important;
      white-space: nowrap !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-sizing: border-box !important;
      cursor: pointer !important;
      transition: background 0.18s ease, color 0.18s ease !important;
    }

    .tv-cycle-switch .tv-cycle-btn.active,
    #tvBtnMonthly.active,
    #tvBtnYearly.active {
      background: linear-gradient(135deg, #dfbe64, #b88b22) !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(184, 139, 34, 0.28) !important;
    }

    body.dark .tv-cycle-switch,
    body.dark-mode .tv-cycle-switch,
    html.dark .tv-cycle-switch,
    [data-theme="dark"] .tv-cycle-switch {
      background: rgba(28, 28, 34, 0.88) !important;
      border-color: rgba(212, 167, 44, 0.35) !important;
    }

    body.dark .tv-cycle-switch .tv-cycle-btn:not(.active),
    body.dark-mode .tv-cycle-switch .tv-cycle-btn:not(.active),
    html.dark .tv-cycle-switch .tv-cycle-btn:not(.active),
    [data-theme="dark"] .tv-cycle-switch .tv-cycle-btn:not(.active) {
      color: #d1d5db !important;
    }
  `;
  document.head.appendChild(style);
}

function tvIsDarkModeActive() {
  return (
    document.body.classList.contains("dark") ||
    document.body.classList.contains("dark-mode") ||
    document.documentElement.classList.contains("dark") ||
    document.documentElement.getAttribute("data-theme") === "dark" ||
    document.body.getAttribute("data-theme") === "dark"
  );
}

function tvFormatUSD(val) {
  return Number.isInteger(val) ? `$${val}` : `$${val.toFixed(2)}`;
}

function tvSetBillingCycle(cycle) {
  tvInjectCycleStyles();
  tvCurrentCycle = cycle === "yearly" ? "yearly" : "monthly";

  const monthlyBtn = document.getElementById("tvBtnMonthly");
  const yearlyBtn = document.getElementById("tvBtnYearly");

  if (monthlyBtn) monthlyBtn.classList.toggle("active", tvCurrentCycle === "monthly");
  if (yearlyBtn) yearlyBtn.classList.toggle("active", tvCurrentCycle === "yearly");

  renderTinVinPlans(tvLastFirstTime);
}

function getTinVinVerificationHTML() {
  tvInjectCycleStyles();
  const isM = tvCurrentCycle === "monthly";
  const isY = tvCurrentCycle === "yearly";

  return `
    <div class="tv-sub-container">
      <div class="tv-sub-header">
        <h3>Verification Badges</h3>
        <p>Select your verification tier in USD</p>
        <div class="tv-cycle-switch">
          <button type="button" id="tvBtnMonthly" class="tv-cycle-btn${isM ? " active" : ""}" onclick="tvSetBillingCycle('monthly')">
            Monthly
          </button>
          <button type="button" id="tvBtnYearly" class="tv-cycle-btn${isY ? " active" : ""}" onclick="tvSetBillingCycle('yearly')">
            Yearly
          </button>
        </div>
      </div>
      <div id="tvPlansGrid" class="tv-plans-grid"></div>
    </div>
  `;
}

function renderTinVinPlans(isFirstTimeUser = true) {
  tvInjectCycleStyles();
  tvLastFirstTime = Boolean(isFirstTimeUser);

  const grid = document.getElementById("tvPlansGrid");
  if (!grid) return;

  const isDark = tvIsDarkModeActive();
  grid.innerHTML = "";

  TIN_VIN_BADGES.forEach((item) => {
    const plan = item[tvCurrentCycle] || item.monthly;
    const showFirstTime = tvLastFirstTime && plan.firstTimePrice !== null;
    const chargeAmount = showFirstTime ? plan.firstTimePrice : plan.regularPrice;
    const titleColor = isDark ? item.accentDark : item.accentLight;
    const noteText = showFirstTime
      ? `First time ${tvFormatUSD(plan.firstTimePrice)} (then ${tvFormatUSD(plan.regularPrice)}${plan.period})`
      : plan.note;

    const card = document.createElement("div");
    card.className = "tv-plan-card";

    card.innerHTML = `
      <div>
        <div class="tv-plan-top">
          <span class="tv-plan-title" style="color: ${tvEscapeHTML(titleColor)};">&#9679; ${tvEscapeHTML(item.title)}</span>
          <span class="tv-plan-badge">${tvEscapeHTML(tvCurrentCycle.toUpperCase())}</span>
        </div>
        <div class="tv-plan-price-row">
          <span class="tv-plan-price">${tvFormatUSD(chargeAmount)}</span>
          <span class="tv-plan-period">${tvEscapeHTML(plan.period)}</span>
        </div>
        <div class="tv-plan-note">${tvEscapeHTML(noteText)}</div>
      </div>
      <button
        type="button"
        class="tv-subscribe-btn gold-subscribe-btn"
        onclick="handleTinVinSubscribe('${tvEscapeHTML(plan.planId)}', ${Number(chargeAmount)})"
      >
        Subscribe
      </button>
    `;

    grid.appendChild(card);
  });
}

function tvRefreshThemePlans() {
  renderTinVinPlans(tvLastFirstTime);
}

function handleTinVinSubscribe(planId, amountUSD) {
  const checkoutData = {
    planId,
    amountUSD,
    currency: "USD",
    billingCycle: tvCurrentCycle
  };

  console.log("TinVin Social Subscription:", checkoutData);
}