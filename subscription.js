<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TinVin Social - Plans</title>
  <style>
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 24px 16px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top, #1f1a0d 0%, #0b0b0e 65%);
      color: #ffffff;
      min-height: 100vh;
    }

    .tv-container {
      max-width: 960px;
      margin: 0 auto;
    }

    .tv-header {
      text-align: center;
      margin-bottom: 24px;
    }

    .tv-header h2 {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: 800;
      color: #f5d77f;
    }

    .tv-header p {
      margin: 0 0 18px;
      color: rgba(255, 255, 255, 0.72);
      font-size: 14px;
    }

    .tv-cycle-switch {
      display: inline-flex;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 215, 100, 0.25);
      border-radius: 999px;
      padding: 4px;
      gap: 4px;
    }

    .tv-cycle-btn {
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.75);
      padding: 8px 18px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tv-cycle-btn.active {
      background: linear-gradient(135deg, #f5d77f, #c99e2e);
      color: #111111;
    }

    .tv-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 18px;
    }

    .tv-card {
      background: rgba(255, 255, 255, 0.06);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 22px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
    }

    .tv-card.gold-card {
      border-color: rgba(245, 215, 127, 0.55);
      box-shadow: 0 12px 32px rgba(212, 175, 55, 0.14);
    }

    .tv-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .tv-badge-name {
      font-size: 20px;
      font-weight: 800;
      margin: 0;
    }

    .tv-tag {
      font-size: 11px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: #f5d77f;
    }

    .tv-price-box {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }

    .tv-price {
      font-size: 34px;
      font-weight: 900;
      color: #ffffff;
    }

    .tv-period {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.68);
    }

    .tv-subnote {
      font-size: 13px;
      color: #f5d77f;
      min-height: 18px;
    }

    .tv-btn {
      width: 100%;
      padding: 13px 16px;
      border: none;
      border-radius: 14px;
      font-size: 15px;
      font-weight: 800;
      cursor: pointer;
      background: #ffffff;
      color: #0d0d10;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }

    .tv-btn:active {
      transform: scale(0.98);
    }

    .tv-btn.gold-btn {
      background: linear-gradient(135deg, #f5d77f, #c99e2e);
      color: #111111;
    }
  </style>
</head>
<body>
  <div class="tv-container">
    <div class="tv-header">
      <h2>TinVin Social Membership</h2>
      <p>Choose your badge plan in USD</p>
      <div class="tv-cycle-switch">
        <button id="btnMonthly" class="tv-cycle-btn active" onclick="setBillingCycle('monthly')">
          Monthly
        </button>
        <button id="btnYearly" class="tv-cycle-btn" onclick="setBillingCycle('yearly')">
          Yearly
        </button>
      </div>
    </div>

    <div id="tvPlansGrid" class="tv-grid"></div>
  </div>

  <script>
    const TIN_VIN_BADGES = [
      {
        badge: "blue",
        title: "Blue Badge",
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

    let currentCycle = "monthly";
    const isFirstTimeUser = true; // لە سێرڤەرەوە بەپێی مێژووی بەکارهێنەر بیگۆڕە بۆ true/false

    function formatUSD(val) {
      return Number.isInteger(val) ? `$${val}` : `$${val.toFixed(2)}`;
    }

    function setBillingCycle(cycle) {
      currentCycle = cycle;
      document.getElementById("btnMonthly").classList.toggle("active", cycle === "monthly");
      document.getElementById("btnYearly").classList.toggle("active", cycle === "yearly");
      renderPlans();
    }

    function renderPlans() {
      const grid = document.getElementById("tvPlansGrid");
      grid.innerHTML = "";

      TIN_VIN_BADGES.forEach((item) => {
        const plan = item[currentCycle];
        const showFirstTime = isFirstTimeUser && plan.firstTimePrice !== null;
        const chargeAmount = showFirstTime ? plan.firstTimePrice : plan.regularPrice;

        const card = document.createElement("div");
        card.className = `tv-card ${item.isGold ? "gold-card" : ""}`;

        card.innerHTML = `
          <div>
            <div class="tv-top-row">
              <h3 class="tv-badge-name">${item.title}</h3>
              <span class="tv-tag">${currentCycle.toUpperCase()}</span>
            </div>
            <div class="tv-price-box" style="margin-top: 14px;">
              <span class="tv-price">${formatUSD(chargeAmount)}</span>
              <span class="tv-period">${plan.period}</span>
            </div>
            <div class="tv-subnote" style="margin-top: 6px;">
              ${showFirstTime ? `First time ${formatUSD(plan.firstTimePrice)} (then ${formatUSD(plan.regularPrice)}${plan.period})` : plan.note}
            </div>
          </div>
          <button
            class="tv-btn ${item.isGold ? "gold-btn" : ""}"
            onclick="handleTinVinSubscribe('${plan.planId}', ${chargeAmount})"
          >
            Subscribe
          </button>
        `;

        grid.appendChild(card);
      });
    }

    function handleTinVinSubscribe(planId, amountUSD) {
      console.log("TinVin Social Checkout:", {
        planId,
        amountUSD,
        currency: "USD"
      });
    }

    renderPlans();
  </script>
</body>
</html>