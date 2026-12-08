// 交互逻辑、SVG 图表渲染与实时财务测算引擎

(function () {
  "use strict";

  const state = {
    activeNode: "supply_idle",
    activePreset: "token_coop",
    ...BENCHMARK_DATA.presets.token_coop
  };

  // -------------------------
  // 1. 主题切换
  // -------------------------
  const themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", () => {
    const html = document.documentElement;
    const isDark = html.getAttribute("data-theme") === "dark";
    html.setAttribute("data-theme", isDark ? "light" : "dark");
    themeToggle.querySelector(".theme-icon").textContent = isDark ? "☾" : "☀";
    themeToggle.querySelector(".theme-text").textContent = isDark ? "深色终端" : "浅色报告";
    renderAccelChart();
    updateSimulator();
  });

  // -------------------------
  // 1.5 顶部 KPI 统一口径切换（总额法 / 净额法）
  // -------------------------
  const heroBasisData = {
    gross: [
      { val: "15% – 25%", sub: "总额法 · 100%表内折旧（无净额法）" },
      { val: "28% – 42%", sub: "总额法（全流水） · 净额法为 60%–75%" },
      { val: "22% – 35%", sub: "总额法（全流水） · 净额法为 55%–78%" },
      { val: "38% – 58%", sub: "总额法（全流水） · 加速倍率 2x+ 驱动跃升" }
    ],
    net: [
      { val: "15% – 25%", sub: "自持重资产不适用净额法（仍为总额口径）" },
      { val: "60% – 75%", sub: "净额法（仅计平台抽成） · 总额法 28%–42%" },
      { val: "55% – 78%", sub: "净额法（管理费+分润） · 总额法 22%–35%" },
      { val: "65% – 82%", sub: "净额法（软件加速留存） · 总额法 38%–58%" }
    ]
  };

  document.querySelectorAll("#heroBasisToggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const basis = btn.dataset.basis;
      document.querySelectorAll("#heroBasisToggle button").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      heroBasisData[basis].forEach((item, idx) => {
        document.getElementById(`heroKpi${idx}`).textContent = item.val;
        document.getElementById(`heroSub${idx}`).textContent = item.sub;
      });
    });
  });

  // -------------------------
  // 2. 价值链交互拆解
  // -------------------------
  function renderInspector(nodeId) {
    const node = BENCHMARK_DATA.chainNodes[nodeId];
    if (!node) return;
    const el = document.getElementById("chainInspector");
    el.innerHTML = `
      <div class="inspector-layer">${node.layer}</div>
      <h3 class="inspector-title">${node.title}</h3>
      <span class="inspector-tag">${node.tag}</span>
      <p style="margin:0;font-size:13.5px;color:var(--text-muted);">${node.summary}</p>
      <div class="inspector-block">
        <h4>成本与资产归属</h4>
        <p>${node.costStructure}</p>
      </div>
      <div class="inspector-block">
        <h4>对毛利率的核心影响</h4>
        <p>${node.marginImpact}</p>
      </div>
      <div class="inspector-block">
        <h4>结构性风险与制约</h4>
        <p>${node.risks}</p>
      </div>
    `;
  }

  document.querySelectorAll(".chain-node").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chain-node").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeNode = btn.dataset.node;
      renderInspector(state.activeNode);
    });
  });

  // -------------------------
  // 3. 四大运营方向卡片与对比表
  // -------------------------
  function renderDirections() {
    const grid = document.getElementById("directionsGrid");
    const tbody = document.getElementById("directionsTableBody");

    grid.innerHTML = BENCHMARK_DATA.directions
      .map(
        (d) => `
      <div class="dir-card" style="--dir-color:${d.color};">
        <span class="dir-badge">${d.badge}</span>
        <h3 class="dir-name">${d.name}</h3>
        <div class="dir-margin-box">
          <span>总额法毛利</span>
          <strong>${d.grossMarginGross}</strong>
        </div>
        <div class="score-bars">
          ${renderScoreRow("毛利弹性", d.score.margin)}
          ${renderScoreRow("扩张速度", d.score.scalability)}
          ${renderScoreRow("技术壁垒", d.score.moat)}
          ${renderScoreRow("现金流稳", d.score.cashflow)}
        </div>
      </div>
    `
      )
      .join("");

    tbody.innerHTML = BENCHMARK_DATA.directions
      .map(
        (d) => `
      <tr>
        <td><strong style="color:${d.color};">${d.name}</strong></td>
        <td>${d.supply}</td>
        <td>${d.billing}</td>
        <td><strong>${d.grossMarginGross}</strong></td>
        <td>${d.grossMarginNet}</td>
        <td>${d.keyLever}</td>
        <td>${d.marginKiller}</td>
      </tr>
    `
      )
      .join("");
  }

  function renderScoreRow(label, val) {
    return `
      <div class="score-row">
        <span>${label}</span>
        <div class="score-track"><div class="score-fill" style="width:${val}%"></div></div>
        <span>${val}</span>
      </div>
    `;
  }

  // -------------------------
  // 4. 推理加速倍率 vs 单卡产值 & 毛利率双轴 SVG 图
  // -------------------------
  function renderAccelChart() {
    const container = document.getElementById("accelCurveChart");
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const textCol = isLight ? "#334155" : "#cbd5e1";
    const mutedCol = isLight ? "#64748b" : "#94a3b8";
    const gridCol = isLight ? "#e2e8f0" : "#1f2b40";

    // H20 单卡闲时采购成本 ¥3.6/hr + 调度带宽 ¥0.4/hr = ¥4.0/hr 总直接成本
    // 基准吞吐 300 tok/s = 1.08M tok/hr，批发均价 ¥5.0/M → 1.0x = ¥5.4/hr
    const costPerHr = 4.0;
    const baseRev = 5.4;
    const points = [1.0, 1.4, 1.8, 2.2, 2.6, 3.0].map((mult) => {
      const rev = +(baseRev * mult).toFixed(2);
      const gm = +(((rev - costPerHr) / rev) * 100).toFixed(1);
      return { mult, rev, gm };
    });

    const W = 540;
    const H = 240;
    const padL = 46;
    const padR = 46;
    const padT = 26;
    const padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxRev = 18;

    const barStep = plotW / points.length;
    const barW = 34;

    const lineCoords = points
      .map((p, i) => {
        const cx = padL + i * barStep + barStep / 2;
        const cy = padT + plotH * (1 - p.gm / 100);
        return `${cx},${cy}`;
      })
      .join(" ");

    let barsSvg = "";
    let dotsSvg = "";
    points.forEach((p, i) => {
      const cx = padL + i * barStep + barStep / 2;
      const barH = (p.rev / maxRev) * plotH;
      const by = padT + plotH - barH;
      const cy = padT + plotH * (1 - p.gm / 100);

      barsSvg += `
        <rect x="${cx - barW / 2}" y="${by}" width="${barW}" height="${barH}" rx="5" fill="${p.mult >= 2.0 ? "#10b981" : "#38bdf8"}" opacity="0.82"/>
        <text x="${cx}" y="${Math.min(padT + plotH - 6, by + 16)}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">¥${p.rev}</text>
        <text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${mutedCol}">${p.mult.toFixed(1)}x</text>
      `;

      dotsSvg += `
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#f59e0b" stroke="${isLight ? "#fff" : "#0b101b"}" stroke-width="2"/>
        <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#f59e0b">${p.gm}%</text>
      `;
    });

    // 基准弹性卡时价参考线 ¥7.5/hr
    const refY = padT + plotH * (1 - 7.5 / maxRev);

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;display:block;margin:0 auto;">
        ${[0, 6, 12, 18]
          .map((v) => {
            const y = padT + plotH * (1 - v / maxRev);
            return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${gridCol}" stroke-width="1"/>
                    <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="${mutedCol}">¥${v}</text>`;
          })
          .join("")}
        <line x1="${padL}" y1="${refY}" x2="${W - padR}" y2="${refY}" stroke="#a78bfa" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="${W - padR}" y="${refY - 5}" text-anchor="end" font-size="10" font-weight="600" fill="#a78bfa">弹性卡时基准价 ¥7.5/时</text>
        ${barsSvg}
        <polyline points="${lineCoords}" fill="none" stroke="#f59e0b" stroke-width="2.4"/>
        ${dotsSvg}
        <text x="${padL}" y="14" font-size="10.5" fill="${mutedCol}">柱状：单卡小时产值(元/时)</text>
        <text x="${W - padR}" y="14" text-anchor="end" font-size="10.5" fill="#f59e0b">折线：运营方毛利率(%)</text>
      </svg>
    `;
  }

  // -------------------------
  // 5. 核心财务测算引擎
  // -------------------------
  function computeEconomics(cfg) {
    const spec = BENCHMARK_DATA.hardwareSpecs[cfg.hardware];
    const hwBudget = cfg.investmentWan * spec.capexRatioHardware;
    const numServers = Math.max(1, Math.round(hwBudget / spec.serverPriceWan));
    const actualInvestmentWan = Math.round((numServers * spec.serverPriceWan) / spec.capexRatioHardware);
    const totalCards = numServers * spec.cardsPerServer;

    const util = cfg.utilization / 100;
    const schedulingOverhead = cfg.supplyMode === "idle" ? 0.07 : 0.04;
    const billableHoursPerCard = 8760 * util * (1 - schedulingOverhead);
    const totalBillableCardHours = totalCards * billableHoursPerCard;

    // 单卡小时变现产值（元/卡/小时）
    let revenuePerCardHour = 0;
    if (cfg.monetizationMode === "token") {
      // 单卡每秒有效吞吐 * 3600 / 1e6 = 百万Tokens/卡/小时
      const millionTokensPerCardHr = (spec.baseTokensPerCardSec * cfg.accelMultiplier * 3600) / 1e6;
      revenuePerCardHour = millionTokensPerCardHr * cfg.tokenPricePerM;
    } else {
      revenuePerCardHour = spec.marketCardHourPrice * (cfg.cardPriceDiscount / 100);
    }

    // 算力池年度总流水（万元）
    const poolGrossRevenueWan = (totalBillableCardHours * revenuePerCardHour) / 10000;

    // 机房电力与托管 OPEX（万元/年）
    const annualElecKwh = numServers * spec.powerKw * spec.pue * 8760 * (0.32 + 0.68 * util);
    const electricityCostWan = (annualElecKwh * cfg.electricityPrice) / 10000;
    const cabinetCostWan = numServers * spec.cabinetCostYearWan;
    const idcOpexWan = electricityCostWan + cabinetCostWan;

    // 硬件年度直线折旧（万元/年）
    const annualDepreciationWan = actualInvestmentWan / (spec.depreciationMonths / 12);

    // 运营方直接交付运维与跨网带宽成本（万元/年）
    // 包含网关、模型分发带宽、运维人效摊销
    const bandwidthRatio = cfg.supplyMode === "idle" ? 0.055 : 0.032;
    const opsFixedPerServer = cfg.monetizationMode === "token" ? 1.8 : 1.1; // 推理加速运维更重
    const operatorDirectOpsWan = poolGrossRevenueWan * bandwidthRatio + numServers * opsFixedPerServer;

    let recognizedRevenueWan = 0;
    let operatorCogsWan = 0;
    let supplyPayoutWan = 0;
    let investorNetCashflowWan = 0;
    let paybackMonths = null;

    if (cfg.supplyMode === "investor") {
      // 1-2千万投资人共建代运营：
      // 池子扣除直接 IDC/电费后的可分配池，或按总流水拆账（此处采用行业主流：扣电费机柜后按比例分成，或资金方承担电费机柜与折旧）
      const opShareRatio = cfg.operatorShare / 100;
      const opFeeShareWan = poolGrossRevenueWan * opShareRatio;
      const investorGrossShareWan = poolGrossRevenueWan * (1 - opShareRatio);
      investorNetCashflowWan = investorGrossShareWan - idcOpexWan;
      paybackMonths = investorNetCashflowWan > 0 ? (actualInvestmentWan / investorNetCashflowWan) * 12 : Infinity;

      supplyPayoutWan = investorGrossShareWan;
      if (cfg.accountingMethod === "gross") {
        recognizedRevenueWan = poolGrossRevenueWan;
        operatorCogsWan = supplyPayoutWan + operatorDirectOpsWan;
      } else {
        recognizedRevenueWan = opFeeShareWan;
        operatorCogsWan = operatorDirectOpsWan;
      }
    } else if (cfg.supplyMode === "idle") {
      // 多机房闲时算力轻资产聚合：按实际计费卡时向原机房支付闲时采购费
      const idleUnitBuyPrice = spec.marketCardHourPrice * (cfg.idleBuyRatio / 100);
      // 闲时采购需按占用时长（含调度损耗）结算
      const rawUsedCardHours = totalCards * 8760 * util;
      supplyPayoutWan = (rawUsedCardHours * idleUnitBuyPrice) / 10000;
      investorNetCashflowWan = supplyPayoutWan - electricityCostWan * 0.65; // 原机房边际增收

      if (cfg.accountingMethod === "gross") {
        recognizedRevenueWan = poolGrossRevenueWan;
        operatorCogsWan = supplyPayoutWan + operatorDirectOpsWan;
      } else {
        recognizedRevenueWan = Math.max(0, poolGrossRevenueWan - supplyPayoutWan);
        operatorCogsWan = operatorDirectOpsWan;
      }
    } else {
      // 对照组：运营商自购重资产
      recognizedRevenueWan = poolGrossRevenueWan;
      supplyPayoutWan = annualDepreciationWan + idcOpexWan;
      operatorCogsWan = annualDepreciationWan + idcOpexWan + operatorDirectOpsWan;
      investorNetCashflowWan = poolGrossRevenueWan - idcOpexWan - operatorDirectOpsWan;
      paybackMonths = investorNetCashflowWan > 0 ? (actualInvestmentWan / investorNetCashflowWan) * 12 : Infinity;
    }

    const grossProfitWan = recognizedRevenueWan - operatorCogsWan;
    const grossMarginPct = recognizedRevenueWan > 0 ? (grossProfitWan / recognizedRevenueWan) * 100 : 0;

    return {
      spec,
      numServers,
      totalCards,
      actualInvestmentWan,
      revenuePerCardHour,
      poolGrossRevenueWan,
      recognizedRevenueWan,
      supplyPayoutWan,
      idcOpexWan,
      annualDepreciationWan,
      operatorDirectOpsWan,
      operatorCogsWan,
      grossProfitWan,
      grossMarginPct,
      investorNetCashflowWan,
      paybackMonths
    };
  }

  // -------------------------
  // 6. 渲染瀑布图与敏感性热力图
  // -------------------------
  function renderWaterfall(res) {
    const container = document.getElementById("waterfallChart");
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const textCol = isLight ? "#1e293b" : "#e2e8f0";
    const mutedCol = isLight ? "#64748b" : "#94a3b8";
    const gridCol = isLight ? "#e2e8f0" : "#1f2b40";

    const items = [];
    if (state.accountingMethod === "net" && state.supplyMode !== "self") {
      items.push({ label: "平台留存营收", val: res.recognizedRevenueWan, type: "total", color: "#38bdf8" });
      items.push({ label: "运维与带宽成本", val: -res.operatorDirectOpsWan, type: "delta", color: "#f59e0b" });
      items.push({ label: "运营方毛利", val: res.grossProfitWan, type: "final", color: res.grossProfitWan >= 0 ? "#10b981" : "#f43f5e" });
    } else if (state.supplyMode === "self") {
      items.push({ label: "年度总营收", val: res.recognizedRevenueWan, type: "total", color: "#38bdf8" });
      items.push({ label: "硬件折旧", val: -res.annualDepreciationWan, type: "delta", color: "#f43f5e" });
      items.push({ label: "电力与机柜", val: -res.idcOpexWan, type: "delta", color: "#f59e0b" });
      items.push({ label: "运维带宽", val: -res.operatorDirectOpsWan, type: "delta", color: "#a78bfa" });
      items.push({ label: "综合毛利", val: res.grossProfitWan, type: "final", color: res.grossProfitWan >= 0 ? "#10b981" : "#f43f5e" });
    } else {
      const payoutLabel = state.supplyMode === "investor" ? "资金方分成" : "闲时算力采购";
      items.push({ label: "年度总流水", val: res.recognizedRevenueWan, type: "total", color: "#38bdf8" });
      items.push({ label: payoutLabel, val: -res.supplyPayoutWan, type: "delta", color: "#f43f5e" });
      items.push({ label: "运维与带宽", val: -res.operatorDirectOpsWan, type: "delta", color: "#f59e0b" });
      items.push({ label: "运营方毛利", val: res.grossProfitWan, type: "final", color: res.grossProfitWan >= 0 ? "#10b981" : "#f43f5e" });
    }

    const W = 600;
    const H = 225;
    const padL = 46;
    const padR = 20;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxVal = Math.max(100, res.recognizedRevenueWan * 1.15);
    const minVal = Math.min(0, res.grossProfitWan * 1.25);
    const span = maxVal - minVal;
    const yOf = (v) => padT + ((maxVal - v) / span) * plotH;
    const zeroY = yOf(0);

    const step = plotW / items.length;
    const barW = Math.min(68, step * 0.56);

    let running = 0;
    let svgBars = "";

    items.forEach((it, idx) => {
      const cx = padL + idx * step + step / 2;
      let topV, botV;
      if (it.type === "total" || it.type === "final") {
        topV = Math.max(0, it.val);
        botV = Math.min(0, it.val);
        running = it.val;
      } else {
        const next = running + it.val;
        topV = Math.max(running, next);
        botV = Math.min(running, next);
        running = next;
      }

      const y1 = yOf(topV);
      const y2 = yOf(botV);
      const h = Math.max(3, y2 - y1);
      const labelY = it.val >= 0 ? y1 - 7 : y2 + 13;
      const sign = it.type === "delta" && it.val < 0 ? "-" : "";

      svgBars += `
        <rect x="${cx - barW / 2}" y="${y1}" width="${barW}" height="${h}" rx="5" fill="${it.color}" opacity="0.88"/>
        <text x="${cx}" y="${labelY}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${textCol}">${sign}${Math.abs(it.val).toFixed(0)}万</text>
        <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${mutedCol}">${it.label}</text>
      `;
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;display:block;margin:0 auto;">
        <line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="${gridCol}" stroke-width="1.5"/>
        <text x="${padL - 8}" y="${zeroY + 4}" text-anchor="end" font-size="10" fill="${mutedCol}">0</text>
        <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="10" fill="${mutedCol}">${Math.round(maxVal)}</text>
        ${svgBars}
      </svg>
    `;
  }

  function renderHeatmap() {
    const wrap = document.getElementById("heatmapContainer");
    const utils = [50, 65, 78, 88];
    const accels = [1.0, 1.5, 2.0, 2.5, 3.0];

    if (state.monetizationMode === "gpu_hour") {
      // 弹性卡时模式：展示 利用率 × 采购/分成参数 的毛利率矩阵
      const cols = state.supplyMode === "idle" ? [38, 45, 52, 60, 68] : [20, 25, 30, 35, 40];
      const colTitle = state.supplyMode === "idle" ? "闲时拿卡折扣" : "运营方分成";
      let html = `<table class="heatmap-table"><thead><tr><th>利用率 \\ ${colTitle}</th>`;
      cols.forEach((c) => (html += `<th>${c}%</th>`));
      html += `</tr></thead><tbody>`;

      utils.forEach((u) => {
        html += `<tr><th>${u}%</th>`;
        cols.forEach((c) => {
          const simCfg = {
            ...state,
            utilization: u,
            idleBuyRatio: state.supplyMode === "idle" ? c : state.idleBuyRatio,
            operatorShare: state.supplyMode === "investor" ? c : state.operatorShare
          };
          const gm = computeEconomics(simCfg).grossMarginPct;
          html += `<td class="heatmap-cell" style="${heatColor(gm)}">${gm.toFixed(1)}%</td>`;
        });
        html += `</tr>`;
      });
      html += `</tbody></table>`;
      wrap.innerHTML = html;
      return;
    }

    let html = `<table class="heatmap-table"><thead><tr><th>利用率 \\ 加速倍率</th>`;
    accels.forEach((a) => (html += `<th>${a.toFixed(1)}x</th>`));
    html += `</tr></thead><tbody>`;

    utils.forEach((u) => {
      html += `<tr><th>${u}%</th>`;
      accels.forEach((a) => {
        const simCfg = { ...state, utilization: u, accelMultiplier: a };
        const gm = computeEconomics(simCfg).grossMarginPct;
        const isCurrent = Math.abs(u - state.utilization) <= 5 && Math.abs(a - state.accelMultiplier) <= 0.25;
        html += `<td class="heatmap-cell ${isCurrent ? "current" : ""}" style="${heatColor(gm)}">${gm.toFixed(1)}%</td>`;
      });
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    wrap.innerHTML = html;
  }

  function heatColor(gm) {
    if (gm >= 50) return "background:rgba(16,185,129,0.28);color:#10b981;";
    if (gm >= 35) return "background:rgba(16,185,129,0.16);color:#34d399;";
    if (gm >= 20) return "background:rgba(56,189,248,0.16);color:#38bdf8;";
    if (gm >= 5) return "background:rgba(245,158,11,0.18);color:#f59e0b;";
    return "background:rgba(244,63,94,0.22);color:#f43f5e;";
  }

  // -------------------------
  // 7. 模拟器 UI 同步与事件绑定
  // -------------------------
  function syncControlsVisibility() {
    const isToken = state.monetizationMode === "token";
    document.getElementById("accelControlWrap").classList.toggle("hidden", !isToken);
    document.getElementById("tokenPriceWrap").classList.toggle("hidden", !isToken);
    document.getElementById("cardDiscountWrap").classList.toggle("hidden", isToken);

    document.getElementById("operatorShareWrap").classList.toggle("hidden", state.supplyMode !== "investor");
    document.getElementById("idleBuyWrap").classList.toggle("hidden", state.supplyMode !== "idle");
  }

  function syncControlValuesToDOM() {
    document.querySelectorAll("#supplyModeGroup button").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === state.supplyMode);
    });
    document.querySelectorAll("#monetizationModeGroup button").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === state.monetizationMode);
    });
    document.querySelectorAll("#accountingGroup button").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === state.accountingMethod);
    });

    document.getElementById("hardwareSelect").value = state.hardware;
    document.getElementById("investmentSlider").value = state.investmentWan;
    document.getElementById("utilSlider").value = state.utilization;
    document.getElementById("accelSlider").value = state.accelMultiplier;
    document.getElementById("tokenPriceSlider").value = state.tokenPricePerM;
    document.getElementById("cardDiscountSlider").value = state.cardPriceDiscount;
    document.getElementById("operatorShareSlider").value = state.operatorShare;
    document.getElementById("idleBuySlider").value = state.idleBuyRatio;
    document.getElementById("elecSlider").value = state.electricityPrice;

    document.getElementById("investmentVal").textContent = `${state.investmentWan.toLocaleString()} 万元`;
    document.getElementById("utilVal").textContent = `${state.utilization}%`;
    document.getElementById("accelVal").textContent = `${Number(state.accelMultiplier).toFixed(1)}x`;
    document.getElementById("tokenPriceVal").textContent = `¥${Number(state.tokenPricePerM).toFixed(1)} / 百万`;
    document.getElementById("cardDiscountVal").textContent = `${state.cardPriceDiscount}%`;
    document.getElementById("operatorShareVal").textContent = `${state.operatorShare}%`;
    document.getElementById("idleBuyVal").textContent = `${state.idleBuyRatio}%`;
    document.getElementById("elecVal").textContent = `¥${Number(state.electricityPrice).toFixed(2)} / 度`;

    syncControlsVisibility();
  }

  function updateSimulator() {
    syncControlValuesToDOM();
    const res = computeEconomics(state);

    const gmEl = document.getElementById("resGrossMargin");
    gmEl.textContent = `${res.grossMarginPct.toFixed(1)}%`;
    gmEl.style.color =
      res.grossMarginPct >= 35 ? "var(--emerald)" : res.grossMarginPct >= 18 ? "var(--cyan)" : "var(--rose)";

    document.getElementById("resAccountingNote").textContent =
      state.supplyMode === "self"
        ? "重资产自持口径（含硬件折旧）"
        : state.accountingMethod === "gross"
        ? "总额法口径（按全额流水确认）"
        : "净额法口径（仅确认平台分成/差价）";

    document.getElementById("resGrossProfit").textContent = `${res.grossProfitWan.toFixed(0)} 万`;
    document.getElementById("resRevenueNote").textContent = `年确认营收 ${res.recognizedRevenueWan.toFixed(0)} 万`;

    document.getElementById("resYieldPerCard").textContent = `¥${res.revenuePerCardHour.toFixed(2)}`;
    const diffPct = ((res.revenuePerCardHour / res.spec.marketCardHourPrice - 1) * 100).toFixed(0);
    document.getElementById("resCardCompare").textContent = `较基准卡时 ¥${res.spec.marketCardHourPrice} (${
      diffPct >= 0 ? "+" : ""
    }${diffPct}%)`;

    if (state.supplyMode === "idle") {
      document.getElementById("resInvestorLabel").textContent = "上游机房边际增收";
      document.getElementById("resPayback").textContent = `${res.supplyPayoutWan.toFixed(0)} 万/年`;
      document.getElementById("resInvestorCash").textContent = `扣边际电费净赚约 ${Math.max(
        0,
        res.investorNetCashflowWan
      ).toFixed(0)} 万/年`;
    } else {
      document.getElementById("resInvestorLabel").textContent =
        state.supplyMode === "investor" ? "投资人静态回本周期" : "自建静态回本周期";
      const pbText =
        res.paybackMonths === Infinity || res.paybackMonths > 120
          ? ">10 年 (亏损)"
          : `${res.paybackMonths.toFixed(1)} 个月`;
      document.getElementById("resPayback").textContent = pbText;
      document.getElementById("resInvestorCash").textContent = `年净现金流 ${res.investorNetCashflowWan.toFixed(
        0
      )} 万（实际投入 ${res.actualInvestmentWan} 万）`;
    }

    document.getElementById("resClusterScale").textContent = `${res.spec.shortName} · ${res.numServers} 台 / ${res.totalCards} 卡`;

    renderWaterfall(res);
    renderHeatmap();
  }

  function initPresets() {
    const bar = document.getElementById("presetBar");
    bar.innerHTML = Object.entries(BENCHMARK_DATA.presets)
      .map(
        ([key, p]) =>
          `<button type="button" class="preset-btn ${key === state.activePreset ? "active" : ""}" data-preset="${key}">${
            p.label
          }</button>`
      )
      .join("");

    document.getElementById("presetDesc").textContent = BENCHMARK_DATA.presets[state.activePreset].desc;

    bar.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.preset;
        state.activePreset = key;
        Object.assign(state, BENCHMARK_DATA.presets[key]);
        bar.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("presetDesc").textContent = BENCHMARK_DATA.presets[key].desc;
        updateSimulator();
      });
    });
  }

  function bindSimulatorEvents() {
    document.querySelectorAll("#supplyModeGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.supplyMode = btn.dataset.val;
        updateSimulator();
      });
    });

    document.querySelectorAll("#monetizationModeGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.monetizationMode = btn.dataset.val;
        updateSimulator();
      });
    });

    document.querySelectorAll("#accountingGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.accountingMethod = btn.dataset.val;
        updateSimulator();
      });
    });

    document.getElementById("hardwareSelect").addEventListener("change", (e) => {
      state.hardware = e.target.value;
      updateSimulator();
    });

    const sliderMap = [
      ["investmentSlider", "investmentWan", Number],
      ["utilSlider", "utilization", Number],
      ["accelSlider", "accelMultiplier", Number],
      ["tokenPriceSlider", "tokenPricePerM", Number],
      ["cardDiscountSlider", "cardPriceDiscount", Number],
      ["operatorShareSlider", "operatorShare", Number],
      ["idleBuySlider", "idleBuyRatio", Number],
      ["elecSlider", "electricityPrice", Number]
    ];

    sliderMap.forEach(([id, prop, cast]) => {
      document.getElementById(id).addEventListener("input", (e) => {
        state[prop] = cast(e.target.value);
        updateSimulator();
      });
    });
  }

  // -------------------------
  // 8. 敏感性龙卷风图渲染
  // -------------------------
  function renderTornado() {
    const box = document.getElementById("tornadoChart");
    const maxAbs = 30;
    box.innerHTML = BENCHMARK_DATA.sensitivityFactors
      .map((f) => {
        const negW = Math.min(100, (Math.abs(f.lowImpact) / maxAbs) * 100);
        const posW = Math.min(100, (Math.abs(f.highImpact) / maxAbs) * 100);
        return `
          <div class="tornado-item">
            <div class="tornado-head">
              <span class="tornado-title">${f.name}</span>
              <span class="tornado-cat">${f.category}</span>
            </div>
            <div class="tornado-bar-wrap">
              <div class="tornado-left">
                <div class="tornado-neg" style="width:${negW}%">${f.lowImpact}pct</div>
              </div>
              <div class="tornado-axis"></div>
              <div class="tornado-right">
                <div class="tornado-pos" style="width:${posW}%">+${f.highImpact}pct</div>
              </div>
            </div>
            <div class="tornado-note">${f.note}</div>
          </div>
        `;
      })
      .join("");
  }

  // -------------------------
  // 启动初始化
  // -------------------------
  renderInspector(state.activeNode);
  renderDirections();
  renderAccelChart();
  initPresets();
  bindSimulatorEvents();
  updateSimulator();
  renderTornado();
})();
