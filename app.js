// 交互逻辑、SVG 图表渲染与实时财务测算引擎

(function () {
  "use strict";

  const state = {
    activeNode: "supply_idle",
    activeCellKey: "investor__token",
    regime: "normal", // "normal" | "stress"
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
      // 统一叠加压力测试冲击：利用率跌至 52%、Token 价打 65 折 / 卡时打 78 折、加速受限于 1.5x、电价升至 0.78、闲时拿卡成本升至 58%
      state.utilization = 52;
      state.tokenPricePerM = +(Math.max(2.2, cell.config.tokenPricePerM * 0.65)).toFixed(1);
      state.cardPriceDiscount = Math.max(68, cell.config.cardPriceDiscount - 18);
      state.accelMultiplier = cell.config.monetizationMode === "token" ? Math.min(cell.config.accelMultiplier, 1.5) : 1.0;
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
  // 8. 动态敏感性龙卷风图（直接由当前模拟器公式控制变量法实时算得）
  // -------------------------
  function renderDynamicTornado(baseRes) {
    const box = document.getElementById("tornadoChart");
    const badge = document.getElementById("tornadoBaseBadge");
    const baseGm = baseRes.grossMarginPct;
    const modeLabel =
      state.supplyMode === "self"
        ? "自购重资产"
        : state.accountingMethod === "gross"
        ? "总额法"
        : "净额法";
    badge.textContent = `当前基准毛利率：${baseGm.toFixed(1)}%（${modeLabel}）`;

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

    // 根据当前供给模式与变现方向，动态构造单变量测试集（每项含悲观/乐观参数与精准计算）
    const tests = [];

    if (state.monetizationMode === "token") {
      const lowAcc = clamp(+(state.accelMultiplier * 0.65).toFixed(1), 1.0, 3.2);
      const highAcc = clamp(+(state.accelMultiplier * 1.35).toFixed(1), 1.0, 3.2);
      tests.push({
        name: "自研推理加速吞吐倍率",
        category: "推理引擎",
        baseText: `${Number(state.accelMultiplier).toFixed(1)}x`,
        lowText: `${lowAcc.toFixed(1)}x`,
        highText: `${highAcc.toFixed(1)}x`,
        lowGm: computeEconomics({ ...state, accelMultiplier: lowAcc }).grossMarginPct,
        highGm: computeEconomics({ ...state, accelMultiplier: highAcc }).grossMarginPct
      });

      const lowTok = clamp(+(state.tokenPricePerM * 0.7).toFixed(1), 2.0, 10.0);
      const highTok = clamp(+(state.tokenPricePerM * 1.25).toFixed(1), 2.0, 10.0);
      tests.push({
        name: "Token 加权批发成交均价",
        category: "商业定价",
        baseText: `¥${Number(state.tokenPricePerM).toFixed(1)}/百万`,
        lowText: `¥${lowTok.toFixed(1)} (-30%)`,
        highText: `¥${highTok.toFixed(1)} (+25%)`,
        lowGm: computeEconomics({ ...state, tokenPricePerM: lowTok }).grossMarginPct,
        highGm: computeEconomics({ ...state, tokenPricePerM: highTok }).grossMarginPct
      });
    } else {
      const lowDisc = clamp(state.cardPriceDiscount - 18, 60, 125);
      const highDisc = clamp(state.cardPriceDiscount + 15, 60, 125);
      tests.push({
        name: "企业弹性 GPU 卡时售价系数",
        category: "商业定价",
        baseText: `${state.cardPriceDiscount}%`,
        lowText: `${lowDisc}%`,
        highText: `${highDisc}%`,
        lowGm: computeEconomics({ ...state, cardPriceDiscount: lowDisc }).grossMarginPct,
        highGm: computeEconomics({ ...state, cardPriceDiscount: highDisc }).grossMarginPct
      });
    }

    const lowUtil = clamp(state.utilization - 22, 35, 95);
    const highUtil = clamp(state.utilization + 14, 35, 95);
    tests.push({
      name: "集群综合利用率（昼夜混部与削峰）",
      category: "调度运营",
      baseText: `${state.utilization}%`,
      lowText: `${lowUtil}%`,
      highText: `${highUtil}%`,
      lowGm: computeEconomics({ ...state, utilization: lowUtil }).grossMarginPct,
      highGm: computeEconomics({ ...state, utilization: highUtil }).grossMarginPct
    });

    if (state.supplyMode === "idle") {
      const highBuy = clamp(state.idleBuyRatio + 16, 30, 78); // 采购价越高毛利越低
      const lowBuy = clamp(state.idleBuyRatio - 12, 30, 78);
      tests.push({
        name: "闲时算力采购折扣率（拿卡成本）",
        category: "供给采购",
        baseText: `${state.idleBuyRatio}%`,
        lowText: `涨至 ${highBuy}%`,
        highText: `压至 ${lowBuy}%`,
        lowGm: computeEconomics({ ...state, idleBuyRatio: highBuy }).grossMarginPct,
        highGm: computeEconomics({ ...state, idleBuyRatio: lowBuy }).grossMarginPct
      });
    } else if (state.supplyMode === "investor") {
      const lowShare = clamp(state.operatorShare - 8, 15, 45);
      const highShare = clamp(state.operatorShare + 10, 15, 45);
      tests.push({
        name: "代运营收益分成比例（合同条款）",
        category: "商务条款",
        baseText: `${state.operatorShare}%`,
        lowText: `降至 ${lowShare}%`,
        highText: `提至 ${highShare}%`,
        lowGm: computeEconomics({ ...state, operatorShare: lowShare }).grossMarginPct,
        highGm: computeEconomics({ ...state, operatorShare: highShare }).grossMarginPct
      });

      // 额外测算：若对投资人承诺刚性保底（按36月回本保底支付）在低谷时的风险冲击
      const lowUtilRes = computeEconomics({ ...state, utilization: lowUtil });
      const guaranteedPayout = lowUtilRes.actualInvestmentWan / 3 + lowUtilRes.idcOpexWan;
      const shockProfit = lowUtilRes.poolGrossRevenueWan - guaranteedPayout - lowUtilRes.operatorDirectOpsWan;
      const shockGm =
        lowUtilRes.recognizedRevenueWan > 0
          ? (shockProfit / lowUtilRes.recognizedRevenueWan) * 100
          : -40;
      tests.push({
        name: "投资人保底条款风险（纯分润 vs 刚性保底）",
        category: "致命风控",
        baseText: "纯收益分润",
        lowText: `签保底+利用率跌至${lowUtil}%`,
        highText: "坚持纯分润无保底",
        lowGm: clamp(shockGm, -60, baseGm),
        highGm: baseGm
      });
    }

    // 运维带宽与计费漏损（模拟将运维/带宽优化 -40% vs 失控 +60%）
    const opsSavedGm =
      baseRes.recognizedRevenueWan > 0
        ? ((baseRes.grossProfitWan + baseRes.operatorDirectOpsWan * 0.4) / baseRes.recognizedRevenueWan) * 100
        : baseGm;
    const opsLeakGm =
      baseRes.recognizedRevenueWan > 0
        ? ((baseRes.grossProfitWan - baseRes.operatorDirectOpsWan * 0.65) / baseRes.recognizedRevenueWan) * 100
        : baseGm;
    tests.push({
      name: "公网带宽、AIOps 人效与计费漏损控制",
      category: "SRE与审计",
      baseText: `${baseRes.operatorDirectOpsWan.toFixed(0)}万/年`,
      lowText: "失控 +65%",
      highText: "精益压缩 -40%",
      lowGm: opsLeakGm,
      highGm: opsSavedGm
    });

    if (state.supplyMode === "self") {
      tests.push({
        name: "机房综合电价（西部绿电 vs 东部商电）",
        category: "基建能耗",
        baseText: `¥${Number(state.electricityPrice).toFixed(2)}/度`,
        lowText: "¥0.92/度",
        highText: "¥0.38/度",
        lowGm: computeEconomics({ ...state, electricityPrice: 0.92 }).grossMarginPct,
        highGm: computeEconomics({ ...state, electricityPrice: 0.38 }).grossMarginPct
      });
    }

    // 计算 Δ pct 并按总影响跨度降序排列（形成严格龙卷风形状）
    const rows = tests
      .map((t) => {
        const dLow = +(t.lowGm - baseGm).toFixed(1);
        const dHigh = +(t.highGm - baseGm).toFixed(1);
        const neg = Math.min(0, dLow, dHigh);
        const pos = Math.max(0, dLow, dHigh);
        return { ...t, dLow, dHigh, neg, pos, span: Math.abs(neg) + Math.abs(pos) };
      })
      .sort((a, b) => b.span - a.span);

    const maxAbs = Math.max(12, ...rows.map((r) => Math.max(Math.abs(r.neg), Math.abs(r.pos))));

    box.innerHTML = rows
      .map((r) => {
        const negW = r.neg < 0 ? Math.min(100, (Math.abs(r.neg) / maxAbs) * 100) : 0;
        const posW = r.pos > 0 ? Math.min(100, (Math.abs(r.pos) / maxAbs) * 100) : 0;
        return `
          <div class="tornado-item">
            <div class="tornado-head">
              <span class="tornado-title">${r.name}</span>
              <div class="tornado-meta-right">
                <span>当前值：<strong>${r.baseText}</strong></span>
                <span class="tornado-cat">${r.category}</span>
              </div>
            </div>
            <div class="tornado-bar-wrap">
              <div class="tornado-left">
                ${
                  negW > 0
                    ? `<div class="tornado-neg" style="width:${negW}%">${r.neg.toFixed(1)}pct</div>`
                    : `<span class="tornado-zero">0</span>`
                }
              </div>
              <div class="tornado-axis"></div>
              <div class="tornado-right">
                ${
                  posW > 0
                    ? `<div class="tornado-pos" style="width:${posW}%">+${r.pos.toFixed(1)}pct</div>`
                    : `<span class="tornado-zero">0</span>`
                }
              </div>
            </div>
            <div class="tornado-calc-line">
              <span>悲观：${r.lowText} → 毛利率 <span class="neg-txt">${r.lowGm.toFixed(1)}%</span>（${r.dLow >= 0 ? "+" : ""}${r.dLow.toFixed(1)}pct）</span>
              <span>乐观：${r.highText} → 毛利率 <span class="pos-txt">${r.highGm.toFixed(1)}%</span>（${r.dHigh >= 0 ? "+" : ""}${r.dHigh.toFixed(1)}pct）</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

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
  }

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
})();
