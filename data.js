// 匿名化行业基准数据与测算参数配置（2025-2026中国AI算力市场参考口径）

const BENCHMARK_DATA = {
  // 顶部 4 张 KPI 卡片的点击公式展开与参数溯源审计数据
  // tagType: "sourced" (有公开数据来源) | "estimated" (行业经验预估) | "target" (需运营努力达成)
  kpiAudits: {
    baremetal: {
      id: "baremetal",
      title: "对照组 · 传统重资产裸金属转租",
      grossRange: "15% – 25%",
      netRange: "不适用（自持硬件）",
      unitBase: "测算基准：单台自购 H20 8卡整机（含网络存储分摊落地价 ¥125万，按上市公司主流 5 年折旧，年度口径）",
      grossFormula: "总额法毛利率 = (年租金营收 39.3万 − 年硬件折旧 25.0万 − 电费机柜 4.6万 − 运维带宽 1.8万) ÷ 39.3万 = 20.1%",
      netFormula: "净额法：不适用（硬件属表内自有固定资产，全额确认租金收入与折旧成本）",
      caveat: "警示：若按更严苛的 3 年加速折旧（41.7万/年），传统纯裸金属转租在 ¥4.2万/月租金下几乎零毛利甚至倒挂。",
      params: [
        {
          name: "H20 8卡整机落地价（含IB网络分摊）",
          value: "¥125万/台（裸机110万）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "H20 8卡 SXM 裸机市场价 ¥100–120万/台，叠加 400G IB 交换机与存储约占整机 15%–22%。",
          sourceRefs: [
            { label: "财联社 · 2025–2026 H20 服务器渠道与智算招标报道", url: "https://www.cls.cn/" },
            { label: "36氪 · 智算中心万卡/百卡建造成本拆解", url: "https://36kr.com/" }
          ]
        },
        {
          name: "整机月租金（市场基准）",
          value: "¥4.2万/台·月",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "国内主流智算租赁市场 H20 8卡整机包月行情 ¥3.3–4.6万/月（折合单卡约 ¥5.6–7.8/小时）。",
          sourceRefs: [
            { label: "AutoDL 官网价目表（H20 单卡按时 ¥9.98/h 起）", url: "https://www.autodl.com/" },
            { label: "阿里云 / 火山引擎 GPU 实例公开报价体系", url: "https://www.aliyun.com/" }
          ]
        },
        {
          name: "电费与高密机柜托管费",
          value: "¥4.6万/台·年",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "H20 8卡均载 ~3.2kW × PUE 1.32 × 工业电价 ¥0.65–0.80/度（约 ¥2.4万/年）+ 8–10kW 高密 42U 机柜（每柜放2台）分摊 ¥2.2万/年。",
          sourceRefs: [
            { label: "国家电网/省发改委 · 工商业分时电价目录（东部 ¥0.7–0.9 / 西部 ¥0.4–0.5）", url: "https://www.ndrc.gov.cn/" },
            { label: "NVIDIA H20 硬件规格（TDP 300–400W/卡）", url: "https://www.nvidia.com/" }
          ]
        },
        {
          name: "服务器会计折旧年限",
          value: "5 年直线折旧（25万/年）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "A 股上市算力租赁及 AIDC 公司固定资产（服务器/电子设备）普遍采用 3–5 年折旧（润泽科技核心算力设备 5 年），纯转租无自建机房毛利区间 15%–25%。",
          sourceRefs: [
            { label: "巨潮资讯网 · 润泽科技(300442) / 协创数据(300857) / 中贝通信(603220) 年报", url: "http://www.cninfo.com.cn/" }
          ]
        },
        {
          name: "基础运维人力与带宽分摊",
          value: "¥1.8万/台·年（约占4.6%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "按中等集群规模（50–100台）配置现场/远程运维及基础带宽经验值测算"
        },
        {
          name: "全年平均出租率",
          value: "78%（区间 72%–85%）",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "行业中小租赁商真实平均出租率仅 30%–55%；必须靠大客长约锁单做到 75%+ 才能稳住 15%–25% 毛利"
        }
      ]
    },
    idle_elastic: {
      id: "idle_elastic",
      title: "方向一 · 多机房闲时聚合 + 弹性卡时售卖",
      grossRange: "28% – 42%",
      netRange: "60% – 75%",
      unitBase: "测算基准：单张聚合 H20 卡每计费小时（标准化单位经济模型；4090/5090 池比例结构相近）",
      grossFormula: "总额法毛利率 = (弹性售价 ¥7.20 − 有效拿卡成本 ¥3.87 − 运维网关带宽 ¥0.79) ÷ ¥7.20 = 35.3%",
      netFormula: "净额法毛利率 = (平台留存差价 ¥3.33 − 运维网关带宽 ¥0.79) ÷ ¥3.33 = 76.3%（含长尾售后摊销约 60%–75%）",
      caveat: "说明：有效拿卡成本 ¥3.87 = 闲时裸采购价 ¥3.60 ÷ (1 − 7% 冷启动及调度损耗)，未计费的切换等待时间直接抬高单位拿卡成本。",
      params: [
        {
          name: "弹性 GPU 卡时对外售价",
          value: "¥7.20/卡·时（基准 ¥7.5×96%）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "对标国内垂直弹性算力云公开价目表（AutoDL 官网 H20 按时 ¥9.98/h 起、RTX 4090 ¥1.88/h 起；B 端包时/企业折扣后 H20 弹性均价约 ¥6.8–8.0/h）。",
          sourceRefs: [
            { label: "AutoDL 算力云官网 · 实时 GPU 按时价目表", url: "https://www.autodl.com/" },
            { label: "火山引擎 · GPU 弹性计算公开文档", url: "https://www.volcengine.com/" }
          ]
        },
        {
          name: "运维、调度网关与跨机房带宽",
          value: "¥0.79/卡·时（占流水 ~11%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "分布式跨域聚合需承担公网镜像拉取、网关转发与远程运维，经验值占流水 8%–13%"
        },
        {
          name: "冷启动与抢占切换损耗率",
          value: "7%（区间 4%–10%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "容器镜像拉取、抢占迁移及计费碎片损耗，未优化平台通常在 7%–12%，需靠工程预热压低"
        },
        {
          name: "上游闲时算力拿卡折扣率",
          value: "市场基准价的 48%（¥3.60/时）",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "需强商务 BD 与峰谷竞价机制把拿卡价压到 40%–52%（略高于边际电费）；若谈到 65% 以上毛利即跌破 20%"
        },
        {
          name: "跨机房潮汐复用与低违约率",
          value: "抢占违约率 <0.5%",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "只有靠调度软件做好无感切流与容灾，客户才愿意以接近标准公有云的价格（95% 基准价）买单"
        }
      ]
    },
    investor_coop: {
      id: "investor_coop",
      title: "方向二 · 1–2千万投资人共建机房代运营",
      grossRange: "22% – 35%",
      netRange: "55% – 78%",
      unitBase: "测算基准：投资人出资 ¥1,500万（11台 H20 / 88卡），叠加推理变现年总流水 ¥860万，平台纯分润 30%",
      grossFormula: "总额法毛利率 = (年总流水 860万 − 资金方分成 602万 − 平台运维带宽 47.3万) ÷ 860万 = 24.5%",
      netFormula: "净额法毛利率 = (平台分成收入 258万 − 平台运维带宽 47.3万) ÷ 258万 = 81.7%（计入专属交付支持后 55%–78%）",
      caveat: "核心红线：以上毛利建立在“纯收益分润、硬件折旧与电费归属资金方”前提下；一旦签刚性保底条款，低谷期总额法毛利可骤降至负值。",
      params: [
        {
          name: "1,500万投资节点硬件配置",
          value: "11台 H20 8卡（88卡）+ IB网络",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "按智算节点公开 CAPEX 结构：GPU 服务器占 ~75%–78%（¥1,170万 ÷ ¥110万/台 ≈ 11台），400G IB 交换机、分布式存储与配电改造占 22%–25%。",
          sourceRefs: [
            { label: "财联社 / 新浪财经 · 千万级智算节点 CAPEX 拆解报道", url: "https://www.cls.cn/" },
            { label: "36氪 · 中小规模 H20 集群组网成本分析", url: "https://36kr.com/" }
          ]
        },
        {
          name: "资金方承担的电费与机柜",
          value: "¥46万/年（不进平台成本）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "11台 × (3.6kW × PUE 1.32 × 8760h × 负载系数 × 西部/二线电价 ¥0.52/度 + ¥2.4万高密机柜托管)，电价与机柜费参考“东数西算”园区公开资费。",
          sourceRefs: [
            { label: "国家发改委 · “东数西算”绿色算力枢纽电价政策（内蒙/贵州/青海 ¥0.4–0.55/度）", url: "https://www.ndrc.gov.cn/" }
          ]
        },
        {
          name: "代运营收益分成比例",
          value: "运营方 30% / 资金方 70%",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "一级市场算力代运营常见分成带为运营方 20%–35%（纯卡时代运营约 20%–25%，含推理加速变现可达 30%–35%）"
        },
        {
          name: "运营方直接运维与出口带宽",
          value: "¥47.3万/年（占总流水 5.5%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "按出口带宽占流水 3.2%（¥27.5万）+ 远程运维/监控分摊 ¥1.8万/台·年（¥19.8万）估算"
        },
        {
          name: "集群年化利用率与非保底谈判",
          value: "利用率 ≥78% 且 0 刚性保底",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "必须做到 78%+ 利用率让投资人看到 ~30 个月回本预期，资金方才愿意接受“纯分润无保底”条款并持续复投"
        },
        {
          name: "单名 SRE 运维管卡人效",
          value: "≥1,500 卡/人",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "若 1,500 万小机房需派驻 2 名专职运维（年薪 ¥50万+），平台分成毛利将被直接吃掉 20pct"
        }
      ]
    },
    token_wholesale: {
      id: "token_wholesale",
      title: "方向三 · 开源模型 + 自研加速 → 模型厂商批发 Token",
      grossRange: "38% – 58%",
      netRange: "65% – 82%",
      unitBase: "测算基准：单张闲时聚合 H20 卡跑开源大模型 + 自研加速引擎，向头部模型厂商批发 Token（每小时口径）",
      grossFormula: "总额法毛利率 = (单卡Token产值 ¥11.88 − 有效拿卡成本 ¥3.87 − 推理运维带宽 ¥1.31) ÷ ¥11.88 = 56.4%",
      netFormula: "净额法毛利率 = (软件加速增值留存 ¥8.01 − 推理运维带宽 ¥1.31) ÷ ¥8.01 = 83.6%（混合代运营池综合 65%–82%）",
      caveat: "关键推导：单卡小时产值 ¥11.88 = 原生吞吐 300 tok/s × 加速倍率 2.2x × 3600秒 ÷ 10⁶ × 批发均价 ¥5.0/百万Token。若无加速（1.0x），产值仅 ¥5.40/时，毛利率跌至 15% 以下！",
      params: [
        {
          name: "头部模型厂商对外 API 零售参考价",
          value: "加权约 ¥9–¥14/百万Token",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "三家主流模型官方开放平台实时定价（如智谱 GLM 旗舰输入 ¥8/输出 ¥28，Kimi 推理旗舰输入 ¥6.5/输出 ¥27，DeepSeek 旗舰高峰输出 ¥27/闲时 5 折），按 3:1 输入输出加权约 ¥9–14/百万Token。",
          sourceRefs: [
            { label: "DeepSeek 官方 API 定价文档", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "智谱 AI BigModel 开放平台计费标准", url: "https://open.bigmodel.cn/pricing" },
            { label: "月之暗面 Kimi 开放平台计费文档", url: "https://platform.moonshot.cn/docs/pricing/chat" }
          ]
        },
        {
          name: "H20 单卡原生基准推理吞吐",
          value: "300 tok/s/卡（输入输出加权）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考 DeepSeek 开源周公开推理账单（8卡 H800 生产并发 Prefill 73.7k / Decode 14.8k tok/s，KV缓存命中 56.3%）及 SGLang/vLLM 官方 H20 FP8 压测基准，按 H20 算力/带宽比例与未深度调优生产并发折算。",
          sourceRefs: [
            { label: "DeepSeek 官方开源周 · 推理系统吞吐与成本利润率披露 (GitHub)", url: "https://github.com/deepseek-ai/open-infra-index" },
            { label: "SGLang 官方推理 Benchmark (GitHub)", url: "https://github.com/sgl-project/sglang" },
            { label: "vLLM 官方性能基准仓库 (GitHub)", url: "https://github.com/vllm-project/vllm" }
          ]
        },
        {
          name: "面向模型厂商的批发折价率",
          value: "¥5.0/百万Token（零售价 ~48%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "大厂外采波峰/套利 Token 需保留 45%–55% 渠道与品牌毛利，留给算力运营方的批发均价约在 ¥4.2–¥5.8/百万Token"
        },
        {
          name: "推理网关、KV存储与出口带宽",
          value: "¥1.31/卡·时（占流水 ~11%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "流式 Token 响应出向带宽 + 跨节点 KV Cache 存储 + 推理引擎专属运维分摊经验值"
        },
        {
          name: "自研推理加速吞吐倍率（核心胜负手）",
          value: "2.2x（区间 1.8x – 2.8x）",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "必须通过 PD 分离、FP8/W4A8 量化、全局 KV Cache 命中率 >45% 与投机解码持续领先开源默认框架 2 倍左右"
        },
        {
          name: "低价闲时算力池供给与波峰承接",
          value: "拿卡 ≤48% 市场价 + 满足大厂 TTFT",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "若全用高价自持卡（无闲时折价）或大厂严苛首字延迟导致 Batch 拉不满，总额法毛利会回落至 35%–40%"
        }
      ]
    }
  },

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
      grossMarginGross: "22% – 35%",
      grossMarginNet: "55% – 78%（管理费+分润口径）",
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

  // 算力运营负责人 · 五大精细化运营战场 × 20 项微观提毛利抓手
  opsDomains: [
    {
      id: "supply",
      name: "供给与采购运营",
      owner: "供应链 / 商务拓展",
      totalLift: "+10 ~ +20 pct",
      desc: "从拿卡成本、合作条款、硬件-模型错配与电力能耗四个维度压缩底层算力单位成本。",
      levers: [
        {
          code: "S1",
          title: "闲时算力“峰谷分级竞价”采购",
          kpi: "加权拿卡折扣率（目标 ≤45%）",
          leak: "按统一固定价收购企业闲时卡，凌晨极低谷时段多付了冤枉钱。",
          action: "按时段阶梯报价：凌晨 00:00–08:00 按市场价 2.5–3.5 折收卡，白天波谷按 4.5–5.5 折收卡，引入供给侧竞价排名优先派单。",
          lift: "+4 ~ +9 pct",
          effort: "中（1–2月）"
        },
        {
          code: "S2",
          title: "1–2千万投资人合同“非保底 + 台阶分润”",
          kpi: "保底敞口 = 0 / 停机赔付兑现率",
          leak: "为快速募卡承诺固定年化保底，行情下滑时平台倒贴折旧，毛利瞬间击穿。",
          action: "坚持纯收益分成（如回本前资金方 75%/平台 25%，回本后 60%/40% 超额激励），并在托管协议中明确机房 PUE 超标与非计划宕机扣款条款。",
          lift: "+3 ~ +8 pct（防 -25pct 黑天鹅）",
          effort: "高（商务谈判底线）"
        },
        {
          code: "S3",
          title: "异构卡型与模型精准匹配（Model-to-GPU Fit）",
          kpi: "单万元硬件日产值（元/万元/天）",
          leak: "拿昂贵 H20 跑 7B–14B 小模型或低并发测试，单卡硬件折旧严重错配。",
          action: "满血 MoE（671B）与超长上下文路由至 H20/高带宽卡；32B 以下蒸馏模型与轻量任务强制路由至 4090/5090 池；按性价比动态重分配。",
          lift: "+5 ~ +12 pct",
          effort: "中（调度策略）"
        },
        {
          code: "S4",
          title: "西部绿电迁移 + 闲置 GPU 动态功耗封顶",
          kpi: "综合度电成本 / 空载功耗占比",
          leak: "推理集群长期部署在 ¥0.85+ 东部商业机房，且闲置卡全功耗空转白烧电费。",
          action: "对延迟不敏感的离线批处理、合成数据与夜间推理迁往 ¥0.40 左右西部绿电园区；闲置超 15 分钟自动下发 GPU Power Cap 降频休眠，砍掉 30%–45% 空载电费。",
          lift: "+2 ~ +5 pct",
          effort: "低–中（立即可推）"
        }
      ]
    },
    {
      id: "scheduling",
      name: "调度与利用率压榨",
      owner: "平台架构 / 调度团队",
      totalLift: "+10 ~ +22 pct",
      desc: "消灭凌晨空转、冷启动等待与显存碎片，把集群有效计费利用率从 50% 推升至 80%+。",
      levers: [
        {
          code: "U1",
          title: "昼夜 24 小时“三波段潮汐混部”",
          kpi: "日均有效利用率（目标 ≥80%）",
          leak: "国内 C/B 端流量呈 6:1 潮汐，凌晨 01:00–08:00 算力几乎空转但折旧照提。",
          action: "白天高峰跑模型厂商高价实时 Token；夜间自动切入海外时区 API 流量、5 折异步 Batch API、数据合成与模型微调任务，填平 24 小时曲线。",
          lift: "+6 ~ +14 pct",
          effort: "高（产品+调度联动）"
        },
        {
          code: "U2",
          title: "百 GB 权重秒级冷启动与 NVMe 预热",
          kpi: "冷启动空转损耗比（目标 <2%）",
          leak: "大模型权重 100GB–700GB，每次扩缩容拉权重需 3–8 分钟，期间占用卡时却零计费。",
          action: "构建本地 NVMe 权重分层缓存 + 内网 RDMA P2P 分发 + 基于历史波峰的预测式提前预热，将冷启动压缩至 15 秒以内。",
          lift: "+2 ~ +5 pct",
          effort: "中（工程优化）"
        },
        {
          code: "U3",
          title: "闲时节点“优雅抢占漂移”机制",
          kpi: "抢占重试损耗率（目标 <0.5%）",
          leak: "企业闲时卡随时被原主收回，长请求直接中断重算既浪费算力又触发大厂 SLA 违约。",
          action: "对接上游闲时机房提前 30–60 秒释放通知，触发请求排空（Drain）与无感切流，将高优长文本锁定在代运营稳定池，短请求放闲时池。",
          lift: "+2 ~ +4 pct",
          effort: "中（调度内核）"
        },
        {
          code: "U4",
          title: "显存切片与多租户弹性超卖（MIG / MPS）",
          kpi: "真实 SM 利用率 & 显存有效占用率",
          leak: "企业弹性卡时客户常“租整卡只用 25% 显存”，大量算力在租户内部闲置。",
          action: "在不影响前台 SLA 延迟的前提下，通过虚拟化切片与高低优混部，将碎片算力复用给可中断异步推理/Embedding 任务。",
          lift: "+3 ~ +7 pct",
          effort: "高（内核隔离）"
        }
      ]
    },
    {
      id: "inference",
      name: "推理加速与 Token 工厂",
      owner: "推理引擎 / 算法团队",
      totalLift: "+15 ~ +30 pct",
      desc: "毛利率第一非线性放大器——通过系统工程把单卡每秒有效产出翻倍，直接腰斩单 Token 成本。",
      levers: [
        {
          code: "I1",
          title: "PD 分离架构（Prefill / Decode 解耦）",
          kpi: "单卡有效吞吐（Tokens/s/卡）",
          leak: "计算密集的 Prefill 与访存密集的 Decode 混跑互相卡顿，导致 Batch 上不去、首字延迟超标。",
          action: "将 Prefill 节点与 Decode 节点独立部署，通过高速互联传输 KV Cache，并按实时业务的输入/输出比例动态调整 P:D 节点配比。",
          lift: "+6 ~ +12 pct",
          effort: "高（核心护城河）"
        },
        {
          code: "I2",
          title: "全局 KV Cache 复用 + Cache-Aware 路由",
          kpi: "KV Cache 缓存命中率（目标 ≥45%）",
          leak: "Agent、多轮对话与长 System Prompt 每次请求都重复算一遍 Prefill，白白烧掉一半算力。",
          action: "搭建跨节点内存/NVMe 共享 KV 池，网关层引入前缀感知路由（同一会话/相同前缀优先打到已缓存节点），大幅削减重复计算。",
          lift: "+4 ~ +10 pct",
          effort: "中–高（网关+引擎）"
        },
        {
          code: "I3",
          title: "FP8 / W4A8 量化 + 投机解码（Speculative）",
          kpi: "吞吐加速倍率（目标 2.2x–3.0x）",
          leak: "BF16 原生推理显存占用大、并发 Batch 受限，单卡产出远低于硬件物理极限。",
          action: "在保证模型厂商基准评测精度损 <0.5% 下全量推 FP8/INT4 量化与融合算子，释放显存给更大并发 Batch，并叠加 MTP/草稿模型投机解码。",
          lift: "+8 ~ +15 pct",
          effort: "高（持续迭代）"
        },
        {
          code: "I4",
          title: "面向 Goodput 的 SLA 分级动态批处理",
          kpi: "Goodput（达标有效吞吐占比）",
          leak: "为保大厂延迟 SLA 过度保守限流，GPU 长期跑在半载状态浪费吞吐。",
          action: "按大厂严格 SLA（TTFT <1s）与长尾宽松 SLA 分队列编排，用动态 Continuous Batching 与 Chunked Prefill 贴着延迟红线跑满吞吐。",
          lift: "+3 ~ +6 pct",
          effort: "中（引擎参数调优）"
        }
      ]
    },
    {
      id: "commercial",
      name: "定价、大客结构与账期",
      owner: "商业化 / 经营分析",
      totalLift: "+8 ~ +18 pct",
      desc: "防止被单一模型大厂压死利润，通过结构化定价、I/O 比风控与客户哑铃组合守住定价权。",
      levers: [
        {
          code: "C1",
          title: "向模型厂商推行“基荷 + 波峰溢价”双轨报价",
          kpi: "波峰溢价营收占比 / 加权成交价",
          leak: "只签一口价地板价批发合同，波峰替大厂兜底承担高调度成本却没收到溢价。",
          action: "拆分合同结构：稳定基荷给保量折扣价；突发波峰弹性扩容收取 +20%–40% 的 Burst 溢价，精准变现弹性稀缺性。",
          lift: "+4 ~ +9 pct",
          effort: "中（商务定价）"
        },
        {
          code: "C2",
          title: "严控 Input / Output 比例，防范“长思考链亏损客”",
          kpi: "分客户/分模型真实毛利率",
          leak: "Output Token 消耗昂贵 Decode 带宽（成本为 Input 的 3–5 倍），若按均价打包，重度 CoT 输出客户会直接把你薅亏。",
          action: "坚持 Input 与 Output 严格分计费（输出单价 ≥ 输入 3.5–4 倍），按周跑分客户单位卡时毛利审计，及时调整亏损场景路由或报价。",
          lift: "+3 ~ +8 pct",
          effort: "低（经营分析立即可做）"
        },
        {
          code: "C3",
          title: "客户组合“哑铃策略”：大厂托底 + 中小 B 提毛利",
          kpi: "单一大客营收占比（控 <30%）",
          leak: "100% 依赖 1–2 家头部模型厂商，议价权完全丧失，大厂一压价毛利腰斩。",
          action: "用大厂 Token 批发吃掉 55%–65% 基础利用率覆盖固定成本，留出 35% 产能做高毛利垂直行业 API 与专属 Serverless 端点拉高综合毛利。",
          lift: "+5 ~ +10 pct",
          effort: "高（销售体系）"
        },
        {
          code: "C4",
          title: "预充值锁量与账期错配治理",
          kpi: "应收周转天数 DSO（目标 ≤30天）",
          leak: "大厂 60–90 天账期而上游机房/电费按月现结，垫资财务成本吞噬净利。",
          action: "推出“预存额度享 3%–5% 阶梯返点”激励回款，对长账期客户将资金成本直接计入报价底线。",
          lift: "+1 ~ +3 pct（净利侧显著）",
          effort: "低–中（财务商务）"
        }
      ]
    },
    {
      id: "infra",
      name: "网络、SRE 人效与漏损审计",
      owner: "基础架构 / SRE / 计费",
      totalLift: "+6 ~ +14 pct",
      desc: "堵住“看不见的毛利黑洞”——公网流量费、慢卡木桶效应、人工运维低效与计费跑冒滴漏。",
      levers: [
        {
          code: "O1",
          title: "公网出口带宽与跨区流量成本压缩",
          kpi: "带宽成本占营收比（目标 ≤2%）",
          leak: "跨地域拉镜像、多机房转发和 API 出向公网流量动辄吃掉 5%–8% 毛利。",
          action: "大模型权重全走内网/本地对象存储缓存；API 接入层就近分发，集中采购高性价比多线 BGP 或运营商直连带宽。",
          lift: "+2 ~ +4 pct",
          effort: "低–中（网络重构）"
        },
        {
          code: "O2",
          title: "AIOps 自动化自愈，拉高“单人管卡数”",
          kpi: "单名 SRE 管卡数（目标 1,500+ 卡）",
          leak: "分散的 1–2 千万小机房若靠驻场人工救火，人力成本会吃光代运营分成。",
          action: "部署统一带外监控与 XID 故障自动隔离脚本，GPU 掉卡自动摘除并秒级迁移任务，将一线人力从“救火”转为“巡检平台”。",
          lift: "+2 ~ +5 pct",
          effort: "中（SRE 自动化）"
        },
        {
          code: "O3",
          title: "集群“亚健康慢卡”每日巡检隔离",
          kpi: "集群有效算力达标率（≥98%）",
          leak: "8 卡并行推理组只要 1 张卡过热降频或互联降速，整台机器吞吐被拖慢 20%–35%（木桶效应）。",
          action: "每日低谷时段自动跑轻量通信/吞吐探针，实时识别降频卡、高丢包网卡并自动剔出高优池，防止暗中掉产值。",
          lift: "+2 ~ +5 pct",
          effort: "低（脚本即落）"
        },
        {
          code: "O4",
          title: "端到端“算力耗用 vs 计费收入”漏水对账",
          kpi: "计费转化率（计费产出 ÷ 物理耗卡）",
          leak: "免费试用额度被羊毛党刷爆、流式断连未扣费、内部测试忘关机，往往无感漏掉 3%–5% 纯毛利。",
          action: "建立每日机房级对账看板：核对「物理开机卡时 → 调度分配卡时 → 成功扣费卡时/Token」三级漏斗，强制清理僵尸实例与异常重试。",
          lift: "+2 ~ +5 pct",
          effort: "低（立刻见效）"
        }
      ]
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

  // MECE 3×2 商业模式场景矩阵（供给模式 3 类 × 变现路径 2 类，相互独立、完全穷尽）
  meceMatrix: {
    rows: [
      { id: "idle", code: "A", label: "多机房闲时聚合", sub: "零CapEx · 轻资产" },
      { id: "investor", code: "B", label: "1–2千万投资人代运营", sub: "表外购卡 · 托管分润" },
      { id: "self", code: "C", label: "对照：自购重资产", sub: "100%表内折旧" }
    ],
    cols: [
      { id: "gpu_hour", num: "1", label: "变现路径 1 · 企业弹性 GPU 卡时", sub: "靠调度软件赚弹性与潮汐差价" },
      { id: "token", num: "2", label: "变现路径 2 · 开源加速 → 模型厂商批发 Token", sub: "靠推理加速倍率把卡时转化为高产值 Token" }
    ],
    cells: {
      "idle__gpu_hour": {
        code: "A1",
        title: "闲时聚合 → 弹性卡时",
        tagline: "4–5折拿闲时卡，切分按量售卖",
        desc: "【A1 轻资产调度型】零 CapEx 聚合多家企业闲时 4090/5090 算力（按市场价 48% 采购），通过弹性调度切分售卖给 AI 企业。",
        config: {
          supplyMode: "idle",
          monetizationMode: "gpu_hour",
          hardware: "rtx4090",
          investmentWan: 1200,
          utilization: 74,
          accelMultiplier: 1.0,
          tokenPricePerM: 4.8,
          cardPriceDiscount: 94,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.60,
          accountingMethod: "gross"
        }
      },
      "idle__token": {
        code: "A2",
        title: "闲时聚合 → 加速批发 Token",
        tagline: "低价拿卡 + 加速倍率 · 毛利天花板",
        desc: "【A2 极致套利型】用低价闲时 H20 算力池 + 2.3x 自研推理加速引擎，承接头部模型厂商波峰 Token 订单，实现最高总额法毛利。",
        config: {
          supplyMode: "idle",
          monetizationMode: "token",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 80,
          accelMultiplier: 2.3,
          tokenPricePerM: 5.0,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          accountingMethod: "gross"
        }
      },
      "investor__gpu_hour": {
        code: "B1",
        title: "投资人代运营 → 弹性卡时",
        tagline: "检验纯卡时能否撑起资金方回本",
        desc: "【B1 代运营基础型】1,500 万投资人共建 H20 集群，纯靠企业弹性 GPU 卡时出租，重点观察资金方回本周期是否过长。",
        config: {
          supplyMode: "investor",
          monetizationMode: "gpu_hour",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 76,
          accelMultiplier: 1.0,
          tokenPricePerM: 5.0,
          cardPriceDiscount: 96,
          operatorShare: 25,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          accountingMethod: "gross"
        }
      },
      "investor__token": {
        code: "B2",
        title: "投资人代运营 → 加速批发 Token",
        tagline: "加速提产值 · 缩短资金方回本至~32月",
        desc: "【B2 代运营飞轮型】投资人出资 1,500 万建 H20 推理节点，平台部署 2.4x 推理加速向头部模型厂商批发 Token，兼顾资金方回本与平台高净额毛利。",
        config: {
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
        }
      },
      "self__gpu_hour": {
        code: "C1",
        title: "自购重资产 → 弹性卡时",
        tagline: "传统算力租赁基准对照组",
        desc: "【C1 传统重资产对照】自有资金投入 1,500 万购置 H20 集群并全额计提表内折旧，靠 GPU 卡时出租回血，直观对比重资产与轻资产毛利差。",
        config: {
          supplyMode: "self",
          monetizationMode: "gpu_hour",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 78,
          accelMultiplier: 1.0,
          tokenPricePerM: 5.0,
          cardPriceDiscount: 96,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.55,
          accountingMethod: "gross"
        }
      },
      "self__token": {
        code: "C2",
        title: "自购重资产 → 加速批发 Token",
        tagline: "自有硬件靠软件加速突破毛利上限",
        desc: "【C2 自建 Token 工厂】自有资金建设 H20 推理集群并叠加 2.4x 推理加速引擎批发 Token，验证软件加速如何把重资产毛利从 20% 拉升至 40%+。",
        config: {
          supplyMode: "self",
          monetizationMode: "token",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 80,
          accelMultiplier: 2.4,
          tokenPricePerM: 5.6,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.50,
          accountingMethod: "gross"
        }
      }
    }
  }
};
