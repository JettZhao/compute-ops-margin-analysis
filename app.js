// 交互逻辑、SVG 图表渲染与实时财务测算引擎

(function () {
  "use strict";

  const state = {
    activeNode: "supply_idle",
    activeCellKey: "investor__token",
    regime: "normal", // "normal" | "stress"
    tornadoMetric: "profit", // "profit" (万元/年) | "margin" (百分点 pct)
    ...BENCHMARK_DATA.meceMatrix.cells["investor__token"].config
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
  // 1.5 顶部 4 张 KPI 卡片点击展开公式与参数数据溯源审计抽屉
  // -------------------------
  let activeKpiAudit = null;

  function renderKpiAudit(kpiId) {
    const drawer = document.getElementById("kpiAuditDrawer");
    const buttons = document.querySelectorAll("#heroKpiGrid .kpi-clickable");

    if (!kpiId || activeKpiAudit === kpiId) {
      activeKpiAudit = null;
      drawer.classList.add("hidden");
      drawer.innerHTML = "";
      buttons.forEach((b) => {
        b.classList.remove("active");
        b.blur();
        const hint = b.querySelector(".kpi-click-hint");
        if (hint) hint.textContent = "查公式与溯源 ▾";
      });
      return;
    }

    const item = BENCHMARK_DATA.kpiAudits[kpiId];
    if (!item) return;
    activeKpiAudit = kpiId;

    buttons.forEach((b) => {
      const isMatch = b.dataset.kpi === kpiId;
      b.classList.toggle("active", isMatch);
      const hint = b.querySelector(".kpi-click-hint");
      if (hint) hint.textContent = isMatch ? "收起详情 ▴" : "查公式与溯源 ▾";
    });

    const tagClassMap = {
      sourced: "prov-sourced",
      estimated: "prov-estimated",
      target: "prov-target"
    };

    const rowsHtml = item.params
      .map((p) => {
        const refsHtml =
          p.sourceRefs && p.sourceRefs.length
            ? `<div class="source-ref-list">${p.sourceRefs
                .map(
                  (r) =>
                    `<a class="source-ref-link" href="${r.url}" target="_blank" rel="noopener noreferrer">↗ ${r.label}</a>`
                )
                .join("")}</div>`
            : "";
        return `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td style="white-space:nowrap;font-weight:700;">${p.value}</td>
        <td><span class="prov-badge ${tagClassMap[p.tagType]}">${p.tagLabel}</span></td>
        <td style="color:var(--text-muted);">
          <div>${p.source}</div>
          ${refsHtml}
        </td>
      </tr>
    `;
      })
      .join("");

    drawer.innerHTML = `
      <div class="audit-header">
        <div>
          <h3>${item.title} · 毛利计算公式与参数溯源审计</h3>
          <div class="audit-unit-base">${item.unitBase}</div>
        </div>
        <div class="audit-header-actions">
          <span class="formula-tag tag-gross">总额法 ${item.grossRange}</span>
          <span class="formula-tag tag-net">净额法 ${item.netRange}</span>
          <button type="button" class="audit-close-btn" id="closeAuditBtn">收起 ✕</button>
        </div>
      </div>

      <div class="audit-formulas">
        <div class="audit-formula-box">${item.grossFormula}</div>
        <div class="audit-formula-box">${item.netFormula}</div>
      </div>

      <div class="audit-caveat">${item.caveat}</div>

      <div class="audit-legend">
        <strong>参数可信度属性标注：</strong>
        <span class="prov-badge prov-sourced">有数据来源</span><span>市场公开报价 / 上市财报 / 基准测试</span>
        <span class="prov-badge prov-estimated">行业预估</span><span>一级市场与运维工程经验值</span>
        <span class="prov-badge prov-target">需努力做到</span><span>决定毛利能否达标的核心运营目标</span>
      </div>

      <div class="audit-table-wrap">
        <table class="audit-table">
          <thead>
            <tr>
              <th>计算参数</th>
              <th>代入基准值</th>
              <th>数据属性</th>
              <th>数据来源 / 预估依据 / 运营达成要求</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    drawer.classList.remove("hidden");
    enhanceGlossary(drawer);
    document.getElementById("closeAuditBtn").addEventListener("click", () => renderKpiAudit(null));
  }

  document.querySelectorAll("#heroKpiGrid .kpi-clickable").forEach((btn) => {
    btn.addEventListener("click", () => renderKpiAudit(btn.dataset.kpi));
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
    enhanceGlossary(el);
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
  // 3. MECE 3×2 六大商业组合矩阵与对比表（与 Section 05 A1–C2 严格一致）
  // -------------------------
  function renderDirections() {
    const grid = document.getElementById("directionsGrid");
    const tbody = document.getElementById("directionsTableBody");
    const byId = Object.fromEntries(BENCHMARK_DATA.directions.map((d) => [d.id, d]));
    const m = BENCHMARK_DATA.meceMatrix;

    let html = `<div class="mece-corner">算力供给来源 \\ 下游变现路径</div>`;
    m.cols.forEach((c) => {
      html += `<div class="mece-col-head"><strong>${c.label}</strong><span>${c.sub}</span></div>`;
    });

    m.rows.forEach((r) => {
      html += `<div class="mece-row-head"><strong>${r.code}. ${r.label}</strong><span>${r.sub}</span></div>`;
      m.cols.forEach((c) => {
        const d = byId[`${r.id}__${c.id}`];
        html += `
          <div class="dir-card ${d.recommended ? "dir-card-rec" : ""}" style="--dir-color:${d.color};">
            <div class="dir-card-top">
              <span class="dir-badge">${d.badge}</span>
              ${d.recommended ? `<span class="dir-rec-pill">核心推荐</span>` : ""}
            </div>
            <h3 class="dir-name">${d.name}</h3>
            <div class="dir-dual-margins">
              <div class="dir-margin-pill">
                <span>总额法</span>
                <strong>${d.grossMarginGross}</strong>
              </div>
              <div class="dir-margin-pill">
                <span>净额法</span>
                <strong style="color:var(--text);">${d.grossMarginNet}</strong>
              </div>
            </div>
            <div class="dir-meta-line"><strong>杠杆：</strong>${d.keyLever}</div>
            <div class="dir-meta-line dir-killer"><strong>杀手：</strong>${d.marginKiller}</div>
            <button type="button" class="dir-sim-link" data-sim-cell="${d.id}">代入模拟器验证 ${d.code} ↘</button>
          </div>
        `;
      });
    });

    grid.innerHTML = html;

    grid.querySelectorAll(".dir-sim-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyMeceCell(btn.dataset.simCell, "normal");
        document.getElementById("simulator").scrollIntoView({ behavior: "smooth" });
      });
    });

    tbody.innerHTML = BENCHMARK_DATA.directions
      .map(
        (d) => `
      <tr>
        <td><strong style="color:${d.color};">${d.code} · ${d.name}</strong></td>
        <td>${d.supply}</td>
        <td>${d.billing}</td>
        <td style="white-space:nowrap;"><strong>${d.grossMarginGross}</strong></td>
        <td style="white-space:nowrap;">${d.grossMarginNet}</td>
        <td>${d.capexIntensity}<br><span style="color:var(--text-dim);font-size:11.5px;">${d.investorPayback}</span></td>
        <td>${d.keyLever}</td>
        <td>${d.marginKiller}</td>
      </tr>
    `
      )
      .join("");
  }

  // -------------------------
  // 3.5 渲染 1,500 万投资节点多卡型配置对比表（H200 / H20 / 昇腾 910B·910C / 4090）
  // -------------------------
  function renderInvestorHardwareTable() {
    const tbody = document.getElementById("investorHwTableBody");
    if (!tbody) return;
    tbody.innerHTML = Object.entries(BENCHMARK_DATA.hardwareSpecs)
      .map(([hwKey, spec]) => {
        const servers = Math.max(1, Math.round((1500 * spec.capexRatioHardware) / spec.serverPriceWan));
        const cards = servers * spec.cardsPerServer;
        return `
          <tr data-hw="${hwKey}" title="点击加载该卡型到模拟器测算">
            <td style="white-space:nowrap;"><strong>${spec.shortName}</strong><br><span style="color:var(--text-dim);font-size:11px;">约 ¥${spec.serverPriceWan}万/台</span></td>
            <td style="white-space:nowrap;"><strong>${servers} 台 / ${cards} 卡</strong></td>
            <td style="color:var(--text-muted);">${spec.fitNote}<span class="hw-try-tag">去测算 ↘</span></td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("tr[data-hw]").forEach((tr) => {
      tr.addEventListener("click", () => {
        state.supplyMode = "investor";
        state.monetizationMode = "token";
        state.hardware = tr.dataset.hw;
        state.investmentWan = 1500;
        const matched = BENCHMARK_DATA.meceMatrix.cells["investor__token"];
        if (matched) {
          document.getElementById("presetDesc").textContent = `${matched.desc}（已切换为 ${BENCHMARK_DATA.hardwareSpecs[state.hardware].shortName} 集群）`;
        }
        updateSimulator();
        document.getElementById("simulator").scrollIntoView({ behavior: "smooth" });
      });
    });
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

    // H20 单卡闲时有效拿卡 + 调度带宽 ≈ ¥4.8/hr 总直接成本
    // 1.0x 开源 SGLang/vLLM FP8 生产基线 460 tok/s = 1.656M tok/hr，批发均价 ¥5.2/M → 1.0x = ¥8.61/hr
    // 0.7x 代表未量化朴素 BF16 部署（~320 tok/s → ¥6.03/hr，低于弹性卡时价 ¥7.5）
    // 1.35x–1.50x 代表自研全局Prefix缓存+PD动态配比+异构驯化（追平大厂原厂自研水平）
    const costPerHr = 4.8;
    const baseRev = 8.61;
    const points = [
      { mult: 0.7, label: "0.7x 朴素" },
      { mult: 1.0, label: "1.0x 开源" },
      { mult: 1.2, label: "1.20x" },
      { mult: 1.35, label: "1.35x 追平原厂" },
      { mult: 1.5, label: "1.50x 高缓存" },
      { mult: 1.7, label: "1.70x 极限" }
    ].map((pt) => {
      const rev = +(baseRev * pt.mult).toFixed(2);
      const gm = +(((rev - costPerHr) / rev) * 100).toFixed(1);
      return { ...pt, rev, gm };
    });

    const W = 540;
    const H = 240;
    const padL = 46;
    const padR = 46;
    const padT = 26;
    const padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxRev = 16;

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
        <rect x="${cx - barW / 2}" y="${by}" width="${barW}" height="${barH}" rx="5" fill="${p.mult >= 1.3 ? "#10b981" : p.mult < 1.0 ? "#64748b" : "#38bdf8"}" opacity="0.84"/>
        <text x="${cx}" y="${Math.min(padT + plotH - 6, by + 16)}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">¥${p.rev}</text>
        <text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="10" font-weight="600" fill="${mutedCol}">${p.label}</text>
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
        ${[0, 5, 10, 15]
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
      const millionTokensPerCardHr = (spec.baseTokensPerCardSec * cfg.accelMultiplier * 3600) / 1e6;
      revenuePerCardHour = millionTokensPerCardHr * cfg.tokenPricePerM;
    } else if (cfg.monetizationMode === "maas") {
      const millionTokensPerCardHr = (spec.baseTokensPerCardSec * cfg.accelMultiplier * 3600) / 1e6;
      // 扣除免费体验金/渠道返点折让后的净实现零售单价
      const netRealizedPrice = (cfg.maasPricePerM || 7.2) * (1 - (cfg.maasCacRatio || 0) / 100);
      revenuePerCardHour = millionTokensPerCardHr * netRealizedPrice;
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

    // 一次性接入与机房实施交付成本（专线网关、OS/驱动标准化、IB/CANN调优、实施人天差旅）
    // 按典型合同/留存周期摊入年度营业成本 COGS（闲时按 1.5 年摊销，投资人代运营按 3 年，自购按 5 年）
    const amortYears = cfg.supplyMode === "idle" ? 1.5 : cfg.supplyMode === "investor" ? 3.0 : 5.0;
    const annualOnboardingWan = (cfg.onboardingCostWan != null ? cfg.onboardingCostWan : 20) / amortYears;

    // 运营方直接交付运维与跨网带宽成本（万元/年）
    // 中小B MaaS 公网流式出口与工单支持比大厂专线更高
    const bandwidthRatio =
      cfg.monetizationMode === "maas"
        ? cfg.supplyMode === "idle"
          ? 0.085
          : 0.062
        : cfg.supplyMode === "idle"
        ? 0.055
        : 0.032;
    const opsFixedPerServer = cfg.monetizationMode === "gpu_hour" ? 1.1 : cfg.monetizationMode === "maas" ? 2.4 : 1.8;
    const operatorDirectOpsWan = poolGrossRevenueWan * bandwidthRatio + numServers * opsFixedPerServer;
    const operatorTotalDeliveryWan = operatorDirectOpsWan + annualOnboardingWan;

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
        operatorCogsWan = supplyPayoutWan + operatorTotalDeliveryWan;
      } else {
        recognizedRevenueWan = opFeeShareWan;
        operatorCogsWan = operatorTotalDeliveryWan;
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
        operatorCogsWan = supplyPayoutWan + operatorTotalDeliveryWan;
      } else {
        recognizedRevenueWan = Math.max(0, poolGrossRevenueWan - supplyPayoutWan);
        operatorCogsWan = operatorTotalDeliveryWan;
      }
    } else {
      // 对照组：运营商自购重资产
      recognizedRevenueWan = poolGrossRevenueWan;
      supplyPayoutWan = annualDepreciationWan + idcOpexWan;
      operatorCogsWan = annualDepreciationWan + idcOpexWan + operatorTotalDeliveryWan;
      investorNetCashflowWan = poolGrossRevenueWan - idcOpexWan - operatorTotalDeliveryWan;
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
      annualOnboardingWan,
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
      items.push({ label: "运维与带宽", val: -res.operatorDirectOpsWan, type: "delta", color: "#f59e0b" });
      if (res.annualOnboardingWan > 0.4) {
        items.push({ label: "接入实施摊销", val: -res.annualOnboardingWan, type: "delta", color: "#a78bfa" });
      }
      items.push({ label: "运营方毛利", val: res.grossProfitWan, type: "final", color: res.grossProfitWan >= 0 ? "#10b981" : "#f43f5e" });
    } else if (state.supplyMode === "self") {
      items.push({ label: "年度总营收", val: res.recognizedRevenueWan, type: "total", color: "#38bdf8" });
      items.push({ label: "硬件折旧", val: -res.annualDepreciationWan, type: "delta", color: "#f43f5e" });
      items.push({ label: "电力与机柜", val: -res.idcOpexWan, type: "delta", color: "#f59e0b" });
      items.push({ label: "运维与实施", val: -(res.operatorDirectOpsWan + res.annualOnboardingWan), type: "delta", color: "#a78bfa" });
      items.push({ label: "综合毛利", val: res.grossProfitWan, type: "final", color: res.grossProfitWan >= 0 ? "#10b981" : "#f43f5e" });
    } else {
      const payoutLabel = state.supplyMode === "investor" ? "资金方分成" : "闲时算力采购";
      items.push({ label: "年度总流水", val: res.recognizedRevenueWan, type: "total", color: "#38bdf8" });
      items.push({ label: payoutLabel, val: -res.supplyPayoutWan, type: "delta", color: "#f43f5e" });
      items.push({ label: "运维与带宽", val: -res.operatorDirectOpsWan, type: "delta", color: "#f59e0b" });
      if (res.annualOnboardingWan > 0.4) {
        items.push({ label: "接入实施摊销", val: -res.annualOnboardingWan, type: "delta", color: "#a78bfa" });
      }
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
    const titleEl = document.getElementById("heatmapTitle");
    const legendEl = document.getElementById("heatmapLegendNote");
    const utils = [50, 65, 78, 88];
    const usesAccel = state.monetizationMode === "token" || state.monetizationMode === "maas";

    let colProp = "accelMultiplier";
    let colTitle = "推理调优倍率";
    let cols = [0.75, 1.0, 1.2, 1.4, 1.6];
    let fmtCol = (c) => `${c.toFixed(2)}x`;
    let tolCol = 0.11;

    if (!usesAccel) {
      if (state.supplyMode === "idle") {
        colProp = "idleBuyRatio";
        colTitle = "闲时拿卡折扣";
        cols = [38, 45, 52, 60, 68];
        fmtCol = (c) => `${c}%`;
        tolCol = 3.5;
      } else if (state.supplyMode === "investor") {
        colProp = "operatorShare";
        colTitle = "运营方分成比例";
        cols = [20, 25, 30, 35, 40];
        fmtCol = (c) => `${c}%`;
        tolCol = 2.5;
      } else {
        colProp = "cardPriceDiscount";
        colTitle = "卡时售价系数";
        cols = [75, 85, 95, 105, 115];
        fmtCol = (c) => `${c}%`;
        tolCol = 5;
      }
    }

    if (titleEl) {
      titleEl.textContent = `双变量交叉沙盘：集群利用率 × ${colTitle}`;
    }
    if (legendEl) {
      legendEl.textContent =
        state.supplyMode === "investor"
          ? "上行：平台年毛利(毛利率) · 下行：投资人回本周期｜绿=双赢区(回本≤38月) · 点击格子可代入"
          : "上行：运营方年毛利额 · 下行：综合毛利率｜绿=高毛利健康区(≥35%) · 点击格子可代入";
    }

    let html = `<table class="heatmap-table"><thead><tr><th>利用率 \\ ${colTitle}</th>`;
    cols.forEach((c) => (html += `<th>${fmtCol(c)}</th>`));
    html += `</tr></thead><tbody>`;

    utils.forEach((u) => {
      html += `<tr><th>${u}%</th>`;
      cols.forEach((c) => {
        const simCfg = { ...state, utilization: u, [colProp]: c };
        const r = computeEconomics(simCfg);
        const gm = r.grossMarginPct;
        const gp = r.grossProfitWan;
        const pb = r.paybackMonths;
        const isCurrent = Math.abs(u - state.utilization) <= 5 && Math.abs(c - state[colProp]) <= tolCol;

        let styleStr = "";
        let subLine = "";

        if (state.supplyMode === "investor") {
          const pbTxt = !Number.isFinite(pb) || pb > 120 ? "回本>10年" : `回本${pb.toFixed(0)}月`;
          subLine = `${gm.toFixed(1)}% · ${pbTxt}`;
          if (gp >= 100 && pb <= 38) {
            styleStr = "background:rgba(16,185,129,0.22);color:var(--emerald);";
          } else if (gp > 30 && pb <= 55) {
            styleStr = "background:rgba(56,189,248,0.16);color:var(--cyan);";
          } else if (gp > 0) {
            styleStr = "background:rgba(245,158,11,0.18);color:var(--amber);";
          } else {
            styleStr = "background:rgba(244,63,94,0.22);color:var(--rose);";
          }
        } else {
          subLine = `毛利率 ${gm.toFixed(1)}%`;
          styleStr = heatColor(gm);
        }

        const gpSign = gp >= 0 ? "+" : "";
        html += `
          <td class="heatmap-cell ${isCurrent ? "current" : ""}" data-u="${u}" data-c="${c}" style="${styleStr}" title="点击将利用率设为 ${u}%、${colTitle}设为 ${fmtCol(c)}">
            <div class="hm-main">${gpSign}${gp.toFixed(0)}万/年</div>
            <div class="hm-sub">${subLine}</div>
          </td>
        `;
      });
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    wrap.innerHTML = html;

    wrap.querySelectorAll(".heatmap-cell").forEach((td) => {
      td.addEventListener("click", () => {
        state.utilization = Number(td.dataset.u);
        state[colProp] = Number(td.dataset.c);
        updateSimulator();
      });
    });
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
    const isMaas = state.monetizationMode === "maas";
    const usesAccel = isToken || isMaas;
    document.getElementById("accelControlWrap").classList.toggle("hidden", !usesAccel);
    document.getElementById("tokenPriceWrap").classList.toggle("hidden", !isToken);
    document.getElementById("maasPriceWrap").classList.toggle("hidden", !isMaas);
    document.getElementById("maasCacWrap").classList.toggle("hidden", !isMaas);
    document.getElementById("cardDiscountWrap").classList.toggle("hidden", usesAccel);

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
    document.getElementById("maasPriceSlider").value = state.maasPricePerM;
    document.getElementById("maasCacSlider").value = state.maasCacRatio;
    document.getElementById("cardDiscountSlider").value = state.cardPriceDiscount;
    document.getElementById("operatorShareSlider").value = state.operatorShare;
    document.getElementById("idleBuySlider").value = state.idleBuyRatio;
    document.getElementById("elecSlider").value = state.electricityPrice;
    document.getElementById("onboardingSlider").value = state.onboardingCostWan;

    document.getElementById("investmentVal").textContent = `${state.investmentWan.toLocaleString()} 万元`;
    document.getElementById("utilVal").textContent = `${state.utilization}%`;
    document.getElementById("accelVal").textContent = `${Number(state.accelMultiplier).toFixed(2)}x`;
    document.getElementById("tokenPriceVal").textContent = `¥${Number(state.tokenPricePerM).toFixed(1)} / 百万`;
    document.getElementById("maasPriceVal").textContent = `¥${Number(state.maasPricePerM).toFixed(1)} / 百万`;
    document.getElementById("maasCacVal").textContent = `${state.maasCacRatio}%`;
    document.getElementById("cardDiscountVal").textContent = `${state.cardPriceDiscount}%`;
    document.getElementById("operatorShareVal").textContent = `${state.operatorShare}%`;
    document.getElementById("idleBuyVal").textContent = `${state.idleBuyRatio}%`;
    document.getElementById("elecVal").textContent = `¥${Number(state.electricityPrice).toFixed(2)} / 度`;
    document.getElementById("onboardingVal").textContent = `${state.onboardingCostWan} 万元`;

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

    syncMeceMatrixHighlight();
    renderWaterfall(res);
    renderHeatmap();
    renderDynamicTornado(res);
  }

  function applyMeceCell(cellKey, regime) {
    const cell = BENCHMARK_DATA.meceMatrix.cells[cellKey];
    if (!cell) return;
    state.activeCellKey = cellKey;
    state.regime = regime || state.regime;
    Object.assign(state, cell.config);

    if (state.regime === "stress") {
      state.utilization = 52;
      state.tokenPricePerM = +(Math.max(2.2, cell.config.tokenPricePerM * 0.65)).toFixed(1);
      state.maasPricePerM = +(Math.max(3.2, (cell.config.maasPricePerM || 7.2) * 0.65)).toFixed(1);
      state.maasCacRatio = Math.min(24, (cell.config.maasCacRatio || 12) + 8);
      state.cardPriceDiscount = Math.max(68, cell.config.cardPriceDiscount - 18);
      state.accelMultiplier =
        cell.config.monetizationMode !== "gpu_hour" ? Math.min(cell.config.accelMultiplier, 1.05) : 1.0;
      state.idleBuyRatio = Math.min(72, cell.config.idleBuyRatio + 10);
      state.electricityPrice = 0.78;
    }

    const stressTag =
      state.regime === "stress"
        ? " 【已叠加极端压力工况：利用率降至 52% · 价格战折价 -30% · 加速受限 · 高电价】"
        : "";
    document.getElementById("presetDesc").textContent = cell.desc + stressTag;
    updateSimulator();
  }

  function syncMeceMatrixHighlight() {
    const currentKey = `${state.supplyMode}__${state.monetizationMode}`;
    state.activeCellKey = currentKey;
    document.querySelectorAll("#meceMatrixGrid .mece-cell").forEach((el) => {
      el.classList.toggle("active", el.dataset.cell === currentKey);
    });
    document.querySelectorAll("#regimeGroup button").forEach((b) => {
      b.classList.toggle("active", b.dataset.regime === state.regime);
    });
  }

  function initMeceMatrix() {
    const grid = document.getElementById("meceMatrixGrid");
    const m = BENCHMARK_DATA.meceMatrix;

    let html = `<div class="mece-corner">供给来源 \\ 变现路径</div>`;
    m.cols.forEach((c) => {
      html += `<div class="mece-col-head"><strong>${c.label}</strong><span>${c.sub}</span></div>`;
    });

    m.rows.forEach((r) => {
      html += `<div class="mece-row-head"><strong>${r.code}. ${r.label}</strong><span>${r.sub}</span></div>`;
      m.cols.forEach((c) => {
        const key = `${r.id}__${c.id}`;
        const cell = m.cells[key];
        html += `
          <button type="button" class="mece-cell ${key === state.activeCellKey ? "active" : ""}" data-cell="${key}">
            <div class="mece-cell-top">
              <span class="mece-cell-code">${cell.code}</span>
              <span class="mece-cell-title">${cell.title}</span>
            </div>
            <div class="mece-cell-tag">${cell.tagline}</div>
          </button>
        `;
      });
    });

    grid.innerHTML = html;
    document.getElementById("presetDesc").textContent = m.cells[state.activeCellKey].desc;

    grid.querySelectorAll(".mece-cell").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyMeceCell(btn.dataset.cell, state.regime);
      });
    });

    document.querySelectorAll("#regimeGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyMeceCell(`${state.supplyMode}__${state.monetizationMode}`, btn.dataset.regime);
      });
    });
  }

  function bindSimulatorEvents() {
    document.querySelectorAll("#supplyModeGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.supplyMode = btn.dataset.val;
        const matched = BENCHMARK_DATA.meceMatrix.cells[`${state.supplyMode}__${state.monetizationMode}`];
        if (matched) document.getElementById("presetDesc").textContent = matched.desc;
        updateSimulator();
      });
    });

    document.querySelectorAll("#monetizationModeGroup button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.monetizationMode = btn.dataset.val;
        const matched = BENCHMARK_DATA.meceMatrix.cells[`${state.supplyMode}__${state.monetizationMode}`];
        if (matched) document.getElementById("presetDesc").textContent = matched.desc;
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
      ["maasPriceSlider", "maasPricePerM", Number],
      ["maasCacSlider", "maasCacRatio", Number],
      ["cardDiscountSlider", "cardPriceDiscount", Number],
      ["operatorShareSlider", "operatorShare", Number],
      ["idleBuySlider", "idleBuyRatio", Number],
      ["elecSlider", "electricityPrice", Number],
      ["onboardingSlider", "onboardingCostWan", Number]
    ];

    sliderMap.forEach(([id, prop, cast]) => {
      document.getElementById(id).addEventListener("input", (e) => {
        state[prop] = cast(e.target.value);
        updateSimulator();
      });
    });
  }

  // -------------------------
  // 8. 动态敏感性龙卷风图（严格与全链路 01–06 环节一一对齐，支持“年毛利额万元”与“毛利率pct”双视角）
  // -------------------------
  function renderDynamicTornado(baseRes) {
    const box = document.getElementById("tornadoChart");
    const badge = document.getElementById("tornadoBaseBadge");
    const explainer = document.getElementById("tornadoExplainer");
    const baseGm = baseRes.grossMarginPct;
    const baseGp = baseRes.grossProfitWan;
    const isProfit = state.tornadoMetric === "profit";

    const modeLabel =
      state.supplyMode === "self"
        ? "自购重资产"
        : state.accountingMethod === "gross"
        ? "总额法"
        : "净额法";

    const activeCell = BENCHMARK_DATA.meceMatrix.cells[`${state.supplyMode}__${state.monetizationMode}`];
    const cellLabel = activeCell ? `${activeCell.code} ${activeCell.title}` : "自定义场景";
    const capitalOwnerNote =
      state.supplyMode === "investor"
        ? `投资人出资 ${baseRes.actualInvestmentWan}万（平台硬件CapEx=¥0，仅垫一次性实施 ${state.onboardingCostWan}万）`
        : state.supplyMode === "idle"
        ? `等效 ${baseRes.actualInvestmentWan}万闲时算力规模（平台硬件CapEx=¥0，原机房出资）`
        : `运营方自有资金投入 ${baseRes.actualInvestmentWan}万（表内折旧 ${baseRes.annualDepreciationWan.toFixed(0)}万/年）`;

    const denomExplain =
      state.supplyMode === "self"
        ? `分母（年度总营收）= ${baseRes.totalCards}卡 × 8760h × ${state.utilization}%利用率 × 96%有效率 × ¥${baseRes.revenuePerCardHour.toFixed(2)}/时 = ${baseRes.recognizedRevenueWan.toFixed(0)}万`
        : state.accountingMethod === "gross"
        ? `分母（总额法全流水）= ${baseRes.totalCards}卡 × 8760h × ${state.utilization}%利用率 × ${state.supplyMode === "idle" ? "93%" : "96%"}有效率 × ¥${baseRes.revenuePerCardHour.toFixed(2)}/时 = ${baseRes.recognizedRevenueWan.toFixed(0)}万`
        : `分母（净额法平台留存）= 总流水 ${baseRes.poolGrossRevenueWan.toFixed(0)}万 − 算力分成/采购 ${baseRes.supplyPayoutWan.toFixed(0)}万 = ${baseRes.recognizedRevenueWan.toFixed(0)}万`;

    const numerExplain =
      state.supplyMode === "self"
        ? `分子（年毛利额）= ${baseRes.recognizedRevenueWan.toFixed(0)}万 − 折旧${baseRes.annualDepreciationWan.toFixed(0)}万 − 电柜${baseRes.idcOpexWan.toFixed(0)}万 − 运维${baseRes.operatorDirectOpsWan.toFixed(0)}万 − 实施摊销${baseRes.annualOnboardingWan.toFixed(1)}万 = ${baseGp.toFixed(0)}万`
        : state.accountingMethod === "gross"
        ? `分子（年毛利额）= ${baseRes.recognizedRevenueWan.toFixed(0)}万 − ${state.supplyMode === "investor" ? "资金方分成" : "闲时拿卡"}${baseRes.supplyPayoutWan.toFixed(0)}万 − 运维带宽${baseRes.operatorDirectOpsWan.toFixed(0)}万 − 实施摊销${baseRes.annualOnboardingWan.toFixed(1)}万 = ${baseGp.toFixed(0)}万`
        : `分子（年毛利额）= 平台留存${baseRes.recognizedRevenueWan.toFixed(0)}万 − 运维带宽${baseRes.operatorDirectOpsWan.toFixed(0)}万 − 实施摊销${baseRes.annualOnboardingWan.toFixed(1)}万 = ${baseGp.toFixed(0)}万`;

    badge.textContent = isProfit
      ? `当前基准年毛利额：${baseGp.toFixed(0)} 万元/年（毛利率 ${baseGm.toFixed(1)}% · ${modeLabel}）`
      : `当前基准毛利率：${baseGm.toFixed(1)}%（年毛利额 ${baseGp.toFixed(0)} 万 · ${modeLabel}）`;

    const investorNote =
      state.supplyMode === "investor" && state.accountingMethod === "gross" && !isProfit
        ? `<div style="color:var(--amber);"><strong>关键洞见（为何代运营总额法下内部技术条看着短？）：</strong>按固定 30/70 比例分润时，推理加速与利用率翻倍会把<strong>平台绝对毛利额翻倍（+70万~+150万/年）并把投资人回本砍半</strong>，但因为 70% 增量按比例分给资金方，<strong>毛利率百分比</strong>反而变化很小！建议切回<strong>「看年毛利额（Δ 万元）」</strong>才能真实衡量内部技术/运营团队的产出权重。</div>`
        : "";

    explainer.innerHTML = `
      <div>
        <strong>当前联动基准（${cellLabel} · ${baseRes.spec.shortName} ${baseRes.numServers}台/${baseRes.totalCards}卡）：</strong>${capitalOwnerNote}
      </div>
      <div class="method-formula">
        <strong>毛利分母与分子验算：</strong>
        <code>${denomExplain}</code> ； <code>${numerExplain}</code> → <strong>${baseGp.toFixed(0)} ÷ ${baseRes.recognizedRevenueWan.toFixed(0)} = ${baseGm.toFixed(1)}%</strong>
      </div>
      <div>
        <strong>全链路 1 对 1 对齐（01–06 环节）：</strong>每条龙卷风均对应下方作战台的一个完整环节，并标注<span class="ctrl-badge ctrl-internal" style="margin:0 4px;">内部强可控</span>与<span class="ctrl-badge ctrl-external" style="margin:0 4px;">内外博弈</span>；点击任意条直接跳转对应环节抓手。
      </div>
      ${investorNote}
    `;
    enhanceGlossary(explainer);

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const tests = [];

    // Helper: pick metric value from a computeEconomics result
    const pickVal = (r) => (isProfit ? r.grossProfitWan : r.grossMarginPct);

    // -----------------------------------------
    // 环节 01：算力建池、商务与机房接入（拿卡成本/分成 + 一次性接入实施人天）
    // -----------------------------------------
    if (state.supplyMode === "idle") {
      const highBuy = clamp(state.idleBuyRatio + 15, 30, 78);
      const lowBuy = clamp(state.idleBuyRatio - 12, 30, 78);
      const lowR = computeEconomics({
        ...state,
        idleBuyRatio: highBuy,
        onboardingCostWan: Math.min(60, state.onboardingCostWan * 1.8)
      });
      const highR = computeEconomics({
        ...state,
        idleBuyRatio: lowBuy,
        onboardingCostWan: Math.max(0, Math.round(state.onboardingCostWan * 0.3))
      });
      tests.push({
        stageId: "sourcing",
        step: "01",
        name: "算力建池、商务与机房接入（闲时拿卡折扣 · 一次性接入人天）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `${state.idleBuyRatio}%拿卡 · 实施${state.onboardingCostWan}万`,
        lowText: `拿卡${highBuy}% + 驻场实施翻倍`,
        highText: `拿卡${lowBuy}% + 一键并网降70%`,
        lowVal: pickVal(lowR),
        highVal: pickVal(highR)
      });
    } else if (state.supplyMode === "investor") {
      const lowShare = clamp(state.operatorShare - 8, 15, 45);
      const highShare = clamp(state.operatorShare + 8, 15, 45);
      const lowR = computeEconomics({
        ...state,
        operatorShare: lowShare,
        onboardingCostWan: Math.min(60, state.onboardingCostWan * 1.8)
      });
      const highR = computeEconomics({
        ...state,
        operatorShare: highShare,
        onboardingCostWan: Math.max(0, Math.round(state.onboardingCostWan * 0.3))
      });
      tests.push({
        stageId: "sourcing",
        step: "01",
        name: "算力建池、商务与机房接入（投资人分润 · 一次性实施人天）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `分润${state.operatorShare}% · 实施${state.onboardingCostWan}万`,
        lowText: `分成${lowShare}% + 驻场实施翻倍`,
        highText: `分成${highShare}% + 自动化实施降70%`,
        lowVal: pickVal(lowR),
        highVal: pickVal(highR)
      });
    } else {
      const lowR = computeEconomics({
        ...state,
        electricityPrice: 0.90,
        onboardingCostWan: Math.min(60, state.onboardingCostWan * 1.8)
      });
      const highR = computeEconomics({
        ...state,
        electricityPrice: 0.38,
        onboardingCostWan: Math.max(0, Math.round(state.onboardingCostWan * 0.3))
      });
      tests.push({
        stageId: "sourcing",
        step: "01",
        name: "算力建池、选址与机房接入（绿电电价 · 一次性实施人天）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `¥${Number(state.electricityPrice).toFixed(2)}/度 · 实施${state.onboardingCostWan}万`,
        lowText: "商电¥0.90 + 重驻场实施",
        highText: "绿电¥0.38 + 标准化实施",
        lowVal: pickVal(lowR),
        highVal: pickVal(highR)
      });
    }

    // -----------------------------------------
    // 环节 02：基建能效、网络与硬件质检（慢卡木桶剔除 + 权重本地缓存 + 出口带宽 + 功耗封顶）
    // -----------------------------------------
    const slowCardRes =
      state.monetizationMode === "token" || state.monetizationMode === "maas"
        ? computeEconomics({ ...state, accelMultiplier: clamp(+(state.accelMultiplier * 0.85).toFixed(2), 0.7, 1.8) })
        : computeEconomics({ ...state, utilization: clamp(state.utilization - 8, 35, 95) });
    const badBwPenaltyWan = baseRes.poolGrossRevenueWan * 0.03;
    const low02Gp = slowCardRes.grossProfitWan - badBwPenaltyWan;
    const low02Gm = slowCardRes.recognizedRevenueWan > 0 ? (low02Gp / slowCardRes.recognizedRevenueWan) * 100 : 0;

    const goodBwSavedWan =
      baseRes.poolGrossRevenueWan * 0.02 + baseRes.idcOpexWan * (state.supplyMode === "self" ? 0.15 : 0);
    const high02Gp = baseRes.grossProfitWan + goodBwSavedWan;
    const high02Gm = baseRes.recognizedRevenueWan > 0 ? (high02Gp / baseRes.recognizedRevenueWan) * 100 : 0;

    tests.push({
      stageId: "onboarding",
      step: "02",
      name: "基建能效、网络与硬件质检（慢卡剔除 · 权重缓存 · 出口带宽）",
      ctrlType: "internal",
      ctrlLabel: "内部强可控",
      baseText: "标准基线",
      lowText: "慢卡降速15% + 公网重复拉权重",
      highText: "慢卡清零 + 带宽集采压至≤2%",
      lowVal: isProfit ? low02Gp : low02Gm,
      highVal: isProfit ? high02Gp : high02Gm
    });

    // -----------------------------------------
    // 环节 03：弹性调度与利用率压榨（昼夜三波段混部 + 秒级冷启动预热）
    // -----------------------------------------
    const lowUtil = clamp(state.utilization - 22, 35, 95);
    const highUtil = clamp(state.utilization + 14, 35, 95);
    const low03R = computeEconomics({ ...state, utilization: lowUtil });
    const high03R = computeEconomics({ ...state, utilization: highUtil });
    tests.push({
      stageId: "scheduling",
      step: "03",
      name: "弹性调度与利用率压榨（昼夜 24h 混部 · 秒级冷启动预热）",
      ctrlType: "internal",
      ctrlLabel: "内部强可控",
      baseText: `利用率 ${state.utilization}%`,
      lowText: `夜间空转跌至 ${lowUtil}%`,
      highText: `三波段混部提至 ${highUtil}%`,
      lowVal: pickVal(low03R),
      highVal: pickVal(high03R)
    });

    // -----------------------------------------
    // 环节 04：推理加速与 Token 工厂（相对开源 SGLang/vLLM FP8 生产基线的工程调优增益）
    // -----------------------------------------
    if (state.monetizationMode === "token" || state.monetizationMode === "maas") {
      const lowAcc = clamp(+(state.accelMultiplier * 0.72).toFixed(2), 0.7, 1.8);
      const highAcc = clamp(+(state.accelMultiplier * 1.22).toFixed(2), 0.7, 1.8);
      const low04R = computeEconomics({ ...state, accelMultiplier: lowAcc });
      const high04R = computeEconomics({ ...state, accelMultiplier: highAcc });
      tests.push({
        stageId: "inference",
        step: "04",
        name: "推理加速与 Token 工厂（较开源基线调优追平原厂 · Prefix缓存 · PD配比）",
        ctrlType: "internal",
        ctrlLabel: "内部强可控",
        baseText: `开源基线 ${Number(state.accelMultiplier).toFixed(2)}x`,
        lowText: `退化至 ${lowAcc.toFixed(2)}x`,
        highText: `精益调优达 ${highAcc.toFixed(2)}x`,
        lowVal: pickVal(low04R),
        highVal: pickVal(high04R)
      });
    } else {
      const upgradeTokenR = computeEconomics({ ...state, monetizationMode: "token", accelMultiplier: 1.35 });
      tests.push({
        stageId: "inference",
        step: "04",
        name: "推理加速与 Token 工厂（从卖卡时升级为 1.35x 调优卖 Token）",
        ctrlType: "internal",
        ctrlLabel: "内部强可控",
        baseText: "纯卡时未启用",
        lowText: "维持纯卡时(无加速)",
        highText: "升级 1.35x 调优批发Token",
        lowVal: pickVal(baseRes),
        highVal: pickVal(upgradeTokenR)
      });
    }

    // -----------------------------------------
    // 环节 05：商业定价与客户经营（波峰溢价 · I/O比风控 · MaaS零售价与赠金CAC）
    // -----------------------------------------
    if (state.monetizationMode === "token") {
      const lowTok = clamp(+(state.tokenPricePerM * 0.72).toFixed(1), 2.0, 10.0);
      const highTok = clamp(+(state.tokenPricePerM * 1.25).toFixed(1), 2.0, 10.0);
      const low05R = computeEconomics({ ...state, tokenPricePerM: lowTok });
      const high05R = computeEconomics({ ...state, tokenPricePerM: highTok });
      tests.push({
        stageId: "commercial",
        step: "05",
        name: "商业定价与客户经营（波峰 Burst 溢价 · I/O 比与哑铃大客结构）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `¥${Number(state.tokenPricePerM).toFixed(1)}/百万`,
        lowText: `价格战/CoT亏损跌至 ¥${lowTok.toFixed(1)}`,
        highText: `波峰溢价+中小B提至 ¥${highTok.toFixed(1)}`,
        lowVal: pickVal(low05R),
        highVal: pickVal(high05R)
      });
    } else if (state.monetizationMode === "maas") {
      const lowP = clamp(+(state.maasPricePerM * 0.72).toFixed(1), 3.0, 14.0);
      const highP = clamp(+(state.maasPricePerM * 1.2).toFixed(1), 3.0, 14.0);
      const low05R = computeEconomics({ ...state, maasPricePerM: lowP, maasCacRatio: clamp(state.maasCacRatio + 8, 0, 25) });
      const high05R = computeEconomics({ ...state, maasPricePerM: highP, maasCacRatio: clamp(state.maasCacRatio - 6, 0, 25) });
      tests.push({
        stageId: "commercial",
        step: "05",
        name: "商业定价与客户经营（MaaS 零售定价权 · 获客赠金 CAC 控制）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `¥${Number(state.maasPricePerM).toFixed(1)} · 赠金${state.maasCacRatio}%`,
        lowText: `零售跌至¥${lowP.toFixed(1)}且赠金升至${clamp(state.maasCacRatio + 8, 0, 25)}%`,
        highText: `提价至¥${highP.toFixed(1)}且赠金压至${clamp(state.maasCacRatio - 6, 0, 25)}%`,
        lowVal: pickVal(low05R),
        highVal: pickVal(high05R)
      });
    } else {
      const lowDisc = clamp(state.cardPriceDiscount - 18, 60, 125);
      const highDisc = clamp(state.cardPriceDiscount + 15, 60, 125);
      const low05R = computeEconomics({ ...state, cardPriceDiscount: lowDisc });
      const high05R = computeEconomics({ ...state, cardPriceDiscount: highDisc });
      tests.push({
        stageId: "commercial",
        step: "05",
        name: "商业定价与客户经营（弹性卡时溢价 · 哑铃客户组合）",
        ctrlType: "external",
        ctrlLabel: "内外博弈",
        baseText: `${state.cardPriceDiscount}% 基准价`,
        lowText: `内卷打折至 ${lowDisc}%`,
        highText: `高优弹性溢价至 ${highDisc}%`,
        lowVal: pickVal(low05R),
        highVal: pickVal(high05R)
      });
    }

    // -----------------------------------------
    // 环节 06：SRE 人效、计费审计与漏水堵漏（AIOps 单人管卡 1500+ · 堵住 4% 计费漏损）
    // -----------------------------------------
    const leakLossWan = baseRes.poolGrossRevenueWan * 0.045 + baseRes.operatorDirectOpsWan * 0.45;
    const opsSaveWan = baseRes.poolGrossRevenueWan * 0.025 + baseRes.operatorDirectOpsWan * 0.35;
    const low06Gp = baseRes.grossProfitWan - leakLossWan;
    const high06Gp = baseRes.grossProfitWan + opsSaveWan;
    const low06Gm = baseRes.recognizedRevenueWan > 0 ? (low06Gp / baseRes.recognizedRevenueWan) * 100 : 0;
    const high06Gm = baseRes.recognizedRevenueWan > 0 ? (high06Gp / baseRes.recognizedRevenueWan) * 100 : 0;

    tests.push({
      stageId: "closure",
      step: "06",
      name: "SRE 人效与计费漏损闭环（AIOps 管卡 · 堵住流式/僵尸计费漏水）",
      ctrlType: "internal",
      ctrlLabel: "内部强可控",
      baseText: `运维 ${baseRes.operatorDirectOpsWan.toFixed(0)}万/年`,
      lowText: "驻场低效 + 4.5% 计费漏水",
      highText: "AIOps自愈 + 堵漏增收",
      lowVal: isProfit ? low06Gp : low06Gm,
      highVal: isProfit ? high06Gp : high06Gm
    });

    const baseVal = isProfit ? baseGp : baseGm;
    const unit = isProfit ? "万" : "pct";
    const valFmt = (v) => (isProfit ? `${v.toFixed(0)}万` : `${v.toFixed(1)}%`);
    const deltaFmt = (d) => `${d >= 0 ? "+" : ""}${isProfit ? d.toFixed(0) : d.toFixed(1)}${unit}`;

    const rows = tests
      .map((t) => {
        const dLow = +(t.lowVal - baseVal).toFixed(1);
        const dHigh = +(t.highVal - baseVal).toFixed(1);
        const neg = Math.min(0, dLow, dHigh);
        const pos = Math.max(0, dLow, dHigh);
        return { ...t, dLow, dHigh, neg, pos, span: Math.abs(neg) + Math.abs(pos) };
      })
      .sort((a, b) => b.span - a.span);

    const maxAbs = Math.max(isProfit ? 20 : 8, ...rows.map((r) => Math.max(Math.abs(r.neg), Math.abs(r.pos))));

    box.innerHTML = rows
      .map((r) => {
        const negW = r.neg < 0 ? Math.min(100, (Math.abs(r.neg) / maxAbs) * 100) : 0;
        const posW = r.pos > 0 ? Math.min(100, (Math.abs(r.pos) / maxAbs) * 100) : 0;
        const ctrlClass = r.ctrlType === "internal" ? "ctrl-internal" : "ctrl-external";
        return `
          <div class="tornado-item" data-jump-stage="${r.stageId}" title="点击查看环节 ${r.step} 的精细化运营抓手">
            <div class="tornado-head">
              <span class="tornado-title">
                <span class="tornado-stage-pill">环节 ${r.step}</span>${r.name}
              </span>
              <div class="tornado-meta-right">
                <span>当前：<strong>${r.baseText}</strong></span>
                <span class="ctrl-badge ${ctrlClass}">${r.ctrlLabel}</span>
                <span class="tornado-jump-hint">看抓手 ↘</span>
              </div>
            </div>
            <div class="tornado-bar-wrap">
              <div class="tornado-left">
                ${
                  negW > 0
                    ? `<div class="tornado-neg" style="width:${negW}%">${deltaFmt(r.neg)}</div>`
                    : `<span class="tornado-zero">0</span>`
                }
              </div>
              <div class="tornado-axis"></div>
              <div class="tornado-right">
                ${
                  posW > 0
                    ? `<div class="tornado-pos" style="width:${posW}%">${deltaFmt(r.pos)}</div>`
                    : `<span class="tornado-zero">0</span>`
                }
              </div>
            </div>
            <div class="tornado-calc-line">
              <span>悲观：${r.lowText} → <span class="neg-txt">${valFmt(r.lowVal)}</span>（${deltaFmt(r.dLow)}）</span>
              <span>乐观：${r.highText} → <span class="pos-txt">${valFmt(r.highVal)}</span>（${deltaFmt(r.dHigh)}）</span>
            </div>
          </div>
        `;
      })
      .join("");

    // 点击龙卷风任意一行，直接切换到下方全链路对应环节
    box.querySelectorAll(".tornado-item[data-jump-stage]").forEach((el) => {
      el.addEventListener("click", () => {
        activeOpsDomain = el.dataset.jumpStage;
        renderOpsPlaybook();
        document.querySelector(".ops-playbook-section").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    enhanceGlossary(box);
  }

  document.querySelectorAll("#tornadoMetricToggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tornadoMetric = btn.dataset.metric;
      document.querySelectorAll("#tornadoMetricToggle button").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderDynamicTornado(computeEconomics(state));
    });
  });

  // -------------------------
  // 9. 算力运营负责人 · 全链路 6 大环节精细化作战台渲染
  // -------------------------
  let activeOpsDomain = "sourcing";

  function renderOpsPlaybook() {
    const tabsEl = document.getElementById("opsDomainTabs");
    const bannerEl = document.getElementById("opsDomainBanner");
    const gridEl = document.getElementById("opsLeversGrid");
    const totalCount = BENCHMARK_DATA.opsDomains.reduce((acc, d) => acc + d.levers.length, 0);
    const totalBadge = document.getElementById("opsTotalBadge");
    if (totalBadge) {
      totalBadge.textContent = `全链路 ${BENCHMARK_DATA.opsDomains.length} 环节 · ${totalCount} 项微观抓手`;
    }

    const tabItems = [
      ...BENCHMARK_DATA.opsDomains.map((d) => ({
        id: d.id,
        step: d.step,
        label: d.name,
        count: d.levers.length
      })),
      { id: "all", step: "ALL", label: "全链路总览", count: totalCount }
    ];

    tabsEl.innerHTML = tabItems
      .map(
        (t, idx) =>
          `<button type="button" class="ops-tab-btn ${t.id === activeOpsDomain ? "active" : ""}" data-domain="${t.id}">
            <span class="ops-step-num">${t.step}</span>
            <span>${t.label}</span>
            <span class="ops-step-cnt">${t.count}项</span>
          </button>${idx < BENCHMARK_DATA.opsDomains.length - 1 ? `<span class="ops-chain-arrow" aria-hidden="true">→</span>` : ""}`
      )
      .join("");

    tabsEl.querySelectorAll(".ops-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeOpsDomain = btn.dataset.domain;
        renderOpsPlaybook();
      });
    });

    if (activeOpsDomain === "all") {
      bannerEl.innerHTML = `
        <div class="ops-banner-left">
          <strong>全链路 ${totalCount} 项精细化提毛利抓手总览</strong>
          <span style="color:var(--text-muted);">按真实业务流转顺序展开（6 → 4 → 5 → 7 → 4 → 3 项，推理加速与供给建池颗粒度最深）</span>
        </div>
        <div class="ops-banner-meta">
          <span class="pill pill-accent">高优切入序：推理加速 → 潮汐混部 → 供给结构 → 漏损审计</span>
        </div>
      `;
    } else {
      const dom = BENCHMARK_DATA.opsDomains.find((d) => d.id === activeOpsDomain);
      bannerEl.innerHTML = `
        <div class="ops-banner-left">
          <strong>环节 ${dom.step} · ${dom.name}（${dom.levers.length} 项拆解）</strong>
          <span style="color:var(--text-muted);">${dom.desc}</span>
        </div>
        <div class="ops-banner-meta">
          <span class="pill pill-muted">责任团队：${dom.owner}</span>
          <span class="pill pill-accent">环节毛利潜力 ${dom.totalLift}</span>
        </div>
      `;
    }

    const leversToShow =
      activeOpsDomain === "all"
        ? BENCHMARK_DATA.opsDomains.flatMap((d) => d.levers.map((l) => ({ ...l, domainName: `${d.step} ${d.name}` })))
        : BENCHMARK_DATA.opsDomains.find((d) => d.id === activeOpsDomain).levers;

    gridEl.innerHTML = leversToShow
      .map(
        (l) => `
      <article class="lever-card">
        <div class="lever-head">
          <div class="lever-title-wrap">
            <span class="lever-code">${l.code}</span>
            <h4 class="lever-title">${l.title}</h4>
          </div>
          <span class="lever-lift">${l.lift}</span>
        </div>
        <div class="lever-kpi-row">
          <span>核心 KPI：<strong>${l.kpi}</strong></span>
          <span>落地难度：<strong>${l.effort}</strong></span>
        </div>
        <div class="lever-detail">
          <span class="tag-leak">毛利漏损点：</span>${l.leak}
        </div>
        <div class="lever-detail">
          <span class="tag-act">精细化动作：</span>${l.action}
        </div>
      </article>
    `
      )
      .join("");
    enhanceGlossary(bannerEl);
    enhanceGlossary(gridEl);
  }

  // -------------------------
  // 10. 专业名词自动识别与悬浮解释引擎（支持静态文本 + 动态抽屉/面板）
  // -------------------------
  // 复用主词条给同义短语别名，保证全页各处“4–5折拿卡”等表述统一触发详细解释
  ["4–5折拿闲时卡", "4–5折拿卡", "4–5 折低价拿闲时卡"].forEach((alias) => {
    GLOSSARY_TERMS[alias] = GLOSSARY_TERMS["4–5 折拿闲时卡"];
  });
  ["平台运维带宽", "运维网关带宽", "运维公网带宽", "公网运维带宽", "平台运维与公网带宽"].forEach((alias) => {
    GLOSSARY_TERMS[alias] = GLOSSARY_TERMS["推理运维带宽"];
  });

  const glossaryKeys = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length);
  const escapeReg = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // 对纯英文缩写增加词边界，避免误命中普通英文单词片段；含中文或空格的术语直接匹配
  const termPattern = new RegExp(
    glossaryKeys
      .map((k) => (/^[A-Za-z0-9]+$/.test(k) ? `\\b${escapeReg(k)}\\b` : escapeReg(k)))
      .join("|"),
    "g"
  );

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "SVG", "OPTION", "SELECT", "INPUT", "TEXTAREA", "A"]);

  function enhanceGlossary(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        let p = node.parentElement;
        while (p && p !== root.parentElement) {
          if (SKIP_TAGS.has(p.tagName) || p.classList.contains("term-tip")) {
            return NodeFilter.FILTER_REJECT;
          }
          p = p.parentElement;
        }
        termPattern.lastIndex = 0;
        return termPattern.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) textNodes.push(cur);

    textNodes.forEach((tn) => {
      const text = tn.nodeValue;
      termPattern.lastIndex = 0;
      let lastIdx = 0;
      let match;
      const frag = document.createDocumentFragment();
      let replaced = false;

      while ((match = termPattern.exec(text)) !== null) {
        const matched = match[0];
        if (!GLOSSARY_TERMS[matched]) continue;
        replaced = true;
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        }
        const span = document.createElement("span");
        span.className = "term-tip";
        span.dataset.term = matched;
        span.textContent = matched;
        frag.appendChild(span);
        lastIdx = match.index + matched.length;
      }

      if (replaced) {
        if (lastIdx < text.length) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        }
        tn.parentNode.replaceChild(frag, tn);
      }
    });
  }

  const tooltipEl = document.getElementById("glossaryTooltip");

  function showGlossaryTooltip(target) {
    const term = target.dataset.term;
    const info = GLOSSARY_TERMS[term];
    if (!info) return;

    tooltipEl.classList.toggle("gt-wide", !!info.wide);
    tooltipEl.innerHTML = `
      <div class="gt-head">
        <span class="gt-term">${term}</span>
        <span class="gt-cat">${info.cat}</span>
      </div>
      <div class="gt-full">${info.full}</div>
      <div class="gt-def">${info.def}</div>
    `;
    tooltipEl.classList.remove("hidden");
    tooltipEl.setAttribute("aria-hidden", "false");

    const rect = target.getBoundingClientRect();
    const tw = tooltipEl.offsetWidth;
    const th = tooltipEl.offsetHeight;
    const margin = 10;

    let left = rect.left + rect.width / 2 - tw / 2;
    left = Math.max(margin, Math.min(window.innerWidth - tw - margin, left));

    let top = rect.top - th - 9;
    if (top < margin) {
      top = rect.bottom + 9;
    }

    tooltipEl.style.left = `${left}px`;
    tooltipEl.style.top = `${top}px`;
  }

  function hideGlossaryTooltip() {
    tooltipEl.classList.add("hidden");
    tooltipEl.setAttribute("aria-hidden", "true");
  }

  document.addEventListener("mouseover", (e) => {
    const tip = e.target.closest && e.target.closest(".term-tip");
    if (tip) {
      showGlossaryTooltip(tip);
    }
  });

  document.addEventListener("mouseout", (e) => {
    const tip = e.target.closest && e.target.closest(".term-tip");
    if (tip) {
      hideGlossaryTooltip();
    }
  });

  window.addEventListener("scroll", hideGlossaryTooltip, { passive: true });

  // -------------------------
  // 启动初始化
  // -------------------------
  renderInspector(state.activeNode);
  renderDirections();
  renderInvestorHardwareTable();
  renderAccelChart();
  initMeceMatrix();
  bindSimulatorEvents();
  updateSimulator();
  renderOpsPlaybook();
  enhanceGlossary(document.querySelector("main"));
})();
