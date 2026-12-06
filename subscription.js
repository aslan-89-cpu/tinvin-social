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
  tvCurrentCycle = cycle;
  const monthlyBtn = document.getElementById("tvBtnMonthly");
  const yearlyBtn = document.getElementById("tvBtnYearly");

  if (monthlyBtn) monthlyBtn.classList.toggle("active", cycle === "monthly");
  if (yearlyBtn) yearlyBtn.classList.toggle("active", cycle === "yearly");

  renderTinVinPlans();
}

function getTinVinVerificationHTML() {
  return `
    <div class="tv-sub-container">
      <div class="tv-sub-header">
        <h3>Verification Badges</h3>
        <p>Select your verification tier in USD</p>
        <div class="tv-cycle-switch">
          <button type="button" id="tvBtnMonthly" class="tv-cycle-btn active" onclick="tvSetBillingCycle('monthly')">
            Monthly
          </button>
          <button type="button" id="tvBtnYearly" class="tv-cycle-btn" onclick="tvSetBillingCycle('yearly')">
            Yearly
          </button>
        </div>
      </div>
      <div id="tvPlansGrid" class="tv-plans-grid"></div>
    </div>
  `;
}

function renderTinVinPlans(isFirstTimeUser = true) {
  const grid = document.getElementById("tvPlansGrid");
  if (!grid) return;

  const isDark = tvIsDarkModeActive();
  grid.innerHTML = "";

  TIN_VIN_BADGES.forEach((item) => {
    const plan = item[tvCurrentCycle];
    const showFirstTime = isFirstTimeUser && plan.firstTimePrice !== null;
    const chargeAmount = showFirstTime ? plan.firstTimePrice : plan.regularPrice;
    const titleColor = isDark ? item.accentDark : item.accentLight;

    const card = document.createElement("div");
    card.className = `tv-plan-card ${item.isGold ? "gold-tier" : ""}`;

    card.innerHTML = `
      <div>
        <div class="tv-plan-top">
          <span class="tv-plan-title" style="color: ${titleColor};">● ${item.title}</span>
          <span class="tv-plan-badge">${tvCurrentCycle.toUpperCase()}</span>
        </div>
        <div class="tv-plan-price-row">
          <span class="tv-plan-price">${tvFormatUSD(chargeAmount)}</span>
          <span class="tv-plan-period">${plan.period}</span>
        </div>
        <div class="tv-plan-note">
          ${
            showFirstTime
              ? `First time ${tvFormatUSD(plan.firstTimePrice)} (then ${tvFormatUSD(plan.regularPrice)}${plan.period})`
              : plan.note
          }
        </div>
      </div>
      <button
        type="button"
        class="tv-subscribe-btn ${item.isGold ? "gold-subscribe-btn" : ""}"
        onclick="handleTinVinSubscribe('${plan.planId}', ${chargeAmount})"
      >
        Subscribe
      </button>
    `;

    grid.appendChild(card);
  });
}

function tvRefreshThemePlans() {
  renderTinVinPlans();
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