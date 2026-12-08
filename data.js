// 匿名化行业基准数据与测算参数配置（2025-2026中国AI算力市场参考口径）

const BENCHMARK_DATA = {
  // 价值链交互节点数据
  chainNodes: {
    supply_idle: {
      id: "supply_idle",
      layer: "供给侧 · 轻资产聚合",
      title: "多企业机房闲时算力池",
      tag: "零 CapEx · 边际极低",
      summary: "接入政企智算中心、IDC余量、科研院所、网吧及私有集群的波谷/闲置GPU资源，不承担硬件购置折旧。",
      costStructure: "采购成本仅需覆盖对方边际电费+微薄分成（约市场长租价的 30%–55%），无刚性空转折旧风险。",
      marginImpact: "【正向】极大压降算力底层单价，使运营方在低价竞争中保有 28%–42%（总额法）/ 65%+（净额法）的毛利缓冲。",
      risks: "跨机房网络延迟高、随时可能被原主抢占（Preemptible）、拓扑碎片化，不适合大模型预训练，强适合无状态推理与批处理。"
    },
    supply_investor: {
      id: "supply_investor",
      layer: "供给侧 · 联合共建",
      title: "1,000–2,000万级投资人共建机房",
      tag: "表外扩张 · 可控SLA",
      summary: "联合具备 1,000–2,000 万元资金实力的产业投资人/高净值资金方出资购卡建节点（约 8–16 台 H20 8卡或同等规模推理卡），由运营方全权代运营。",
      costStructure: "硬件折旧（36个月）与机柜电费归属资金方资产负债表；运营方承担软件部署、运维人力与获客销售费用。",
      marginImpact: "【双刃剑】若采用“纯分润+基础管理费”，运营方毛利高达 45%–68%；但若为募资签下“保底收益条款”，一旦利用率跌破 55%，运营方将瞬间背负表外刚性亏损。",
      risks: "资金方对回本周期（通常期望 24–30 个月）高度敏感；GPU 硬件迭代贬值快，若第 2 年算力租金下跌超 30% 易触发合作违约。"
    },
    tech_scheduler: {
      id: "tech_scheduler",
      layer: "软件与调度层 · 效率引擎",
      title: "分布式弹性算力调度软件",
      tag: "削峰填谷 · 池化超卖",
      summary: "打破单一机房物理边界，实现跨域异构GPU池化、秒级冷启动、容器化切分、潮汐任务混部与故障自动迁移。",
      costStructure: "研发成本属固定费用（R&D），随接入卡量规模扩大边际摊薄接近于零。",
      marginImpact: "【核心乘数】通过时间碎片复用与潮汐错峰，将单一机房 35%–45% 的自然利用率抬升至 70%–85%，直接决定代运营集群能否跨过盈亏平衡线。",
      risks: "调度损耗、镜像跨区域拉取带宽费及冷启动空转时间会吃掉 3%–7% 的有效计费时长。"
    },
    tech_accel: {
      id: "tech_accel",
      layer: "软件与加速层 · 毛利放大器",
      title: "开源大模型 + 自研推理加速软件",
      tag: "吞吐 1.8x–3.2x · 印 Token",
      summary: "在底层算力上预部署主流开源基座（如 DeepSeek/Qwen/Llama 系列）及合作模型，叠加 PD 分离、FP8/INT4 量化、Continuous Batching、KV Cache 复用与投机解码。",
      costStructure: "推理工程师团队人力成本 + 算子适配成本；几乎不增加硬件与电费边际支出。",
      marginImpact: "【第一毛利杠杆】同一张卡每小时成本固定，但推理加速将有效 Token 吞吐量翻 2 倍以上，等价于将单 Token 硬件折旧与电费成本直接腰斩，把毛利率从 15% 拉升至 45%–60%。",
      risks: "开源加速框架（vLLM/SGLang）迭代极快，自研加速需持续保持 20%–40% 的代差优势，否则溢价迅速归零。"
    },
    demand_enterprise: {
      id: "demand_enterprise",
      layer: "需求侧 · 方向一",
      title: "企业级弹性算力售卖（GPU卡时/容器）",
      tag: "按量付费 · 算力超市",
      summary: "向 AI 初创企业、AIGC/多模态应用、高校科研及垂直企业售卖按秒/按小时计费的弹性 GPU 实例与 Serverless 容器。",
      costStructure: "结算基准透明（元/卡·小时），客户比价意愿极强，易受头部云厂商促销与闲置卡价格战牵连。",
      marginImpact: "毛利率中庸但现金流稳健：闲时聚合口径毛利约 25%–38%，自持重资产口径仅 15%–25%。难以靠纯卡时租赁实现超高毛利。",
      risks: "客户黏性偏弱，一旦形成稳定规模往往自购或转向大厂包年包月折扣，导致平台沦为“测试与波峰工具”。"
    },
    demand_vendor: {
      id: "demand_vendor",
      layer: "需求侧 · 方向二（核心增量）",
      title: "向头部模型厂商批发 Token（波峰承接 & 差价套利）",
      tag: "大B批发 · 削峰套利",
      summary: "将优化后的开源模型或合作权重以极低 Token 单价批量卖给头部基座/应用模型厂商，由后者转售给 C 端或 B 端用户。",
      costStructure: "大厂采购体量大、销售费用低，但对首字延迟（TTFT）、输出速度（TPOT）及 SLA 稳定性要求极严。",
      marginImpact: "【高杠杆套利】利用“低价闲时算力 + 加速软件倍率”制造单位成本优势，即使批发价仅为零售价的 40%–55%，仍可实现 35%–58% 的高毛利；同时承接大厂波峰流量，完美消化闲时池。",
      risks: "大客户议价权极强（买方垄断风险），头部模型厂商一旦自建集群扩容或开源框架趋同，会持续压低批发结算价。"
    },
    demand_maas: {
      id: "demand_maas",
      layer: "需求侧 · 方向三（延伸）",
      title: "直面中小B/开发者的 Serverless MaaS",
      tag: "零售高毛利 · 获客分散",
      summary: "面向长尾开发者、Agent 应用商直接提供 OpenAI 兼容 API，按百万 Token 零售计费。",
      costStructure: "单次调用毛利最高，但需承担开发者社区运营、品牌营销、长尾客服及免费试用额度消耗。",
      marginImpact: "名义毛利率可达 50%–70%，但需警惕“高毛利、低净利”陷阱——若获客成本（CAC）与空闲预留显存过高，净利反而低于大厂 Token 批发。",
      risks: "API 零售价格战惨烈（百万 Token 价格年降幅超 70%），需靠高频 Agent 调用量以量补价。"
    }
  },

  // 四大运营方向深度对比表
  directions: [
    {
      id: "dir_baremetal",
      badge: "对照组 · 传统模式",
      name: "传统重资产裸金属租赁",
      supply: "自购 GPU 服务器 + 自租 IDC 机柜",
      billing: "按整机月租 / GPU 卡时",
      grossMarginGross: "15% – 25%",
      grossMarginNet: "15% – 25%（无净额法）",
      capexIntensity: "极重（100% 表内折旧）",
      keyLever: "低价拿卡能力、低电价机房、大客户长约锁定",
      marginKiller: "利用率跌破 65%、GPU 价格跳水、无技术壁垒陷入纯价格战",
      score: { margin: 28, scalability: 30, moat: 20, cashflow: 45 },
      color: "#64748b"
    },
    {
      id: "dir_idle_elastic",
      badge: "方向一 · 轻资产调度",
      name: "多机房闲时聚合 → 弹性算力售卖",
      supply: "接入企业/IDC/科研闲时与潮汐余量",
      billing: "按秒/按小时弹性 GPU 容器 / Serverless",
      grossMarginGross: "28% – 42%",
      grossMarginNet: "60% – 75%（仅计抽成）",
      capexIntensity: "极轻（仅调度研发与网关）",
      keyLever: "闲时折价采购率（4–5折拿卡）、跨机房潮汐复用率、秒级冷启动",
      marginKiller: "跨网流量费、抢占中断导致 SLA 赔付、标准卡时透明度高引发比价",
      score: { margin: 62, scalability: 88, moat: 68, cashflow: 78 },
      color: "#38bdf8"
    },
    {
      id: "dir_investor_coop",
      badge: "方向二 · 资本杠杆",
      name: "1–2千万投资人共建机房代运营",
      supply: "资金方出资购卡建集群，运营方托管变现",
      billing: "基础代运维费 + 算力净收益分成（20%–35%）",
      grossMarginGross: "30% – 45%（全流水口径）",
      grossMarginNet: "55% – 72%（管理费+分润口径）",
      capexIntensity: "轻资产扩张（风险转嫁表外）",
      keyLever: "高利用率兑现投资人 24–30 月回本预期、形成飞轮滚动募卡",
      marginKiller: "【致命陷阱】承诺刚性保底回报、单节点规模过小导致运维人效摊薄",
      score: { margin: 76, scalability: 80, moat: 70, cashflow: 72 },
      color: "#a78bfa"
    },
    {
      id: "dir_token_wholesale",
      badge: "方向三 · 利润引擎",
      name: "开源模型 + 加速引擎 → 模型厂商 Token 批发",
      supply: "闲时池 + 代运营推理集群混合编排",
      billing: "按百万 Token 批发价（含波峰弹性溢价或长约差价）",
      grossMarginGross: "38% – 58%",
      grossMarginNet: "65% – 82%（技术溢价沉淀）",
      capexIntensity: "轻至中（软件放大硬件产出）",
      keyLever: "自研推理加速吞吐倍率（2x–3x）、KV Cache 命中率、波峰低谷混部",
      marginKiller: "基座模型 API 零售价持续雪崩、大厂自建集群后缩减外采比例",
      score: { margin: 90, scalability: 84, moat: 92, cashflow: 85 },
      color: "#10b981"
    }
  ],

  // 八大核心变量敏感性（对运营方综合毛利率的百分点影响，基准毛利率 ~42%）
  sensitivityFactors: [
    {
      name: "推理加速吞吐倍率（1.0x → 2.8x）",
      category: "技术杠杆",
      lowImpact: -18,
      highImpact: 24,
      note: "同一张卡硬件折旧与电费恒定，吞吐翻倍直接使单 Token 算力成本腰斩，是毛利第一放大器。"
    },
    {
      name: "投资人保底条款（纯分润 vs 刚性保底）",
      category: "商务条款",
      lowImpact: -28,
      highImpact: 12,
      note: "一旦对 1–2 千万资金方承诺保底回报，低谷期空转折旧全部砸向运营方，毛利可能瞬间转负。"
    },
    {
      name: "集群综合利用率（45% → 85%）",
      category: "调度运营",
      lowImpact: -16,
      highImpact: 18,
      note: "通过“白天卖高价波峰/推理 + 夜间跑批处理/离线任务”混部，每提升 10pct 利用率约抬升 5–7pct 毛利。"
    },
    {
      name: "上游 Token 批发价通缩（-35% ~ +15%）",
      category: "市场定价",
      lowImpact: -20,
      highImpact: 10,
      note: "模型厂商 API 价格战会沿产业链向上游传导，要求加速软件降本速度必须跑赢 Token 降价速度。"
    },
    {
      name: "闲时算力采购折扣（市场价 75% → 40%）",
      category: "供给溢价",
      lowImpact: -11,
      highImpact: 15,
      note: "能否批量聚合企业闲置算力并以略高于边际电费的价格拿下，直接决定套利空间厚薄。"
    },
    {
      name: "KV Cache 复用与长上下文路由命中率",
      category: "算法优化",
      lowImpact: -6,
      highImpact: 11,
      note: "Agent 与多轮对话场景中，高缓存命中率能省去大量 Prefill 计算，显著拉高真实有效吞吐。"
    },
    {
      name: "机房电力成本与 PUE（¥0.90 → ¥0.42/度）",
      category: "基建成本",
      lowImpact: -6,
      highImpact: 7,
      note: "在代运营分润前池中，西部绿电 vs 东部商业电每年可为千万级集群省下 25–45 万元纯现金流。"
    },
    {
      name: "跨机房网络带宽与调度冷启动损耗",
      category: "隐性成本",
      lowImpact: -8,
      highImpact: 3,
      note: "模型权重跨节点分发、异构节点掉线重试及未计费空转时长，容易在无感中吞噬 3%–8% 毛利。"
    }
  ],

  // 硬件基准参数（用于模拟器实时计算，2025-2026中国市场校准口径）
  hardwareSpecs: {
    h20: {
      name: "NVIDIA H20 (8卡整机 · 96GB HBM3)",
      shortName: "H20 8卡",
      serverPriceWan: 110, // 万元/台（8卡）
      cardsPerServer: 8,
      powerKw: 3.6, // 高负载平均整机功耗 kW
      pue: 1.32,
      cabinetCostYearWan: 2.4, // 万元/台/年（高密机柜分摊）
      marketCardHourPrice: 7.5, // 市场弹性卡时基准价 元/卡/小时（对应整机月租约4.2-4.4万+弹性溢价）
      baseTokensPerCardSec: 300, // 单卡未加速基准综合有效吞吐 tokens/s（输入输出3:1加权）
      depreciationMonths: 36,
      capexRatioHardware: 0.78 // 硬件占总投资比例，其余22%为IB网络/存储/配电
    },
    rtx4090: {
      name: "消费/推理卡 4090/5090 (8卡整机)",
      shortName: "4090/5090 8卡",
      serverPriceWan: 22, // 万元/台（8卡）
      cardsPerServer: 8,
      powerKw: 3.4,
      pue: 1.35,
      cabinetCostYearWan: 1.8,
      marketCardHourPrice: 2.1, // 弹性卡时基准价 元/卡/小时
      baseTokensPerCardSec: 95, // 适合7B-32B蒸馏/中小模型推理
      depreciationMonths: 30,
      capexRatioHardware: 0.80
    },
    ascend: {
      name: "国产算力集群 910B级 (8卡整机)",
      shortName: "国产910B级 8卡",
      serverPriceWan: 95,
      cardsPerServer: 8,
      powerKw: 3.8,
      pue: 1.35,
      cabinetCostYearWan: 2.4,
      marketCardHourPrice: 5.8,
      baseTokensPerCardSec: 220,
      depreciationMonths: 36,
      capexRatioHardware: 0.76
    }
  },

  // 一键场景预设
  presets: {
    token_coop: {
      label: "1500万代运营 → 批发Token",
      desc: "投资人出资 1,500 万建 H20 推理节点，部署自研加速引擎向头部模型厂商批发 Token（波峰承接+差价套利）",
      supplyMode: "investor",
      monetizationMode: "token",
      hardware: "h20",
      investmentWan: 1500,
      utilization: 78,
      accelMultiplier: 2.4,
      tokenPricePerM: 5.8,
      cardPriceDiscount: 95,
      operatorShare: 30,
      idleBuyRatio: 48,
      electricityPrice: 0.52,
      accountingMethod: "gross"
    },
    idle_elastic: {
      label: "闲时聚合 → 企业弹性卡时",
      desc: "轻资产接入多家企业闲时 4090/5090 算力（按市场价 48% 拿卡），调度成弹性算力卖给 AI 企业",
      supplyMode: "idle",
      monetizationMode: "gpu_hour",
      hardware: "rtx4090",
      investmentWan: 1200,
      utilization: 72,
      accelMultiplier: 1.0,
      tokenPricePerM: 4.8,
      cardPriceDiscount: 92,
      operatorShare: 30,
      idleBuyRatio: 48,
      electricityPrice: 0.65,
      accountingMethod: "gross"
    },
    idle_token_arb: {
      label: "闲时聚合 + 加速 → 极致套利",
      desc: "用低价闲时算力 + 2.3x 推理加速引擎，向模型厂商供应波峰 Token，验证最高毛利天花板",
      supplyMode: "idle",
      monetizationMode: "token",
      hardware: "h20",
      investmentWan: 1500,
      utilization: 80,
      accelMultiplier: 2.3,
      tokenPricePerM: 4.8,
      cardPriceDiscount: 95,
      operatorShare: 30,
      idleBuyRatio: 46,
      electricityPrice: 0.50,
      accountingMethod: "gross"
    },
    price_war: {
      label: "压力测试：Token跌价 + 低利用",
      desc: "模拟 API 价格战导致批发价跌至 ¥3.2/百万Token、利用率下滑至 52%，检验毛利与回本底线",
      supplyMode: "investor",
      monetizationMode: "token",
      hardware: "h20",
      investmentWan: 1500,
      utilization: 52,
      accelMultiplier: 1.5,
      tokenPricePerM: 3.2,
      cardPriceDiscount: 78,
      operatorShare: 28,
      idleBuyRatio: 58,
      electricityPrice: 0.80,
      accountingMethod: "gross"
    }
  }
};
