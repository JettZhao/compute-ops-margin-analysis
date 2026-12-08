// 匿名化行业基准数据与测算参数配置（2025-2026中国AI算力市场参考口径）

const GLOSSARY_TERMS = {
  "95 峰值计费": {
    full: "95th Percentile Bandwidth Billing（IDC 行业主流弹性带宽计费）",
    cat: "IDC 带宽计费",
    def: "机房每 5 分钟采样一次带宽峰值，月底把所有采样点从高到低排序，直接剔除最高那 5% 的突发尖峰（约 36 小时），按第 95% 位置的数值结账。非常适合大模型与算力平台“偶发拉取百 GB 权重镜像”的脉冲流量，比硬买 1G 固定独享带宽省钱 40%–60%。"
  },
  "推理运维带宽": {
    full: "平台中心网关流量 + 超额增容带宽 + 推理 SRE 运维人力",
    cat: "运营方交付成本拆解",
    wide: true,
    def: "需严格区分机房自带带宽与平台增量成本：<br>① <strong>机房标配基础公网带宽（如 100M）</strong>：在机柜托管时已包含（闲时机房直接免费复用沉没带宽；代运营机房随托管费归资方或从流水先扣），纯文本 Token 推理 88 卡满载仅需 ~3Mbps，基本不产生超额机房带宽费！<br>② <strong>运营方真正承担的部分</strong>：主要是<strong>平台统一多线 BGP API 网关流量、中心仓跨机房分发百 GB 模型权重流量（若未做本地缓存）、卖弹性容器时的超额扩容带宽，以及平台 SRE 与推理工程师运维分摊</strong>（其中 SRE 与技术运维人力占大头）。"
  },
  "出口带宽": {
    full: "North-South Public / BGP Egress Bandwidth（南北向公网出向带宽）",
    cat: "运营方承担 OpEx",
    wide: true,
    def: "指机房或平台 API 网关对外连接互联网客户（模型厂商/开发者）的运营商公网流量带宽（按月/按流量计费 OpEx），区别于机房内部连显卡的 IB 内网硬件。"
  },
  "运维带宽": {
    full: "Platform Egress Bandwidth & SRE Ops（南北向业务带宽与平台运维）",
    cat: "运营方承担 OpEx",
    wide: true,
    def: "指平台统一 API 网关公网/BGP 流量费、跨机房专线与权重分发流量费，加上远程 SRE 运维分摊（属持续性 OpEx，由运营方承担；不同于资方一次性购买的机房内网 IB 交换机硬件）。"
  },
  "边际电费": {
    full: "Marginal Electricity Cost（闲时接单增量电费底线）",
    cat: "供给侧定价底线",
    wide: true,
    def: "机房服务器买回上架后，硬件折旧、机柜月租和空载待机电费无论接不接单都在照付（沉没成本）；<strong>边际电费</strong>指显卡<strong>从“空载待机”变为“满载算任务”多消耗的那部分增量电费（含空调 PUE）</strong>。<br><strong>计算公式：</strong><code>单卡增量功耗(kW) × PUE × 电价</code>。<br>例：1 张 H20 接单比待机多耗电约 0.32kW × PUE 1.32 × ¥0.65/度 ≈ <strong>¥0.28–0.35 / 卡·时</strong>（4090 约 ¥0.28/时，H200 约 ¥0.45/时）。只要平台给的闲时拿卡价（如 ¥3.6/时）高于这三四毛钱的边际电费，原机房每接 1 小时都是纯增量现金回血。"
  },
  "平台留存差价": {
    full: "Net Spread / Take-Rate Revenue（净额法下平台留存毛差价）",
    cat: "核心财务口径",
    wide: true,
    def: "计算公式：<code>平台留存差价 = 向客户收取的售价 − 付给上游机房的拿卡成本</code>（例：售价 ¥7.20 − 有效拿卡 ¥3.87 = <strong>¥3.33/卡·时</strong>）。<br>在<strong>净额法</strong>下，付给机房的 ¥3.87 视为“代收代付过路钱”，留到平台自己口袋里支配的这 ¥3.33 才是平台的确认营收（即净额法毛利率的分母），再从中扣除平台自己的网关带宽与运维成本（¥0.79）得出毛利。"
  },
  "软件加速增值留存": {
    full: "Value-Added Spread from Inference Acceleration",
    cat: "核心财务口径",
    wide: true,
    def: "计算公式：<code>加速增值留存 = 单卡Token小时产值 − 底层有效拿卡成本</code>（例：加速 2.2x 后单卡每小时卖出 ¥11.88 Token − 拿卡成本 ¥3.87 = <strong>¥8.01/卡·时</strong>）。这是通过自研推理加速软件“点铁成金”多创造并留在平台侧的净增值收入（净额法分母）。"
  },
  "有效拿卡成本": {
    full: "Effective GPU Sourcing Cost（含冷启动与调度损耗的真实拿卡成本）",
    cat: "运营成本核算",
    wide: true,
    def: "计算公式：<code>有效拿卡成本 = 闲时裸采购单价 ÷ (1 − 调度与冷启动损耗率)</code>。<br>例：向上游机房按 ¥3.60/时付费，但拉镜像冷启动、切换排空有 7% 的时间没法向终端客户计费（买进 1 小时只能卖出 0.93 小时），因此每卖出 1 计费小时的真实拿卡成本上升为 <code>3.60 ÷ 0.93 = ¥3.87</code>。"
  },
  "4–5 折拿闲时卡": {
    full: "Off-Peak / Idle GPU Sourcing at 40%–50% Market Rate",
    cat: "供给采购核心机制",
    wide: true,
    def: `
      <div class="gt-sec"><strong>1. 付费模式：用了才付费（非固定包月租赁）</strong><br>主流采用<strong>按实际调度占用时长（分钟/小时）结算或按流水抽成</strong>——没客单时不占用、不付费，零空置风险；仅对凌晨 00:00–08:00 极低谷才会做 2.5–3.5 折时段买断。原机房闲着也是 0 收入，只要单价高于边际电费（¥0.28–0.45/卡·时）即纯赚。</div>
      <div class="gt-sec"><strong>2. 计算基准：</strong><code>闲时拿卡价 = 市场标准弹性按时价 × 40%~50%</code></div>
      <table class="gt-mini-table">
        <thead><tr><th>主流卡型</th><th>市面按时价</th><th>4–5折拿卡价</th><th>边际电费底线</th></tr></thead>
        <tbody>
          <tr><td>H200 (141G)</td><td>~¥22.0/时</td><td><strong>¥8.8–11.0/时</strong></td><td>~¥0.45/时</td></tr>
          <tr><td>H20 (96G)</td><td>~¥7.5/时 <small>(零售9.98)</small></td><td><strong>¥3.0–3.8/时</strong></td><td>~¥0.30/时</td></tr>
          <tr><td>昇腾 910B</td><td>~¥4.5/时</td><td><strong>¥1.8–2.3/时</strong></td><td>~¥0.33/时</td></tr>
          <tr><td>4090 / 5090</td><td>~¥1.9–2.1/时</td><td><strong>¥0.75–1.05/时</strong></td><td>~¥0.28/时</td></tr>
        </tbody>
      </table>
    `
  },
  "表内硬件折旧": {
    full: "On-Balance-Sheet Depreciation（资产负债表内固定资产折旧）",
    cat: "财务与资产准则",
    wide: true,
    def: "运营方自己出钱买服务器，硬件作为“固定资产”记在自己账上（表内）。<strong>核心影响：</strong>无论机器有没有客户用、哪怕空转 0 收入，每月都必须刚性计提折旧计入营业成本（例：1,500 万硬件按 5 年折旧每年刚性扣成本 300 万，按 3 年折旧每年扣 500 万），一旦利用率下滑，毛利率会迅速跌穿至负数。"
  },
  "表内折旧": {
    full: "On-Balance-Sheet Depreciation（资产负债表内固定资产折旧）",
    cat: "财务与资产准则",
    wide: true,
    def: "运营方自己出钱买服务器，硬件作为“固定资产”记在自己账上（表内）。<strong>核心影响：</strong>无论机器有没有客户用、哪怕空转 0 收入，每月都必须刚性计提折旧计入营业成本（例：1,500 万硬件按 5 年折旧每年刚性扣成本 300 万，按 3 年折旧每年扣 500 万），一旦利用率下滑，毛利率会迅速跌穿至负数。"
  },
  "硬件折旧表外化": {
    full: "Off-Balance-Sheet Depreciation（固定资产与折旧风险表外化）",
    cat: "财务与资产准则",
    wide: true,
    def: "服务器由外部 1–2 千万投资人或上游机房出资购买，资产和折旧记在<strong>出资方账上（运营方表外）</strong>。运营方仅按实际产出的算力/Token 流水与出资方按比例分润——<strong>有收入才分钱，没收入不背刚性折旧亏损</strong>。<br><span style='color:var(--rose);font-weight:600;'>审计红线：</span>若签了“固定金额刚性保底回报”，会计准则会将其重分类为表内租赁负债，表外优势立刻失效。"
  },
  "折旧表外化": {
    full: "Off-Balance-Sheet Depreciation（固定资产与折旧风险表外化）",
    cat: "财务与资产准则",
    wide: true,
    def: "服务器由外部 1–2 千万投资人或上游机房出资购买，资产和折旧记在<strong>出资方账上（运营方表外）</strong>。运营方仅按实际产出的算力/Token 流水与出资方按比例分润——<strong>有收入才分钱，没收入不背刚性折旧亏损</strong>。<br><span style='color:var(--rose);font-weight:600;'>审计红线：</span>若签了“固定金额刚性保底回报”，会计准则会将其重分类为表内租赁负债，表外优势立刻失效。"
  },
  "表外折旧": {
    full: "Off-Balance-Sheet Depreciation（固定资产与折旧风险表外化）",
    cat: "财务与资产准则",
    wide: true,
    def: "服务器由外部 1–2 千万投资人或上游机房出资购买，资产和折旧记在<strong>出资方账上（运营方表外）</strong>。运营方仅按实际产出的算力/Token 流水与出资方按比例分润——<strong>有收入才分钱，没收入不背刚性折旧亏损</strong>。<br><span style='color:var(--rose);font-weight:600;'>审计红线：</span>若签了“固定金额刚性保底回报”，会计准则会将其重分类为表内租赁负债，表外优势立刻失效。"
  },
  "表外融资租赁": {
    full: "名义表外、实质刚性负债的保底代运营陷阱",
    cat: "财务风控警示",
    def: "一旦运营方向投资人承诺“无论出租率多少每年保底固定回报”，就等价于向投资人借高息贷款买卡，下跌风险 100% 回到运营方自己身上。"
  },
  "CapEx": {
    full: "Capital Expenditure（资本性支出）",
    cat: "财务术语",
    def: "企业用于购买服务器、GPU 显卡、交换机、建机房等长期固定资产的一次性大额投入，需按年限计提折旧。"
  },
  "CAPEX": {
    full: "Capital Expenditure（资本性支出）",
    cat: "财务术语",
    def: "企业用于购买服务器、GPU 显卡、交换机、建机房等长期固定资产的一次性大额投入，需按年限计提折旧。"
  },
  "OpEx": {
    full: "Operating Expense（运营性支出）",
    cat: "财务术语",
    def: "日常维持集群运转的持续性费用，如电费、机柜租金、带宽费、运维人工及按量外采算力的费用。"
  },
  "OPEX": {
    full: "Operating Expense（运营性支出）",
    cat: "财务术语",
    def: "日常维持集群运转的持续性费用，如电费、机柜租金、带宽费、运维人工及按量外采算力的费用。"
  },
  "GMV": {
    full: "Gross Merchandise Volume（总交易流水）",
    cat: "财务术语",
    def: "算力平台向终端客户收取的全部交易总额（含需分给机房或投资人的部分），即总额法下的营收分母。"
  },
  "CAC": {
    full: "Customer Acquisition Cost（获客成本）",
    cat: "商业术语",
    def: "每获取一个付费客户所花费的营销投放、销售人力、渠道返点及免费体验金（Free Credits）成本。"
  },
  "DSO": {
    full: "Days Sales Outstanding（应收账款周转天数）",
    cat: "财务术语",
    def: "服务交付后平均需要多少天才能收回现金。DSO 越长，垫付上游机房/电费的资金占用和利息成本越高。"
  },
  "TCO": {
    full: "Total Cost of Ownership（总拥有成本）",
    cat: "财务术语",
    def: "硬件采购价 + 3–5 年内的电费、机柜托管、网络、运维与维护等全生命周期总支出。"
  },
  "MECE": {
    full: "Mutually Exclusive, Collectively Exhaustive",
    cat: "分析框架",
    def: "“相互独立、完全穷尽”的结构化拆解原则：分类之间不重叠，且合在一起覆盖全部可能场景。"
  },
  "SLA": {
    full: "Service Level Agreement（服务等级协议）",
    cat: "运营术语",
    def: "向客户承诺的可用性（如 99.9%）、延迟上限与故障赔付标准；违约通常需按比例扣减服务费。"
  },
  "MaaS": {
    full: "Model as a Service（模型即服务）",
    cat: "AI 商业",
    def: "直接将部署好的大模型封装成标准化 API（按 Token 计费）对外售卖，用户无需管理底层 GPU。"
  },
  "Serverless": {
    full: "无服务器弹性架构",
    cat: "云原生",
    def: "按实际调用量秒级自动扩缩容、无请求时自动缩容至 0 不占卡计费的弹性部署形态。"
  },
  "Burst": {
    full: "Bursting（突发波峰溢出扩容）",
    cat: "调度运营",
    def: "客户自有集群在流量尖峰被撑满时，将超出部分的请求瞬时溢出到第三方弹性算力池承接的机制。"
  },
  "Token": {
    full: "词元（大模型计费与推理最小单位）",
    cat: "大模型",
    def: "文本经分词后的基本单元（中文约 1 个汉字 ≈ 1.3–1.8 Token，英文约 1 个单词 ≈ 1.3 Token）。"
  },
  "KV Cache": {
    full: "Key-Value Cache（键值缓存）",
    cat: "推理加速",
    def: "大模型推理时缓存历史上下文的中间注意力计算结果，可避免多轮对话与相同前缀的重复 Prefill 计算。"
  },
  "PD 分离": {
    full: "Prefill / Decode Disaggregation（预填充与解码分离）",
    cat: "推理加速",
    def: "将算力密集的 Prefill 阶段与显存带宽密集的 Decode 阶段拆到不同 GPU 节点运行，消除相互阻塞，显著提升吞吐。"
  },
  "PD分离": {
    full: "Prefill / Decode Disaggregation（预填充与解码分离）",
    cat: "推理加速",
    def: "将算力密集的 Prefill 阶段与显存带宽密集的 Decode 阶段拆到不同 GPU 节点运行，消除相互阻塞，显著提升吞吐。"
  },
  "Prefill": {
    full: "预填充阶段（首字计算）",
    cat: "推理加速",
    def: "大模型一次性并行读取整个输入 Prompt 并生成首个输出 Token 的阶段，属于【算力密集型】计算。"
  },
  "Decode": {
    full: "解码生成阶段（逐字吐出）",
    cat: "推理加速",
    def: "大模型逐个 Token 自回归生成回复的阶段，每吐 1 个字都要把整网权重从显存读一遍，属于【显存带宽密集型】。"
  },
  "TTFT": {
    full: "Time To First Token（首字延迟）",
    cat: "推理指标",
    def: "用户发出请求到屏幕上吐出第一个字的时间，直接决定交互体感，头部大厂通常要求严控在 1 秒以内。"
  },
  "TPOT": {
    full: "Time Per Output Token（单字生成耗时）",
    cat: "推理指标",
    def: "首字之后平均每生成 1 个输出 Token 的间隔时间（毫秒），决定流式输出“打字机”的流畅速度。"
  },
  "Goodput": {
    full: "达标有效吞吐（SLA-Compliant Throughput）",
    cat: "推理指标",
    def: "在严格满足 TTFT 与 TPOT 延迟红线前提下的真实有效吞吐量，比单纯跑分吞吐更具商业变现意义。"
  },
  "Continuous Batching": {
    full: "连续批处理（动态组批）",
    cat: "推理加速",
    def: "在推理过程中随时将已完成请求踢出、立刻插入新请求补位，避免传统静态批处理“等最慢请求”造成的 GPU 空等。"
  },
  "Chunked Prefill": {
    full: "分块预填充",
    cat: "推理加速",
    def: "把超长 Prompt 切成小块与 Decode 交错执行，防止一条超长输入卡死同一张卡上其他用户的实时生成。"
  },
  "FP8": {
    full: "8-bit Floating Point（8位浮点量化）",
    cat: "推理加速",
    def: "将模型权重与计算从 16 位压缩至 8 位浮点，显存占用减半且 Hopper 架构原生算力翻倍，几乎无精度损失。"
  },
  "W4A8": {
    full: "Weight 4-bit / Activation 8-bit 混合量化",
    cat: "推理加速",
    def: "权重压缩至 4 比特、激活保持 8 比特的量化方案，大幅降低显存带宽压力，显著提升 Decode 并发吞吐。"
  },
  "INT4": {
    full: "4-bit Integer（4位整数量化）",
    cat: "推理加速",
    def: "将模型参数压缩至 4 比特整数（如 AWQ/GPTQ），可把显存占用压至原版的 1/4，适合中小卡跑大模型。"
  },
  "BF16": {
    full: "Brain Floating Point 16（16位脑浮点）",
    cat: "大模型",
    def: "大模型训练与原生推理的基准精度格式，精度稳健但显存占用是 FP8 的 2 倍、INT4 的 4 倍。"
  },
  "MoE": {
    full: "Mixture of Experts（混合专家架构）",
    cat: "大模型",
    def: "总参数极大（如 671B）但每次推理仅激活其中一小部分专家参数的架构，高显存占用、低单次计算量。"
  },
  "MTP": {
    full: "Multi-Token Prediction（多词元预测）",
    cat: "推理加速",
    def: "模型一次前向传播同时预测多个后续 Token 并并行验证的加速机制（DeepSeek-V3/R1 原生支持）。"
  },
  "Speculative": {
    full: "Speculative Decoding（投机解码）",
    cat: "推理加速",
    def: "用极快的小草稿模型先猜几个词，再由大模型一次并行校验，在不改变输出分布的前提下提速 1.3x–1.8x。"
  },
  "CoT": {
    full: "Chain of Thought（长思考链推理）",
    cat: "大模型",
    def: "如 R1 类模型先输出数千字内部思考过程再给答案的模式，输出 Token 暴增，极度消耗 Decode 带宽。"
  },
  "PUE": {
    full: "Power Usage Effectiveness（电能利用效率）",
    cat: "机房基建",
    def: "机房总耗电 ÷ IT 设备耗电。PUE = 1.32 意味着服务器每用 1 度电，空调和配电还要多耗 0.32 度电，越接近 1 越省电。"
  },
  "HBM3e": {
    full: "High Bandwidth Memory 3E（高带宽显存）",
    cat: "硬件架构",
    def: "H200 搭载的最新堆叠高带宽显存（单卡 141GB、4.8 TB/s 带宽），直接决定大模型 Decode 吐字速度上限。"
  },
  "HBM3": {
    full: "High Bandwidth Memory 3（第三代高带宽显存）",
    cat: "硬件架构",
    def: "H20 / H100 搭载的数据中心级高带宽显存（H20 单卡 96GB、3.6 TB/s），远高于消费卡 GDDR6X 的 1 TB/s。"
  },
  "IB": {
    full: "InfiniBand（机房内部服务器间超高速互联硬件 · 非公网宽带）",
    cat: "资方承担硬件 CapEx",
    wide: true,
    def: "<strong>注意：IB 不是上互联网的“上下行公网带宽”！</strong><br>它是机房内部把多台 GPU 服务器拼成一台“超级计算机”的<strong>内网物理硬件（400G/800G IB 网卡、IB 交换机与光模块，属东西向算力互联）</strong>，用于多机并行跑 671B 大模型或 PD 分离时秒传海量张量。<br><strong>为何归资方承担：</strong>IB 网卡插在服务器内、交换机装在机柜顶，是点亮智算集群不可分割的<strong>一次性固定资产（CapEx，占总投资约 10%–12%）</strong>，产权随服务器一并归投资人所有。"
  },
  "RDMA": {
    full: "Remote Direct Memory Access（远程直接内存访问）",
    cat: "集群网络",
    def: "绕过 CPU 直接在两台服务器的内存/显存之间高速传数据的技术，用于加速跨节点 KV Cache 传输与权重分发。"
  },
  "NVLink": {
    full: "NVIDIA 高速卡间直连总线",
    cat: "硬件架构",
    def: "英伟达数据中心卡（H20/H200）专属的 900 GB/s 卡间高速互联，远快于消费卡 4090 的 PCIe 通道。"
  },
  "PCIe": {
    full: "Peripheral Component Interconnect Express",
    cat: "硬件架构",
    def: "通用主板扩展总线（消费级 4090/5090 依赖它做多卡通信），带宽远低于 NVLink，是大模型跨卡并行瓶颈。"
  },
  "NVMe": {
    full: "Non-Volatile Memory Express（高速固态存储协议）",
    cat: "硬件架构",
    def: "超高读写速度的本地 SSD 阵列，用于在机房本地缓存百 GB 大模型权重与分层 KV Cache，加速秒级冷启动。"
  },
  "MIG": {
    full: "Multi-Instance GPU（硬件级多实例切片）",
    cat: "调度虚拟化",
    def: "英伟达硬件级切卡技术，可将 1 张大显存数据中心卡硬隔离成多个独立小 GPU 实例，实现多租户安全混部。"
  },
  "MPS": {
    full: "Multi-Process Service（多进程并发共享）",
    cat: "调度虚拟化",
    def: "允许多个推理进程并发共享同一张 GPU 的 SM 计算单元与显存，提升碎片任务下的真实算力利用率。"
  },
  "SM": {
    full: "Streaming Multiprocessor（流式多处理器）",
    cat: "硬件架构",
    def: "GPU 内部执行并行计算的核心计算阵列；SM 利用率反映显卡核心真正在干活的时间比例。"
  },
  "SRE": {
    full: "Site Reliability Engineering（站点可靠性工程）",
    cat: "运维管理",
    def: "负责智算集群稳定性、故障自愈、监控告警与容量规划的工程团队；“单名 SRE 管卡数”直接决定人工成本。"
  },
  "AIOps": {
    full: "AI for IT Operations（智能自动化运维）",
    cat: "运维管理",
    def: "用自动化脚本与算法自动巡检慢卡、隔离故障 GPU 并秒级漂移任务，替代低效的机房驻场人工救火。"
  },
  "XID": {
    full: "NVIDIA GPU 硬件/驱动错误代码",
    cat: "运维管理",
    def: "显卡发生显存 ECC 故障、掉卡或总线异常时系统上报的诊断码，AIOps 通过监听关键 XID 实现秒级摘除故障机。"
  },
  "TDP": {
    full: "Thermal Design Power（热设计功耗）",
    cat: "硬件架构",
    def: "单张 GPU 在高负载下的标称散热功耗（如 H20 约 300–400W），用于测算机柜功率密度与年度电费。"
  },
  "Power Cap": {
    full: "GPU 动态功耗封顶",
    cat: "节能降本",
    def: "通过驱动接口在低谷闲置期主动限制 GPU 最高功耗上限，可削减 30%–45% 的空载待机电费。"
  },
  "BGP": {
    full: "Border Gateway Protocol（多线融合带宽）",
    cat: "网络工程",
    def: "联通电信/联通/移动多运营商的高质量公网带宽，价格较贵但跨网延迟低，集中采购可显著压降 API 出向流量费。"
  },
  "TLS": {
    full: "Transport Layer Security（HTTPS 加密传输）",
    cat: "网络工程",
    def: "API 请求的加密握手协议；在边缘网关就近终止 TLS 可显著降低公网延迟与中心机房转发开销。"
  },
  "Webhook": {
    full: "事件回调通知接口",
    cat: "调度系统",
    def: "上游闲时机房在收回显卡前 30–60 秒主动向调度平台推送的预警消息，用于触发请求排空与无感漂移。"
  },
  "CANN": {
    full: "华为昇腾异构计算架构（对标 CUDA）",
    cat: "国产算力",
    def: "昇腾 NPU 的底层算子与驱动软件栈，在 910B/910C 上跑开源大模型需针对 CANN 做推理加速算子适配。"
  },
  "MindIE": {
    full: "华为昇腾大模型推理引擎",
    cat: "国产算力",
    def: "面向昇腾 910B/910C 的高性能大模型推理加速套件，类似英伟达生态下的 TensorRT-LLM / SGLang。"
  },
  "NCCL": {
    full: "NVIDIA Collective Communications Library",
    cat: "集群网络",
    def: "英伟达多卡/多机集合通信库，新机房并网压测必跑 NCCL AllReduce 带宽测试以揪出慢卡与坏网卡。"
  },
  "FlashMLA": {
    full: "多头潜在注意力高效算子（DeepSeek 开源）",
    cat: "推理加速",
    def: "针对 DeepSeek MLA 架构在 Hopper GPU 上深度手写的底层融合内核，大幅压缩长上下文推理显存访存开销。"
  }
};

const BENCHMARK_DATA = {
  // 顶部 MECE 3×2 六格毛利卡片（A1–C2）的点击公式展开与参数溯源审计数据
  // tagType: "sourced" (有公开数据来源) | "estimated" (行业经验预估) | "target" (需运营努力达成)
  kpiAudits: {
    idle__gpu_hour: {
      id: "idle__gpu_hour",
      code: "A1",
      title: "A1 · 多机房闲时聚合 → 企业弹性 GPU 卡时",
      grossRange: "28% – 42%",
      netRange: "60% – 75%",
      unitBase: "测算基准：单张聚合 H20 卡每计费小时（标准化单位经济模型；4090/5090 池比例结构相近）",
      grossFormula: "总额法毛利率 = (弹性售价 ¥7.20 − 有效拿卡成本 ¥3.87 − 运维网关带宽 ¥0.79) ÷ ¥7.20 = 35.3%",
      netFormula: "净额法毛利率 = (平台留存差价 ¥3.33 − 运维网关带宽 ¥0.79) ÷ ¥3.33 = 76.3%（含长尾售后摊销约 60%–75%）",
      caveat: "说明：有效拿卡成本 ¥3.87 = 闲时裸采购价 ¥3.60 ÷ (1 − 7% 冷启动及调度损耗)，未计费的切换等待时间直接抬高单位拿卡成本。",
      params: [
        {
          name: "弹性 GPU 卡时对外售价",
          value: "¥7.20/卡·时（约为公有云按量价 4 折 · 垂直云 7.2 折）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "具备显著价格穿透力：① 对比一线大厂公有云按量目录价（约 ¥15–20/卡·时）便宜 55%+；② 对比 AutoDL 等垂直云零售价（H20 ¥9.98/h）便宜 ~28%；③ 与线下整机包月折算单价（¥4.2万/月≈¥7.2/h）持平，但客户按秒付费无需承担夜间空置浪费，综合账单比包月再省 40%–50%。",
          sourceRefs: [
            { label: "AutoDL 算力云官网（H20 零售 ¥9.98/h · 4090 ¥1.88/h）", url: "https://www.autodl.com/" },
            { label: "阿里云 / 火山引擎 GPU 按量实例报价体系", url: "https://www.volcengine.com/" }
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
          value: "包月基准价的 48%（¥3.60/时）",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "需强商务 BD 与峰谷竞价机制把拿卡价压到 ¥3.0–3.8/时（远低于零售价 ¥9.98，略高于边际电费 ¥0.30）；若拿卡成本谈到 ¥5.5+ 毛利即跌破 20%"
        },
        {
          name: "跨机房无感容灾与按秒弹性体验",
          value: "抢占违约率 <0.5% · 秒级扩缩",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "用调度软件把不稳定的闲时卡封装成稳定 Serverless 容器，让客户用“裸机批发价”享受到“按秒计费零空置”的体验，从而在日常（而非仅大厂缺卡时）持续抢走公有云与包月长租客户"
        }
      ]
    },
    idle__token: {
      id: "idle__token",
      code: "A2",
      title: "A2 · 多机房闲时聚合 → 开源加速批发 Token",
      grossRange: "42% – 62%",
      netRange: "72% – 86%",
      unitBase: "测算基准：单张闲时聚合 H20 卡跑开源大模型 + 自研加速引擎，向头部模型厂商批发 Token（每小时口径）",
      grossFormula: "总额法毛利率 = (单卡Token产值 ¥11.88 − 有效拿卡成本 ¥3.87 − 推理运维带宽 ¥1.31) ÷ ¥11.88 = 56.4%",
      netFormula: "净额法毛利率 = (软件加速增值留存 ¥8.01 − 推理运维带宽 ¥1.31) ÷ ¥8.01 = 83.6%（区间 72%–86%）",
      caveat: "关键推导：单卡小时产值 ¥11.65 = 开源生产基线 460 tok/s（vLLM/SGLang FP8）× 自研工程调优倍率 1.35x × 3600秒 ÷ 10⁶ × 批发均价 ¥5.2/百万Token。注：并非比模型原厂快 2 倍，而是相比开源默认配置多榨出 30%–45% 系统增益（追平原厂水平），核心靠“5折闲时卡 + 潮汐波峰复用”形成对原厂自建波峰卡的成本优势！",
      params: [
        {
          name: "头部模型厂商对外 API 零售参考价",
          value: "加权约 ¥9–¥14/百万Token",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "三家主流模型官方开放平台实时定价（智谱 GLM 旗舰输入 ¥8/输出 ¥28，Kimi 推理旗舰输入 ¥6.5/输出 ¥27，DeepSeek 旗舰高峰输出 ¥27/闲时 5 折），按 3:1 输入输出加权约 ¥9–14/百万Token。",
          sourceRefs: [
            { label: "DeepSeek 官方 API 定价文档", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "智谱 AI BigModel 开放平台计费标准", url: "https://open.bigmodel.cn/pricing" },
            { label: "月之暗面 Kimi 开放平台计费文档", url: "https://platform.moonshot.cn/docs/pricing/chat" }
          ]
        },
        {
          name: "H20 单卡开源生产基准吞吐 (1.0x)",
          value: "460 tok/s/卡（vLLM/SGLang FP8 基线）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考 DeepSeek 开源周公开推理账单（8卡 H800 生产并发 Prefill 73.7k / Decode 14.8k tok/s，KV缓存命中 56.3%）及 SGLang/vLLM 官方 H20 FP8 标准开箱基准折算（若朴素 BF16 未优化则仅 ~300 tok/s，记为 0.7x）。",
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
          name: "自研推理工程调优倍率（相对开源标准基线）",
          value: "1.35x（务实区间 1.20x – 1.55x）",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "实事求是口径：不可能比头部模型原厂快 2 倍，而是通过全局 Prefix KV 缓存路由、PD 动态配比与异构散卡驯化，比开源默认开箱配置提升 25%–50%（追平大厂原厂自研水平；相当于比传统企业朴素 BF16 部署快 ~2x）"
        },
        {
          name: "低价闲时算力池供给与波峰承接",
          value: "拿卡 ≤48% 市场价 + 满足大厂 TTFT",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "若全用高价卡或大厂严苛首字延迟导致 Batch 拉不满，总额法毛利会回落至 35%–42%"
        }
      ]
    },
    idle__maas: {
      id: "idle__maas",
      code: "A3",
      title: "A3 · 多机房闲时聚合 → 直面中小 B / 开发者 MaaS",
      grossRange: "48% – 66%",
      netRange: "74% – 86%",
      unitBase: "测算基准：单张闲时聚合 H20 卡跑开源大模型 + 1.30x 工程调优（相对 SGLang 基线），向中小 B / 开发者零售 API",
      grossFormula: "总额法毛利率 = (单卡MaaS产值 ¥15.50 − 有效拿卡成本 ¥3.87 − 运维公网带宽 ¥2.33) ÷ ¥15.50 = 60.0%（扣 12% 获客赠金后净贡献 ~48%）",
      netFormula: "净额法毛利率 = (平台加速与零售留存 ¥11.68 − 运维公网带宽 ¥2.33) ÷ ¥11.68 = 80.1%（区间 74%–86%）",
      caveat: "警惕“高毛利、低净利”陷阱：零售均价（¥7.2/百万）虽比大厂批发高 44%，但长尾模型显存空转率高、免费体验金与开发者获客（CAC）往往吃掉 10%–18% 营收，必须核对扣完营销后的净贡献毛利。",
      params: [
        {
          name: "第三方开源 MaaS 平台公开零售价",
          value: "加权约 ¥7.2/百万Token（官方价 7–8 折）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考硅基流动、DeepSeek、智谱 BigModel、Kimi 公开 API 零售价目表，第三方聚合 MaaS 通常以官方标准价 70%–85% 切入抢占开发者。",
          sourceRefs: [
            { label: "DeepSeek 官方 API 定价文档", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "智谱 AI BigModel 开放平台计费标准", url: "https://open.bigmodel.cn/pricing" },
            { label: "硅基流动等第三方开源 MaaS 平台公开价目", url: "https://siliconflow.cn/" }
          ]
        },
        {
          name: "H20 单卡原生吞吐基准",
          value: "300 tok/s/卡（输入输出加权）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考 DeepSeek 开源周公开吞吐与 SGLang/vLLM 官方 H20 FP8 压测基准。",
          sourceRefs: [
            { label: "DeepSeek 官方推理账单披露 (GitHub)", url: "https://github.com/deepseek-ai/open-infra-index" },
            { label: "SGLang 官方 Benchmark (GitHub)", url: "https://github.com/sgl-project/sglang" }
          ]
        },
        {
          name: "流式公网带宽、API网关与长尾工单运维",
          value: "¥2.33/卡·时（占流水 ~15%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "零散中小 B 公网直连带宽成本 + 7×24 开发者工单与监控支持，高于大厂专线批发（~11%）"
        },
        {
          name: "开发者获客（CAC）与免费体验金折让",
          value: "占流水 10%–18%（经营费用侧）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "开发者社区拉新、注册送 Token 额度及代理渠道返点，虽计入销售费用/收入抵减但直接决定真实净利"
        },
        {
          name: "长尾模型 Serverless 秒级唤醒 + 1.30x 调优",
          value: "有效利用率 ≥66% + 工程增益 ≥1.30x",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "中小 B 客户自建往往只能跑在朴素未优化状态（0.7x），平台做到开源基线 1.30x 即具备近 2 倍于普通企业自建的吞吐性价比，但需靠 Serverless 唤醒消灭长尾模型空转"
        }
      ]
    },
    investor__gpu_hour: {
      id: "investor__gpu_hour",
      code: "B1",
      title: "B1 · 1–2千万投资人代运营 → 企业弹性 GPU 卡时",
      grossRange: "18% – 28%",
      netRange: "55% – 72%",
      unitBase: "测算基准：投资人出资 ¥1,500万（11台 H20 / 88卡），纯靠弹性卡时变现年流水 ¥405万，平台纯分润 25%",
      grossFormula: "总额法毛利率 = (年卡时流水 405万 − 资金方75%分成 303.8万 − 平台运维带宽 25.1万) ÷ 405万 = 18.8%",
      netFormula: "净额法毛利率 = (平台分成收入 101.3万 − 平台运维带宽 25.1万) ÷ 101.3万 = 75.2%（含专属客户支持后 55%–72%）",
      caveat: "核心痛点：纯卖卡时单卡小时产值受限于市场租金（¥7.2/时），资金方扣电费机柜后年净现金流仅 ~¥258万，静态回本拉长至 5 年以上，难以形成持续募卡飞轮。",
      params: [
        {
          name: "1,500万投资节点多卡型配置",
          value: "H20约11台 · H200约4–5台 · 昇腾910B约8台",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "按智算节点公开 CAPEX 结构（服务器占 75%–78%，网络存储配电占 22%–25%）核算各主流卡型规模。",
          sourceRefs: [
            { label: "财联社 / 36氪 · H20 & H200 渠道报价与节点拆解", url: "https://www.cls.cn/" },
            { label: "AutoDL 算力云官网 · 弹性 GPU 按时价目表", url: "https://www.autodl.com/" }
          ]
        },
        {
          name: "弹性 GPU 卡时对外售价",
          value: "¥7.20/卡·时（H20 市场弹性基准）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "对标国内主流弹性算力云公开价目表与 B 端企业长短租折扣行情。",
          sourceRefs: [
            { label: "AutoDL / 火山引擎 GPU 公开定价体系", url: "https://www.volcengine.com/" }
          ]
        },
        {
          name: "纯卡时代运营分成比例",
          value: "运营方 25% / 资金方 75%",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "纯卡时租赁技术附加值偏低，资金方议价权较强，平台分成通常压在 20%–28%"
        },
        {
          name: "平台直接运维与出口带宽",
          value: "¥25.1万/年（占总流水 6.2%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "按出口带宽占流水 3.2%（¥13.0万）+ 远程运维分摊 ¥1.1万/台·年（¥12.1万）估算"
        },
        {
          name: "集群年化利用率与非保底底线",
          value: "利用率 ≥76% 且严禁刚性保底",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "必须通过大客长约维持高利用率，同时绝不签固定回报保底，否则容易在行情低谷倒贴折旧"
        }
      ]
    },
    investor__token: {
      id: "investor__token",
      code: "B2",
      title: "B2 · 1–2千万投资人代运营 → 开源加速批发 Token",
      grossRange: "22% – 35%",
      netRange: "65% – 82%",
      unitBase: "测算基准：投资人出资 ¥1,500万（11台 H20 / 88卡），部署 1.40x 推理调优（相对开源 FP8 基线）批发 Token 年流水 ¥776万，平台分润 30%",
      grossFormula: "总额法毛利率 = (年总流水 776万 − 资金方70%分成 543万 − 平台运维与实施摊销 51万) ÷ 776万 = 23.5%",
      netFormula: "净额法毛利率 = (平台分成收入 233万 − 平台运维与实施摊销 51万) ÷ 233万 = 78.1%（计入专属交付支持后 65%–82%）",
      caveat: "规模飞轮关键：靠加速软件把单台年产值从 ¥37万拉升至 ¥78万，资金方扣电柜后年净现金流达 ~¥556万（约 32 个月回本），同时平台享有轻资产高净额毛利。",
      params: [
        {
          name: "1,500万投资节点多卡型配置（H20/H200/昇腾/4090）",
          value: "H20约11台 · H200约4–5台 · 昇腾910B约8台",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "按智算节点公开 CAPEX 结构（服务器占 75%–78%，网络存储配电占 22%–25%）：1,500 万可配约 11 台 H20（¥110万/台）、4–5 台 H200（¥250万+/台）、8 台昇腾 910B（¥130–160万/台）、5–6 台昇腾 910C 或 54 台 4090/5090（¥22万/台）。",
          sourceRefs: [
            { label: "财联社 / 36氪 · H20 & H200 整机渠道报价与千万级节点拆解", url: "https://www.cls.cn/" },
            { label: "国内算力云公开行情 · 昇腾 910B/910C 整机采购与租赁报价", url: "https://36kr.com/" }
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
          source: "叠加自研推理加速把集群产值翻倍后，平台议价权显著增强，分成可谈到 30%–35%"
        },
        {
          name: "运营方直接运维与出口带宽",
          value: "¥47.3万/年（占总流水 5.5%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "按出口带宽占流水 3.2%（¥27.5万）+ 远程运维/监控分摊 ¥1.8万/台·年（¥19.8万）估算"
        },
        {
          name: "推理调优 1.40x + 利用率 ≥78% + 非保底",
          value: "追平原厂吞吐 · 资金方 ~34 月回本且 0 保底",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "相比开源标准基线多压榨 35%–40% 吞吐（追平模型原厂自研水平）并靠混部稳住 78% 利用率，驱动投资人接受纯分润持续复投"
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
    investor__maas: {
      id: "investor__maas",
      code: "B3",
      title: "B3 · 1–2千万投资人代运营 → 直面中小 B / 开发者 MaaS",
      grossRange: "22% – 36%",
      netRange: "62% – 78%",
      unitBase: "测算基准：投资人出资 ¥1,500万（11台 H20 / 88卡），直面中小 B 零售 API 年流水 ¥820万（单价高但利用率 65%），平台分润 32%",
      grossFormula: "总额法毛利率 = (年MaaS流水 820万 − 资金方68%分成 557.6万 − 平台运维与公网带宽 65.6万) ÷ 820万 = 24.0%",
      netFormula: "净额法毛利率 = (平台分成收入 262.4万 − 平台运维与公网带宽 65.6万) ÷ 262.4万 = 75.0%（含长尾售后与赠金抵减 62%–78%）",
      caveat: "与 B2 的权衡：B3 摆脱了单一模型大厂买方垄断，单价更高；但因中小 B 流量分散、长尾模型占用显存导致利用率低于 B2，需要更强的开发者生态与“哑铃策略（大厂托底+中小B提毛利）”混部。",
      params: [
        {
          name: "1,500万投资节点多元卡型配置",
          value: "H20约11台 · H200约4–5台 · 昇腾910B约8台",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "同 B2，按 76%–78% 硬件采购占比与公开渠道整机价格测算。",
          sourceRefs: [
            { label: "财联社 / 36氪 · H20 & H200 & 昇腾整机渠道报价", url: "https://www.cls.cn/" }
          ]
        },
        {
          name: "面向中小 B / 开发者公开 API 零售价",
          value: "加权 ¥7.2/百万Token（高于大厂批发）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "对标主流开源大模型官方及第三方 MaaS 平台公开定价（7–8 折切入中小 B 客户）。",
          sourceRefs: [
            { label: "DeepSeek 官方 API 定价文档", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "智谱 AI BigModel 开放平台计费标准", url: "https://open.bigmodel.cn/pricing" }
          ]
        },
        {
          name: "代运营分成比例与公网/工单成本",
          value: "平台分成 32% · 运维公网占流水 8%",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "平台自建开发者品牌与渠道获客，分成通常比大厂代运营高 2–5pct，但需承担更高公网带宽与工单运维"
        },
        {
          name: "长尾模型利用率与获客留存效率",
          value: "综合利用率 ≥65% · 赠金控在 ≤10%",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "需靠高频 AI Agent / 垂直 SaaS 客户形成复购，让资金方维持 ~35 个月内回本"
        }
      ]
    },
    self__gpu_hour: {
      id: "self__gpu_hour",
      code: "C1",
      title: "C1 · 对照组：自购重资产 → 企业弹性 GPU 卡时",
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
          source: "H20 8卡均载 ~3.2kW × PUE 1.32 × 工业电价 ¥0.65–0.80/度（约 ¥2.4万/年）+ 8–10kW 高密 42U 机柜分摊 ¥2.2万/年。",
          sourceRefs: [
            { label: "国家电网/省发改委 · 工商业分时电价目录", url: "https://www.ndrc.gov.cn/" },
            { label: "NVIDIA H20 硬件规格（TDP 300–400W/卡）", url: "https://www.nvidia.com/" }
          ]
        },
        {
          name: "服务器会计折旧年限",
          value: "5 年直线折旧（25万/年）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "A 股上市算力租赁及 AIDC 公司固定资产（服务器/电子设备）普遍采用 3–5 年折旧（润泽科技核心算力设备 5 年），纯转租毛利区间 15%–25%。",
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
    self__token: {
      id: "self__token",
      code: "C2",
      title: "C2 · 对照组：自购重资产 → 开源加速批发 Token",
      grossRange: "35% – 52%",
      netRange: "不适用（自持硬件）",
      unitBase: "测算基准：单台自购 H20 8卡整机（落地价 ¥125万，5年折旧），部署 1.35x 工程调优批发 Token（年度口径）",
      grossFormula: "总额法毛利率 = (年Token产值 58.6万 − 年硬件折旧 25.0万 − 电费机柜 4.6万 − 推理运维带宽 4.0万) ÷ 58.6万 = 42.7%",
      netFormula: "净额法：不适用（自持固定资产，全额确认 Token 营收与表内硬件折旧）",
      caveat: "对比价值：与 C1 同一台自购硬件，仅凭“推理加速软件把卡时转为 Token”，毛利率即从 20.1% 跃升至 45.7%；但重资产扩张受限于自有资本且需自担 3 年硬件贬值风险。",
      params: [
        {
          name: "H20 8卡整机落地价与 5 年会计折旧",
          value: "¥125万/台 → ¥25.0万/年折旧",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "整机渠道落地价与 A 股上市算力公司电子设备 5 年折旧会计政策一致。",
          sourceRefs: [
            { label: "财联社 · H20 服务器报价报道", url: "https://www.cls.cn/" },
            { label: "巨潮资讯网 · 润泽科技(300442) / 协创数据(300857) 年报", url: "http://www.cninfo.com.cn/" }
          ]
        },
        {
          name: "单卡基准推理吞吐与模型公开 API 价",
          value: "300 tok/s/卡 · 零售加权 ¥9–14/百万",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考 DeepSeek 开源周公开推理账单、SGLang/vLLM 压测基准及 DeepSeek/智谱/Kimi 官方定价。",
          sourceRefs: [
            { label: "DeepSeek 官方推理账单与 API 定价", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "SGLang 官方 Benchmark (GitHub)", url: "https://github.com/sgl-project/sglang" }
          ]
        },
        {
          name: "模型厂商 Token 批发价与推理运维带宽",
          value: "批发 ¥5.0/百万 · 运维带宽 ¥4.2万/台·年",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "按零售价约 48% 批发结算，推理网关/KV存储与流式出口带宽约占产值 6.7%"
        },
        {
          name: "自研推理调优倍率 × 全年利用率",
          value: "开源基线 1.35x × 利用率 78%",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "相对开源 SGLang/vLLM 默认基线提升 35%；若退化为未量化朴素 BF16 部署（0.7x），年产值仅 ~¥30万，难以覆盖折旧与电费"
        }
      ]
    },
    self__maas: {
      id: "self__maas",
      code: "C3",
      title: "C3 · 对照组：自购重资产 → 直面中小 B / 开发者 MaaS",
      grossRange: "40% – 58%",
      netRange: "不适用（自持硬件）",
      unitBase: "测算基准：单台自购 H20 8卡整机（落地价 ¥125万，5年折旧），2.0x 加速直供中小 B MaaS，利用率 65%（年度口径）",
      grossFormula: "总额法毛利率 = (年MaaS产值 68.0万 − 年硬件折旧 25.0万 − 电费机柜 4.6万 − 公网运维带宽 6.8万) ÷ 68.0万 = 46.5%",
      netFormula: "净额法：不适用（自持固定资产，全额确认 MaaS 零售收入与表内折旧）",
      caveat: "模式特征：典型大厂公有云 MaaS 或重资产头部推理云打法——毛利率高但前期需同时砸钱买卡 + 砸钱做开发者生态，若获客爬坡慢，前期折旧空转亏损极重。",
      params: [
        {
          name: "H20 8卡整机落地价与 5 年会计折旧",
          value: "¥125万/台 → ¥25.0万/年折旧",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "同 C1/C2，整机报价参考财联社/36氪，5 年折旧参考 A 股上市算力公司年报。",
          sourceRefs: [
            { label: "巨潮资讯网 · 润泽科技(300442) / 协创数据(300857) 年报", url: "http://www.cninfo.com.cn/" }
          ]
        },
        {
          name: "面向开发者 API 零售定价基准",
          value: "加权 ¥7.2/百万Token（官方价 7–8 折）",
          tagType: "sourced",
          tagLabel: "有数据来源",
          source: "参考 DeepSeek / 智谱 / Kimi / 硅基流动公开 API 零售价目。",
          sourceRefs: [
            { label: "DeepSeek 官方 API 定价文档", url: "https://api-docs.deepseek.com/quick_start/pricing" },
            { label: "月之暗面 Kimi 开放平台计费文档", url: "https://platform.moonshot.cn/docs/pricing/chat" }
          ]
        },
        {
          name: "公网流式带宽与开发者工单支持",
          value: "¥6.8万/台·年（约占产值 10%）",
          tagType: "estimated",
          tagLabel: "行业预估",
          source: "公网 API 出口带宽、鉴权计费网关及中小 B 客户运维摊销"
        },
        {
          name: "开发生态流量爬坡与 1.30x 推理调优",
          value: "利用率 ≥65% + 调优 ≥1.30x",
          tagType: "target",
          tagLabel: "需努力做到",
          source: "重资产自持一旦开发者调用量起不来（利用率 <45%），高单价也救不了刚性折旧"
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
      summary: "联合具备 1,000–2,000 万元资金实力的产业投资人/高净值资金方出资购卡建节点（涵盖 H200、H20、华为昇腾 910B/910C 及 4090/5090 等多元推理卡型），由运营方全权代运营。",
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
      tag: "较开源默认 +30%~50% · 追平原厂",
      summary: "在异构/闲时算力上预部署主流开源基座，叠加 PD 分离、FP8/W4A8 量化、全局 KV Cache 路由与慢卡隔离（并非比模型原厂快 2 倍，而是把分散异构卡调优到追平头部原厂 95%–105% 的吞吐效率，比普通企业朴素部署快 ~2x）。",
      costStructure: "3–6 名核心推理系统工程师团队研发投入；代码一套适配可同时放大数千张托管/闲时显卡的产出。",
      marginImpact: "【第一技术杠杆】若仅用朴素未优化部署（0.7x），卖 Token 产值甚至不如直接租卡；比开源标准基线多榨出 1.3x–1.5x 增益并结合低价闲时/错峰算力，才能把毛利率推升至 40%–60%。",
      risks: "开源框架（SGLang/vLLM）迭代极快，必须深耕“跨机房异构散卡适配 + 业务级全局 Prefix 缓存 + 国产卡算子调优”才能维持工程代差。"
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

  // MECE 3×2 六大商业组合深度对比表（与 Section 05 模拟器 A1–C2 严格一一对应）
  directions: [
    {
      id: "idle__gpu_hour",
      code: "A1",
      rowGroup: "A. 多机房闲时聚合",
      colGroup: "1. 企业弹性 GPU 卡时",
      badge: "A1 · 轻资产调度型",
      name: "闲时聚合 → 企业弹性 GPU 卡时",
      supply: "多企业/IDC/科研闲时余量并网（零 CapEx）",
      billing: "按秒/按小时弹性 GPU 容器 / Serverless",
      grossMarginGross: "28% – 42%",
      grossMarginNet: "60% – 75%",
      capexIntensity: "极轻（零硬件折旧）",
      investorPayback: "无资金方（原机房纯边际增收）",
      keyLever: "4–5 折低价拿闲时卡、跨机房潮汐复用、秒级冷启动",
      marginKiller: "跨网流量费、抢占中断 SLA 赔付、卡时单价透明比价",
      color: "#38bdf8",
      recommended: false
    },
    {
      id: "idle__token",
      code: "A2",
      rowGroup: "A. 多机房闲时聚合",
      colGroup: "2. 开源加速批发 Token",
      badge: "A2 · 极致套利（毛利天花板）",
      name: "闲时聚合 → 开源加速批发 Token",
      supply: "低价闲时算力池 + 自研推理加速栈",
      billing: "按百万 Token 批发给头部模型厂商（波峰/差价）",
      grossMarginGross: "42% – 62%",
      grossMarginNet: "72% – 86%",
      capexIntensity: "极轻（硬件归原主，技术溢价全沉淀）",
      investorPayback: "无资金方（最高单位资本回报）",
      keyLever: "低折拿卡 + 异构卡调优至开源基线 1.35x（追平原厂）+ KV 缓存",
      marginKiller: "闲时抢占与大厂严苛 TTFT 冲突、API 零售价持续雪崩",
      color: "#10b981",
      recommended: true
    },
    {
      id: "idle__maas",
      code: "A3",
      rowGroup: "A. 多机房闲时聚合",
      colGroup: "3. 直面中小 B / 开发者 MaaS",
      badge: "A3 · 零售高毛利（需防获客吞噬）",
      name: "闲时聚合 → 直面中小 B / 开发者 MaaS",
      supply: "低价闲时池 + Serverless 唤醒 + 自研加速",
      billing: "直接向垂直应用/Agent 开发者按百万 Token 零售",
      grossMarginGross: "48% – 66%",
      grossMarginNet: "74% – 86%",
      capexIntensity: "极轻（零折旧，但需投入开发者获客 CAC）",
      investorPayback: "无资金方（名义毛利最高，净利看 CAC）",
      keyLever: "零售单价高于批发 40%+、Serverless 消除长尾模型空转",
      marginKiller: "免费体验金被薅、获客费用吃掉 15% 净利、长尾模型利用率低",
      color: "#f59e0b",
      recommended: false
    },
    {
      id: "investor__gpu_hour",
      code: "B1",
      rowGroup: "B. 1–2千万投资人代运营",
      colGroup: "1. 企业弹性 GPU 卡时",
      badge: "B1 · 代运营基础型（回本承压）",
      name: "投资人代运营 → 企业弹性 GPU 卡时",
      supply: "资金方出资 1–2 千万购卡建机房，平台托管",
      billing: "对外卖弹性卡时，与资金方按 25%/75% 分润",
      grossMarginGross: "18% – 28%",
      grossMarginNet: "55% – 72%",
      capexIntensity: "轻资产扩张（硬件折旧表外化）",
      investorPayback: "较长（约 42–55 个月，纯卡时产值受限）",
      keyLever: "压低单卡 SRE 运维成本、大客长约拉升基础利用率",
      marginKiller: "纯卡时租金天花板低导致投资人回本过慢、难以滚动募卡",
      color: "#818cf8",
      recommended: false
    },
    {
      id: "investor__token",
      code: "B2",
      rowGroup: "B. 1–2千万投资人代运营",
      colGroup: "2. 开源加速批发 Token",
      badge: "B2 · 代运营飞轮（规模主力）",
      name: "投资人代运营 → 开源加速批发 Token",
      supply: "资金方出资建可控 SLA 推理节点 + 平台加速运营",
      billing: "对外批发 Token，与资金方按 30%/70% 分润",
      grossMarginGross: "22% – 35%",
      grossMarginNet: "65% – 82%",
      capexIntensity: "轻资产扩张（高可控 SLA + 折旧表外化）",
      investorPayback: "健康（约 30–34 个月，可跑通复投飞轮）",
      keyLever: "加速倍率将单卡产值翻倍，同时兑现投资人回本与平台高净额毛利",
      marginKiller: "【致命红线】对投资人承诺刚性保底回报、单一大厂压价",
      color: "#a78bfa",
      recommended: true
    },
    {
      id: "investor__maas",
      code: "B3",
      rowGroup: "B. 1–2千万投资人代运营",
      colGroup: "3. 直面中小 B / 开发者 MaaS",
      badge: "B3 · 哑铃组合（去大厂依赖）",
      name: "投资人代运营 → 直面中小 B / 开发者 MaaS",
      supply: "资金方共建稳定推理节点 + 平台品牌 API 运营",
      billing: "零售开源 API，与资金方按 32%/68% 分润",
      grossMarginGross: "22% – 36%",
      grossMarginNet: "62% – 78%",
      capexIntensity: "轻资产扩张（去大厂依赖，但需自建 B 端获客）",
      investorPayback: "中等（约 32–38 个月，取决于开发者调用爬坡）",
      keyLever: "摆脱单一模型大厂议价绑架，与 B2 混部形成“哑铃结构”",
      marginKiller: "中小 B 流量碎片化拉低集群利用率、长尾工单运维重",
      color: "#c084fc",
      recommended: false
    },
    {
      id: "self__gpu_hour",
      code: "C1",
      rowGroup: "C. 对照：自购重资产",
      colGroup: "1. 企业弹性 GPU 卡时",
      badge: "C1 · 传统包租公对照线",
      name: "自购重资产 → 企业弹性 GPU 卡时",
      supply: "自有资金购置 GPU 服务器 + 租机柜",
      billing: "按整机月租 / GPU 卡时出租",
      grossMarginGross: "15% – 25%",
      grossMarginNet: "不适用（自持硬件）",
      capexIntensity: "极重（100% 表内折旧，5年折旧口径）",
      investorPayback: "约 36–48 个月（对利用率极度敏感）",
      keyLever: "低价拿卡、西部低电价机房、头部客户长约锁单",
      marginKiller: "利用率跌破 65%、按 3 年加速折旧即倒挂、陷入纯价格战",
      color: "#64748b",
      recommended: false
    },
    {
      id: "self__token",
      code: "C2",
      rowGroup: "C. 对照：自购重资产",
      colGroup: "2. 开源加速批发 Token",
      badge: "C2 · 自建 Token 工厂对照",
      name: "自购重资产 → 开源加速批发 Token",
      supply: "自有资金建高标准推理集群 + 自研加速栈",
      billing: "直接向模型厂商批发 Token 或自营 MaaS",
      grossMarginGross: "35% – 52%",
      grossMarginNet: "不适用（自持硬件）",
      capexIntensity: "重资产（靠软件加速突破重资产毛利天花板）",
      investorPayback: "约 22–28 个月（高于纯租卡，但占用自有资本）",
      keyLever: "1.35x+ 推理调优对冲表内折旧、承接最高等级 SLA 订单",
      marginKiller: "扩张受限于自有资金规模、GPU 换代贬值风险全由自身承担",
      color: "#0ea5e9",
      recommended: false
    },
    {
      id: "self__maas",
      code: "C3",
      rowGroup: "C. 对照：自购重资产",
      colGroup: "3. 直面中小 B / 开发者 MaaS",
      badge: "C3 · 重资产公有云 MaaS 对照",
      name: "自购重资产 → 直面中小 B / 开发者 MaaS",
      supply: "自有资金建高标准集群 + 自建开发者 API 平台",
      billing: "面向全网中小 B / 开发者按 Token 零售",
      grossMarginGross: "40% – 58%",
      grossMarginNet: "不适用（自持硬件）",
      capexIntensity: "极重（重硬件 CapEx + 重生态营销双投入）",
      investorPayback: "约 24–32 个月（前提是开发者生态流量足够大）",
      keyLever: "零售定价权 + 全栈加速优化，头部云大厂核心模式",
      marginKiller: "流量爬坡慢导致重资产空转折旧、API 零售价格战",
      color: "#0284c7",
      recommended: false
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

  // 算力运营负责人 · 全链路 6 大环节 × 29 项精细化提毛利抓手（按真实业务复杂度自然拆分，不凑数）
  opsDomains: [
    {
      id: "sourcing",
      step: "01",
      name: "算力建池、商务与机房接入",
      owner: "供应链 / BD / 交付实施",
      totalLift: "+12 ~ +24 pct",
      desc: "全链路起点：决定把外部算力装进池子的综合成本（拿卡价、合同红线、起接门槛与一次性接入实施人天）。",
      levers: [
        {
          code: "1.1",
          title: "闲时算力“峰谷时段分级竞价”采购",
          kpi: "加权拿卡折扣率（目标 ≤45%）",
          leak: "按统一固定价收购企业闲时卡，凌晨极低谷时段多付了冤枉钱。",
          action: "按时段阶梯竞价：凌晨 00:00–08:00 按市场价 2.5–3.5 折收卡，白天波谷按 4.5–5.5 折收卡，报价越低派单优先级越高。",
          lift: "+4 ~ +9 pct",
          effort: "中（1–2月）"
        },
        {
          code: "1.2",
          title: "1–2千万投资人“非保底 + 回本前后台阶分润”",
          kpi: "刚性保底敞口 = 0",
          leak: "为快速募卡承诺固定年化保底，行情低谷时平台倒贴折旧，毛利瞬间击穿。",
          action: "坚持纯收益分润（如回本前资金方 75%/平台 25%，回本后 60%/40% 超额激励），将硬件折旧风险严格留在表外。",
          lift: "+3 ~ +8 pct（防 -25pct 黑天鹅）",
          effort: "高（商务底线）"
        },
        {
          code: "1.3",
          title: "建池前置卡型选型（拒买错配硬件）",
          kpi: "单万元 CapEx 日产值（元/万元/天）",
          leak: "盲目引导投资人全买高价卡却拿去跑 7B–32B 小模型或低并发测试，回本周期被直接拉长一倍。",
          action: "建节点前先锁下游模型谱系：满血 MoE（671B）与超长上下文配 H20/高带宽 HBM 卡；蒸馏模型/32B以下与多模态优先配 4090/5090。",
          lift: "+5 ~ +12 pct",
          effort: "中（投前评审）"
        },
        {
          code: "1.4",
          title: "推理专用准新/再制造卡 CapEx 套利",
          kpi: "单卡等效采购降幅（目标 -20%）",
          leak: "纯推理节点盲目追求全新顶配训练机，白白抬高资金方回本门槛。",
          action: "针对容错高于万卡训练的推理池，引入合规准新/官方再制造 GPU 降 20%–30% 硬件投入，同时强制绑定 24 个月备件先行换修 SLA。",
          lift: "+3 ~ +6 pct",
          effort: "中（供应链）"
        },
        {
          code: "1.5",
          title: "供给池“冷热双轨配比”结构设计",
          kpi: "代运营稳定池 60% / 闲时池 40%",
          leak: "全靠闲时池无法满足大厂严苛 SLA；全靠自建/代运营池则综合算力成本下不来。",
          action: "顶层规划 55%–65% 投资人代运营稳定机房扛基荷与低延迟流量，35%–45% 低价企业闲时池吸纳波峰溢出，达成 SLA 与成本最优解。",
          lift: "+4 ~ +8 pct",
          effort: "中（产能规划）"
        },
        {
          code: "1.6",
          title: "机房选址绿电迁移与托管 PUE 封顶条款",
          kpi: "综合度电成本（目标 ≤¥0.50/度）",
          leak: "将非延迟敏感算力放在 ¥0.85+ 东部商电机房，且托管协议未约束机房 PUE 虚高与断电赔付。",
          action: "离线批处理、合成数据与夜间推理优先落内蒙/贵州/青海 ¥0.38–0.48 绿电园区；托管合同明确 PUE ≤1.32 封顶及断电双倍扣款。",
          lift: "+2 ~ +5 pct",
          effort: "中（机房选址）"
        },
        {
          code: "1.7",
          title: "单机房起接规模门槛与“一次性实施费”商务条款",
          kpi: "单机房实施费占年流水比（≤1.5%）/ 最低锁定期",
          leak: "BD 为冲卡数乱接十几张卡的小散机房或短期试水机房，且免费包办全套实施联调，一次性投入直接砸穿首年毛利。",
          action: "签约前由商务把关：对闲时机房设最低起接卡数（如 ≥32卡）与最短合作锁定期；对 1–2 千万新建机房在合同中单列“一次性初始化部署费”或划入项目开办预备金池承担。",
          lift: "+2 ~ +5 pct（防小散机房亏损）",
          effort: "低（商务准入红线）"
        },
        {
          code: "1.8",
          title: "自动化一键并网工具链与标准化镜像交付（压降接入人天）",
          kpi: "单机房接入实施人天（从 15 人天压至 ≤2 人天）",
          leak: "机房入池依赖工程师驻场手工配专线、重装驱动、调 IB/CANN 参数，一次性实施成本高达 ¥15–35 万且周期拖长达 3 周。",
          action: "研发 30 分钟自动化 Agent 一键并网脚本，沉淀英伟达与昇腾 910B/910C 预调优标准化镜像模板，用远程零驻场交付把一次性接入人天与实施成本压缩 70% 以上。",
          lift: "+1.5 ~ +4 pct（降一次性建池成本）",
          effort: "中（交付工程标准化）"
        }
      ]
    },
    {
      id: "onboarding",
      step: "02",
      name: "基建能效、网络与硬件质检",
      owner: "基础架构 / 网络工程",
      totalLift: "+6 ~ +14 pct",
      desc: "入池后的持续基建与网络降本：剔除拖慢全组的慢卡、砍掉空载电费与公网出口流量账单。",
      levers: [
        {
          code: "2.1",
          title: "入网基线压测与“亚健康慢卡”木桶隔离",
          kpi: "有效算力达标率（≥98%）",
          leak: "8 卡并行推理组只要 1 张卡过热降频或 PCIe/NVLink 降速，整机吞吐会被拖慢 20%–35%（木桶效应）。",
          action: "新机房并网强制通过自动化 NCCL/HBM 带宽/散热烤机准入；每日低谷自动跑轻量探针，秒级隔离降频慢卡。",
          lift: "+2 ~ +5 pct",
          effort: "低（脚本即落）"
        },
        {
          code: "2.2",
          title: "闲置 GPU 动态功耗封顶（Power Cap / 休眠）",
          kpi: "空载功耗占总电费比（压降 35%）",
          leak: "低谷期空闲显卡仍维持高基础功耗与风冷制冷，白白烧掉机房电费。",
          action: "空闲超 15 分钟的 GPU 自动下发驱动级功率封顶与低频待机指令，收到预热信号秒级恢复满血频率。",
          lift: "+1.5 ~ +3.5 pct",
          effort: "低（立即可推）"
        },
        {
          code: "2.3",
          title: "百 GB 模型权重本地 NVMe 分层缓存",
          kpi: "公网重复拉取流量 = 0",
          leak: "开源大模型权重动辄 100GB–700GB，每次扩缩容从公网对象存储重拉既慢又产生天价流量费。",
          action: "每个接入机房部署本地对象缓存与高速 NVMe 权重池，配合内网 RDMA P2P 分发，一次同步全机房复用。",
          lift: "+2 ~ +4 pct",
          effort: "中（存储工程）"
        },
        {
          code: "2.4",
          title: "多线出口带宽集采与边缘就近终止",
          kpi: "带宽成本占总流水比（目标 ≤2%）",
          leak: "大流量流式 Token 响应与跨地域转发极易把公网带宽账单推高至流水的 5%–8%。",
          action: "API 网关就近边缘接入终止 TLS，合并多机房带宽做运营商直连/BGP 阶梯集采，杜绝按高价散买公网流量。",
          lift: "+2 ~ +4 pct",
          effort: "中（网络重构）"
        }
      ]
    },
    {
      id: "scheduling",
      step: "03",
      name: "弹性调度与利用率压榨",
      owner: "调度内核 / 平台研发",
      totalLift: "+10 ~ +22 pct",
      desc: "将零散物理卡编排成高复用算力网：填平凌晨低谷、压缩冷启动空转，把有效计费利用率拉至 80%+。",
      levers: [
        {
          code: "3.1",
          title: "昼夜 24 小时“三波段潮汐混部”",
          kpi: "日均有效计费利用率（目标 ≥80%）",
          leak: "国内 C/B 端推理峰谷比高达 6:1，凌晨 01:00–08:00 算力大面积空转但折旧照提。",
          action: "白天高峰承接大厂高价实时 Token；夜间无缝切入海外时区 API 流量、5 折异步 Batch API、数据合成与离线微调评测。",
          lift: "+6 ~ +14 pct",
          effort: "高（产品+调度）"
        },
        {
          code: "3.2",
          title: "容器秒级冷启动与潮汐预测式预热",
          kpi: "未计费启动空转损耗（目标 <2%）",
          leak: "高峰突增扩容时加载大权重耗费 3–8 分钟，期间占着卡却零计费且错过波峰订单。",
          action: "基于历史并发曲线，在早 08:30 / 晚 19:30 起峰前 5 分钟自动预热热模型至显存，冷启动时间压至 15 秒以内。",
          lift: "+2 ~ +5 pct",
          effort: "中（工程优化）"
        },
        {
          code: "3.3",
          title: "闲时节点“提前预警 + 优雅漂移”",
          kpi: "抢占违约与重算损耗率（<0.5%）",
          leak: "企业闲时卡随时被原主收回，长请求直接强杀重算既浪费算力又导致大厂 SLA 扣款。",
          action: "对接上游闲时机房提前 30–60 秒释放 Webhook，触发请求排空（Drain）与无感切流，高优长上下文锁定稳定池。",
          lift: "+2 ~ +4 pct",
          effort: "中（调度内核）"
        },
        {
          code: "3.4",
          title: "异构卡型实时性价比路由（Cost-Aware Router）",
          kpi: "单位 Token 底层硬件成本最低化",
          leak: "网关无差别轮询派发请求，导致短文本小模型挤占昂贵 H20 显存。",
          action: "按请求模型参数、输入长度与延迟预算实时路由：短请求/小模型优先落 4090 池，满血大模型与超长文落 H20 池。",
          lift: "+3 ~ +6 pct",
          effort: "中（智能网关）"
        },
        {
          code: "3.5",
          title: "租户内显存碎片超卖（MIG / MPS 高低优混部）",
          kpi: "集群真实 SM 算力利用率",
          leak: "弹性卡时租户常“租整张卡只用 25% 显存”，大量有效算力沉睡在租户容器内。",
          action: "通过硬件切片（MIG）与显存隔离，在不干扰前台延迟的前提下将碎片算力复用给可中断异步推理/Embedding。",
          lift: "+3 ~ +7 pct",
          effort: "高（内核隔离）"
        }
      ]
    },
    {
      id: "inference",
      step: "04",
      name: "推理加速与 Token 工厂",
      owner: "推理引擎 / 系统算法",
      totalLift: "+15 ~ +32 pct",
      desc: "算力运营最深的技术毛利壁垒：每张卡的折旧与电费恒定，把有效 Token 吞吐翻倍即直接腰斩单 Token 成本。",
      levers: [
        {
          code: "4.1",
          title: "PD 分离架构（Prefill / Decode 解耦与动态配比）",
          kpi: "单卡有效吞吐（Tokens/s/卡）",
          leak: "算力密集的 Prefill 与访存密集的 Decode 混跑互相抢占，导致首字延迟飙升、并发 Batch 拉不上去。",
          action: "拆分独立 Prefill 池与 Decode 池，通过高速 RDMA 传输 KV Cache，并按实时业务输入/输出比动态调整 P:D 节点比例。",
          lift: "+6 ~ +12 pct",
          effort: "高（核心架构）"
        },
        {
          code: "4.2",
          title: "跨节点全局 KV Cache 池 + Prefix-Aware 路由",
          kpi: "KV Cache 命中率（目标 45%–60%）",
          leak: "Agent、多轮对话与长 System Prompt 每次请求都重复算一遍 Prefill，白烧过半算力。",
          action: "构建跨机内存/NVMe 共享 KV 缓存池，网关层按前缀哈希将同会话/同系统提示词精准打到已缓存节点。",
          lift: "+4 ~ +10 pct",
          effort: "中–高（网关+引擎）"
        },
        {
          code: "4.3",
          title: "FP8 / W4A8 量化与异构算子调优（较开源默认 +25%–50%）",
          kpi: "相对开源标准基线增益（目标 1.30x–1.50x）",
          leak: "朴素 BF16 部署（~0.7x）或直接套用开源默认参数（1.0x），在异构卡与长上下文下显存带宽浪费严重。",
          action: "在精度损 <0.5% 下全量推 FP8/W4A8 量化、定制算子融合与国产昇腾/PCIe 消费卡通信适配，把分散卡集群效率推至追平模型原厂自建集群水平。",
          lift: "+8 ~ +15 pct",
          effort: "高（持续代差）"
        },
        {
          code: "4.4",
          title: "投机解码（Speculative Decoding / MTP）",
          kpi: "Decode 单流生成速度（TPOT 降幅）",
          leak: "低并发或强交互场景下 Decode 严受显存带宽限制，单次访存只吐 1 个 Token 效率极低。",
          action: "引入多词预测头（MTP）或轻量草稿模型并行验证，在零精度损失下把 Decode 速度提升 1.3x–1.8x。",
          lift: "+3 ~ +7 pct",
          effort: "高（算法工程）"
        },
        {
          code: "4.5",
          title: "超大 MoE 专家并行（EP）与通信计算重叠",
          kpi: "跨卡通信等待占比（目标 <12%）",
          leak: "部署 DeepSeek-V3/R1 等超大 MoE 时，跨节点 All-to-All 专家路由通信极易把 GPU 算力卡死在等待态。",
          action: "优化 Expert Parallelism 负载均衡与双微批通信-计算流水线重叠，消除热点专家拥堵。",
          lift: "+3 ~ +8 pct",
          effort: "高（底层通信）"
        },
        {
          code: "4.6",
          title: "面向 Goodput 的 SLA 分级动态批处理",
          kpi: "Goodput（达标有效吞吐占比）",
          leak: "为防止大厂超时过度保守限流，GPU 长期跑在 50% 负载白白浪费吞吐。",
          action: "按大厂严 SLA（TTFT <1s）与长尾宽松 SLA 分队列编排，用 Chunked Prefill + Continuous Batching 贴红线跑满吞吐。",
          lift: "+3 ~ +6 pct",
          effort: "中（参数调优）"
        },
        {
          code: "4.7",
          title: "僵尸常驻模型清理与长尾模型 Serverless 唤醒",
          kpi: "常驻显存有效产出率（≥90%）",
          leak: "几十个低调用量长尾开源模型常年占着显存“看门”，每天产值连电费都赚不回。",
          action: "仅对 Top 爆款模型保留常驻热实例；长尾模型改为 0 常驻 + 秒级按需冷起，把宝贵显存全释放给高并发主力模型。",
          lift: "+2 ~ +5 pct",
          effort: "低–中（运营治理）"
        }
      ]
    },
    {
      id: "commercial",
      step: "05",
      name: "商业定价与客户经营",
      owner: "商业化 / 销售 / 经分",
      totalLift: "+8 ~ +18 pct",
      desc: "把技术节省的成本留在自己口袋里，而非在商务谈判和错误计费结构中被单一买方全额拿走。",
      levers: [
        {
          code: "5.1",
          title: "向模型厂商推行“基荷长约 + 波峰 Burst 溢价”双轨报价",
          kpi: "波峰溢价订单占比 / 加权成交价",
          leak: "一口价地板价签全量批发合同，波峰替大厂兜底承担高调度成本却没收到弹性溢价。",
          action: "稳定基荷给保量折扣价；突发波峰弹性扩容按稀缺性加收 +20%–40% Burst 溢价，精准变现弹性能力。",
          lift: "+4 ~ +9 pct",
          effort: "中（定价策略）"
        },
        {
          code: "5.2",
          title: "严格分计 I/O 单价，拦截“长思考链（CoT）亏损客”",
          kpi: "分客户/分模型真实毛利率（周度）",
          leak: "Output Token 消耗昂贵 Decode 带宽（成本为 Input 的 3–5 倍），打包均价极易被超长 CoT 输出客户薅亏。",
          action: "坚持 Output 单价 ≥ Input 3.5–4 倍，每周审计分客户 Input:Output 比例，对亏损型重输出场景及时调价或切路由。",
          lift: "+3 ~ +8 pct",
          effort: "低（经分立即可做）"
        },
        {
          code: "5.3",
          title: "客户结构“哑铃策略”防大厂买方垄断",
          kpi: "单一大客营收占比（严控 <30%）",
          leak: "过度依赖 1–2 家头部模型厂商，对方自建集群扩容或一压价，平台毛利立刻腰斩。",
          action: "用头部模型厂商吃掉 55%–65% 基础利用率覆盖固定成本，留出 35% 产能直供高毛利垂直 AI 应用与 Agent 开发者。",
          lift: "+5 ~ +10 pct",
          effort: "高（销售建设）"
        },
        {
          code: "5.4",
          title: "预充值阶梯返点与账期资金成本定价",
          kpi: "应收周转天数 DSO（目标 ≤30天）",
          leak: "大厂 60–90 天账期而上游机房电费按月现结，垫资利息隐性吞噬净利。",
          action: "推“预存额度享 3%–5% 阶梯返点”加速回款，对长账期大客将资金垫资成本明确计入报价底线。",
          lift: "+1 ~ +3 pct（净利侧显著）",
          effort: "低–中（财商联动）"
        }
      ]
    },
    {
      id: "closure",
      step: "06",
      name: "SRE 人效、计费审计与资金方闭环",
      owner: "SRE / 计费平台 / 投后",
      totalLift: "+6 ~ +14 pct",
      desc: "全链路收口：堵住最后 5%–10% 看不见的隐性利润漏损，并用透明数据撬动投资人复投飞轮。",
      levers: [
        {
          code: "6.1",
          title: "AIOps 自动化自愈，把单名 SRE 管卡数拉到 1,500+ 卡",
          kpi: "单人管卡数 / 故障自愈率（≥92%）",
          leak: "1–2 千万级分散小机房若靠驻场人工救火，一线运维工资会吃光代运营分成毛利。",
          action: "部署统一带外管理与 GPU XID 硬件报错自动摘除迁移脚本，异常节点自动下线切流，彻底解放人工运维。",
          lift: "+2 ~ +5 pct",
          effort: "中（SRE 自动化）"
        },
        {
          code: "6.2",
          title: "“物理开机 → 调度分配 → 成功扣费”三级漏水对账",
          kpi: "计费转化率（计费产出 ÷ 物理耗卡）",
          leak: "流式断连未扣费、异常重试白耗卡、免费额度被刷爆、内部测试僵尸实例忘关机，无感漏掉 3%–5% 纯毛利。",
          action: "建立每日机房级漏斗对账看板，自动拦截异常高重试 API Key、定时强清僵尸实例、封堵流式中断计费漏洞。",
          lift: "+2 ~ +5 pct",
          effort: "低（立竿见影）"
        },
        {
          code: "6.3",
          title: "投资人实时透明账本与老资金方复投飞轮",
          kpi: "老投资人复投率 / 募卡获客成本",
          leak: "代运营账目不透明导致投资人信任流失，每次扩卡都要花高昂中介/渠道佣金找新资金方。",
          action: "向 1–2 千万资金方开放实时利用率、Token 产值与电费对账端，用可验证的 ~30 月回本表现驱动口碑复投。",
          lift: "+2 ~ +4 pct（降募卡费率）",
          effort: "中（投后产品化）"
        }
      ]
    }
  ],

  // 硬件基准参数（1.0x 定义为 vLLM/SGLang FP8 主流开源框架标准开箱生产基线；0.7x 为未量化朴素 BF16；1.30x–1.50x 为自研工程调优追平头部原厂水平）
  hardwareSpecs: {
    h200: {
      name: "NVIDIA H200 (8卡整机 · 141GB HBM3e · 260万/台)",
      shortName: "H200 8卡",
      serverPriceWan: 260,
      cardsPerServer: 8,
      powerKw: 6.2,
      pue: 1.30,
      cabinetCostYearWan: 3.6,
      marketCardHourPrice: 22.0,
      baseTokensPerCardSec: 1050, // 1.0x 开源 FP8 生产基线吞吐 tokens/s/卡
      depreciationMonths: 60,
      capexRatioHardware: 0.78,
      fitNote: "满血旗舰 MoE / 超长上下文高溢价推理；单机门槛高，1500万约配 4–5 台（32–40卡）"
    },
    h20: {
      name: "NVIDIA H20 (8卡整机 · 96GB HBM3 · 110万/台)",
      shortName: "H20 8卡",
      serverPriceWan: 110,
      cardsPerServer: 8,
      powerKw: 3.6,
      pue: 1.32,
      cabinetCostYearWan: 2.4,
      marketCardHourPrice: 7.5,
      baseTokensPerCardSec: 460, // 1.0x 开源 SGLang/vLLM FP8 生产基线（朴素BF16约300即0.65-0.7x）
      depreciationMonths: 60,
      capexRatioHardware: 0.78,
      fitNote: "国内最主流合规大显存推理卡，DeepSeek 满血主力；1500万约配 10–11 台（80–88卡）"
    },
    ascend910b: {
      name: "华为昇腾 910B (8卡整机 · 国产信创主力 · 140万/台)",
      shortName: "昇腾 910B 8卡",
      serverPriceWan: 140,
      cardsPerServer: 8,
      powerKw: 4.0,
      pue: 1.34,
      cabinetCostYearWan: 2.4,
      marketCardHourPrice: 4.5,
      baseTokensPerCardSec: 330, // 国产卡开源默认生态落后于CUDA，自研CANN/MindIE调优增益空间反而更大(可达1.4x-1.6x)
      depreciationMonths: 60,
      capexRatioHardware: 0.76,
      fitNote: "政企/国央企信创刚需，可叠加地方算力券补贴；自研 CANN 算子适配代差大，1500万约配 8 台（64卡）"
    },
    ascend910c: {
      name: "华为昇腾 910C 级 (8卡整机 · 国产旗舰 · 210万/台)",
      shortName: "昇腾 910C 8卡",
      serverPriceWan: 210,
      cardsPerServer: 8,
      powerKw: 5.2,
      pue: 1.32,
      cabinetCostYearWan: 3.0,
      marketCardHourPrice: 10.5,
      baseTokensPerCardSec: 680,
      depreciationMonths: 60,
      capexRatioHardware: 0.76,
      fitNote: "国产高阶大模型训练/推理主力，适合承接大厂国产推理外采长约；1500万约配 5–6 台（40–48卡）"
    },
    rtx4090: {
      name: "消费/推理卡 4090/5090 (8卡整机 · 22万/台)",
      shortName: "4090/5090 8卡",
      serverPriceWan: 22,
      cardsPerServer: 8,
      powerKw: 3.4,
      pue: 1.35,
      cabinetCostYearWan: 1.8,
      marketCardHourPrice: 2.1,
      baseTokensPerCardSec: 145, // PCIe无NVLink，对跨卡通信优化敏感
      depreciationMonths: 48,
      capexRatioHardware: 0.80,
      fitNote: "适合 7B–32B 蒸馏模型/AIGC/开发测试，资金回本最快但卡多运维重；1500万约配 54 台（432卡）"
    }
  },

  // MECE 3×3 商业模式场景矩阵（供给模式 3 类 × 变现路径 3 类 = 9 种互斥且穷尽组合）
  meceMatrix: {
    rows: [
      { id: "idle", code: "A", label: "多机房闲时聚合", sub: "零CapEx · 轻资产" },
      { id: "investor", code: "B", label: "1–2千万投资人代运营", sub: "H200/H20/昇腾/4090" },
      { id: "self", code: "C", label: "对照：自购重资产", sub: "100%表内折旧" }
    ],
    cols: [
      { id: "gpu_hour", num: "1", label: "路径 1 · 企业弹性 GPU 卡时", sub: "调度软件赚弹性与潮汐差价" },
      { id: "token", num: "2", label: "路径 2 · 头部模型厂商批发 Token", sub: "大B波峰兜底/套利 · 零CAC高利用" },
      { id: "maas", num: "3", label: "路径 3 · 直面中小B/开发者 MaaS", sub: "零售高单价 · 需权衡CAC与长尾空转" }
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
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 94,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.60,
          onboardingCostWan: 8,
          accountingMethod: "gross"
        }
      },
      "idle__token": {
        code: "A2",
        title: "闲时聚合 → 批发 Token",
        tagline: "低价拿卡 + 潮汐波峰 + 1.35x 工程调优",
        desc: "【A2 极致套利型】用低价闲时 H20 算力池 + 1.35x 工程调优（相对 SGLang/vLLM 开源基线提升 35%，追平模型原厂效率），靠“5折闲时卡 + 潮汐削峰”向头部模型厂商批发波峰 Token。",
        config: {
          supplyMode: "idle",
          monetizationMode: "token",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 80,
          accelMultiplier: 1.35,
          tokenPricePerM: 5.2,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          onboardingCostWan: 10,
          accountingMethod: "gross"
        }
      },
      "idle__maas": {
        code: "A3",
        title: "闲时聚合 → 中小B MaaS",
        tagline: "较普通企业朴素部署快~2x · 需扣CAC",
        desc: "【A3 零售高毛利型】用低价闲时算力 + 1.30x 推理调优（相比普通传统企业朴素 BF16 部署快约 2 倍）面向中小 B 零售 API（¥7.2/百万），需扣减 12% 获客赠金。",
        config: {
          supplyMode: "idle",
          monetizationMode: "maas",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 66,
          accelMultiplier: 1.3,
          tokenPricePerM: 5.2,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 32,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          onboardingCostWan: 10,
          accountingMethod: "gross"
        }
      },
      "investor__gpu_hour": {
        code: "B1",
        title: "代运营 → 弹性卡时",
        tagline: "检验纯卡时能否撑起资金方回本",
        desc: "【B1 代运营基础型】1,500 万投资人共建 H20 集群，纯靠企业弹性 GPU 卡时出租，重点观察资金方回本周期是否过长。",
        config: {
          supplyMode: "investor",
          monetizationMode: "gpu_hour",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 76,
          accelMultiplier: 1.0,
          tokenPricePerM: 5.2,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 96,
          operatorShare: 25,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          onboardingCostWan: 22,
          accountingMethod: "gross"
        }
      },
      "investor__token": {
        code: "B2",
        title: "代运营 → 批发 Token",
        tagline: "1.4x工程调优追平原厂 · ~34月回本",
        desc: "【B2 代运营飞轮型】投资人出资 1,500 万建 H20 推理节点，平台通过全局 Prefix 缓存路由与 PD 分离做到开源基线 1.40x（追平模型原厂效率），承接大厂波峰 Token 并实现 ~34 个月回本。",
        config: {
          supplyMode: "investor",
          monetizationMode: "token",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 78,
          accelMultiplier: 1.4,
          tokenPricePerM: 5.6,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          onboardingCostWan: 25,
          accountingMethod: "gross"
        }
      },
      "investor__maas": {
        code: "B3",
        title: "代运营 → 中小B MaaS",
        tagline: "去大厂依赖 · 与B2组哑铃结构",
        desc: "【B3 哑铃去依赖型】投资人出资建稳定推理节点，平台以 1.35x 工程调优直供中小 B / 开发者 API（零售 ¥7.2/百万），摆脱单一模型大厂议价权绑架。",
        config: {
          supplyMode: "investor",
          monetizationMode: "maas",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 66,
          accelMultiplier: 1.35,
          tokenPricePerM: 5.6,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 32,
          idleBuyRatio: 48,
          electricityPrice: 0.52,
          onboardingCostWan: 25,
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
          tokenPricePerM: 5.2,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 96,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.55,
          onboardingCostWan: 25,
          accountingMethod: "gross"
        }
      },
      "self__token": {
        code: "C2",
        title: "自购重资产 → 批发 Token",
        tagline: "自有硬件靠工程调优突破折旧上限",
        desc: "【C2 自建 Token 工厂】自有资金建设 H20 推理集群并做到开源基线 1.40x 调优批发 Token，对比纯租卡（C1）验证软件工程调优对重资产毛利的撬动。",
        config: {
          supplyMode: "self",
          monetizationMode: "token",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 80,
          accelMultiplier: 1.4,
          tokenPricePerM: 5.5,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.50,
          onboardingCostWan: 28,
          accountingMethod: "gross"
        }
      },
      "self__maas": {
        code: "C3",
        title: "自购重资产 → 中小B MaaS",
        tagline: "云大厂重资产零售 MaaS 对照",
        desc: "【C3 重资产公有云 MaaS】自有资金建集群并自建开发者生态零售 API，名义毛利高但前期同时承担重折旧与获客营销双压力。",
        config: {
          supplyMode: "self",
          monetizationMode: "maas",
          hardware: "h20",
          investmentWan: 1500,
          utilization: 66,
          accelMultiplier: 1.35,
          tokenPricePerM: 5.5,
          maasPricePerM: 7.2,
          maasCacRatio: 12,
          cardPriceDiscount: 95,
          operatorShare: 30,
          idleBuyRatio: 48,
          electricityPrice: 0.50,
          onboardingCostWan: 28,
          accountingMethod: "gross"
        }
      }
    }
  }
};
