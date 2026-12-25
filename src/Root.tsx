import "./index.css";
import { Composition } from "remotion";
import React from "react";
import { HelloWorld, myCompSchema } from "./HelloWorld";
import { CpOS, TOTAL_FRAMES as CpOSFrames } from "./CpOS";
import { CpProc, TOTAL_FRAMES as CpProcFrames } from "./CpProc";
import { CpSync, TOTAL_FRAMES as CpSyncFrames } from "./CpSync";
import { CpMem, TOTAL_FRAMES as CpMemFrames } from "./CpMem";
import { CpFs, TOTAL_FRAMES as CpFsFrames } from "./CpFs";
import { CpIO, TOTAL_FRAMES as CpIOFrames } from "./CpIO";
import { CoverDSComp, CoverCOComp, CoverOSComp, CoverNETComp } from "./CpCovers";
import { Logo, myCompSchema2 } from "./HelloWorld/components/Logo";
import { StorageKnowledge } from "./StorageKnowledge";
import { ComputerStructure } from "./ComputerStructure";
import { ComputerStructureCover } from "./ComputerStructure/Cover";
import { PerformanceMetrics, TOTAL_FRAMES as PerformanceMetricsFrames } from "./PerformanceMetrics";
import { ErisPet } from "./ErisPet";
import { XiaoLuDemo, TOTAL_FRAMES as XiaoLuDemoFrames } from "./XiaoLuDemo";
import { XiaoLuPoses, POSE_SHOWCASE_FRAMES } from "./XiaoLuPoses";
import { MemoryOrganization } from "./MemoryOrganization";
import { ExternalStorage } from "./ExternalStorage";
import { FrontendIsms, TOTAL_FRAMES as FrontendIsmsFrames } from "./FrontendIsms";
import DualVectorFoil, { TOTAL_FRAMES as DualVectorFoilFrames } from "./DualVectorFoil";
import { CachePrinciple, TOTAL_FRAMES as CachePrincipleFrames } from "./CachePrinciple";
import { GameCatEra, GameCatEraFrames } from "./GameCatEra";
import {
  ItomoriNight,
  TOTAL_FRAMES as ItomoriNightFrames,
} from "./ItomoriNight";
import {
  IntegerFloatRepr,
  TOTAL_FRAMES as IntegerFloatReprFrames,
} from "./IntegerFloatRepr";
import {
  ArithConvert,
  TOTAL_FRAMES as ArithConvertFrames,
} from "./ArithConvert";
import { TCPBasics, TOTAL_FRAMES as TCPBasicsFrames } from "./TCPBasics";
import {
  VirtualMemory,
  TOTAL_FRAMES as VirtualMemoryFrames,
} from "./VirtualMemory";
import {
  InstructionFormat,
  TOTAL_FRAMES as InstructionFormatFrames,
} from "./InstructionFormat";
import { DataAlignment, TOTAL_FRAMES as DataAlignmentFrames } from "./DataAlignment";
import { CiscRisc, TOTAL_FRAMES as CiscRiscFrames } from "./CiscRisc";
import { UdpBasics, TOTAL_FRAMES as UdpBasicsFrames } from "./UdpBasics";
import { HighLowLanguage, TOTAL_FRAMES as HighLowLanguageFrames } from "./HighLowLanguage";
import { InstructionOps, TOTAL_FRAMES as InstructionOpsFrames } from "./InstructionOps";
import { CpuStructure, TOTAL_FRAMES as CpuStructureFrames } from "./CpuStructure";
import { CpuController, TOTAL_FRAMES as CpuControllerFrames } from "./CpuController";
import { CpuInterrupt, TOTAL_FRAMES as CpuInterruptFrames } from "./CpuInterrupt";
import { WhaleSheet } from "./CpuPipeline/Sheet";
import { PipelineS00 } from "./CpuPipeline/Preview";
import { CpuPipeline, TOTAL_FRAMES as CpuPipelineFrames } from "./CpuPipeline";
import { CpuMulticore, TOTAL_FRAMES as CpuMulticoreFrames } from "./CpuMulticore";
import { BusLab, TOTAL_FRAMES as BusLabFrames } from "./BusLab";
import { BusIO, TOTAL_FRAMES as BusIOFrames } from "./BusIO";
import { NetAddr, TOTAL_FRAMES as NetAddrFrames } from "./NetAddr";
import { DllFrame, TOTAL_FRAMES as DllFrameFrames } from "./DllFrame";
import { DllFinal, TOTAL_FRAMES as DllFinalFrames } from "./DllFinal";
import { PhySignal, TOTAL_FRAMES as PhySignalFrames } from "./PhySignal";
import { PhySwitch, TOTAL_FRAMES as PhySwitchFrames } from "./PhySwitch";
import { NetStack, TOTAL_FRAMES as NetStackFrames } from "./NetStack";
import { AppLayer, TOTAL_FRAMES as AppLayerFrames } from "./AppLayer";
import { NetFinal, TOTAL_FRAMES as NetFinalFrames } from "./NetFinal";
import { NetDetail, TOTAL_FRAMES as NetDetailFrames } from "./NetDetail";
import { EternalSignalManga } from "./EternalSignal/manga";
import { EternalSignalCover } from "./EternalSignal/cover";
import { TOTAL_FRAMES as EternalSignalFrames } from "./EternalSignal/timeline";

// ==================== 配置类型 ====================

type Orientation = "portrait" | "landscape";
type Category = "demo" | "video";

interface CompConfig {
  id: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.FC<any>;
  durationInFrames: number;
  orientation: Orientation;
  category: Category;
  description: string;
  /** Override default fps (30) */
  fps?: number;
  /** Zod schema for props validation */
  schema?: unknown;
  defaultProps?: Record<string, unknown>;
}

// ==================== 默认值 ====================

const DEFAULT_FPS = 30;
const RESOLUTION: Record<Orientation, { width: number; height: number }> = {
  portrait: { width: 1080, height: 1920 },
  landscape: { width: 1920, height: 1080 },
};

// ==================== 注册表 ====================

const compositions: CompConfig[] = [
  // ---- 竖版科普视频 ----
  {
    id: "StorageKnowledge",
    component: StorageKnowledge,
    durationInFrames: 2895,
    orientation: "portrait",
    category: "video",
    description: "存储系统原理",
  },
  {
    id: "MemoryOrganization",
    component: MemoryOrganization,
    durationInFrames: 3330,
    orientation: "portrait",
    category: "video",
    description: "内存工作原理 — DRAM芯片、多体交叉存储、容量扩展",
  },
  {
    id: "ExternalStorage",
    component: ExternalStorage,
    durationInFrames: 5616,
    orientation: "portrait",
    category: "video",
    description: "外部存储科普 — 机械硬盘CHS寻址、RAID、SSD对比",
  },
  {
    id: "ComputerStructure",
    component: ComputerStructure,
    durationInFrames: 3164,
    orientation: "portrait",
    category: "video",
    description: "计算机系统层次结构",
  },
  {
    // 静态封面，出 PNG：npx remotion still ComputerStructureCover out/computer-structure-cover.png
    id: "ComputerStructureCover",
    component: ComputerStructureCover,
    durationInFrames: 1,
    orientation: "portrait",
    category: "demo",
    description: "《计算机系统层次结构》视频封面 1080×1920（still 出图）",
  },
  {
    // 横版封面：npx remotion still ComputerStructureCoverWide out/computer-structure-cover-wide.png
    id: "ComputerStructureCoverWide",
    component: ComputerStructureCover,
    durationInFrames: 1,
    orientation: "landscape",
    category: "demo",
    description: "《计算机系统层次结构》视频封面 1920×1080（still 出图）",
  },
  {
    id: "PerformanceMetrics",
    component: PerformanceMetrics,
    durationInFrames: PerformanceMetricsFrames,
    orientation: "portrait",
    category: "video",
    description: "计算机性能指标科普",
  },
  {
    id: "ErisPet",
    component: ErisPet,
    durationInFrames: 420,
    orientation: "portrait",
    category: "video",
    description: "桌宠口腔可爱动画",
  },
  {
    id: "XiaoLuDemo",
    component: XiaoLuDemo,
    durationInFrames: XiaoLuDemoFrames,
    orientation: "landscape",
    category: "demo",
    description:
      "小陆 · 知识科普 demo — 地球为什么是圆的（DeepSeek TTS 逐句配音 + 表情交叉淡化 + 嘴型轨道）",
  },
  {
    id: "XiaoLuPoses",
    component: XiaoLuPoses,
    durationInFrames: POSE_SHOWCASE_FRAMES,
    orientation: "landscape",
    category: "demo",
    description:
      "小陆 · 通用姿势库展示 — 挥手 / 思考 / 提问 / 指向 / 强调，局部补丁帧叠在无手底图上，切换不闪",
  },
  {
    id: "FrontendIsms",
    component: FrontendIsms,
    durationInFrames: FrontendIsmsFrames,
    orientation: "portrait",
    category: "video",
    description: "50种前端设计主义全展示 — 从新粗野主义到复古胶片",
  },
  {
    id: "CachePrinciple",
    component: CachePrinciple,
    durationInFrames: CachePrincipleFrames,
    orientation: "portrait",
    category: "video",
    description: "Cache缓存科普（新粗野主义）— 局部性原理、映射方式、地址结构、替换算法、写策略",
  },
  {
    id: "IntegerFloatRepr",
    component: IntegerFloatRepr,
    durationInFrames: IntegerFloatReprFrames,
    orientation: "portrait",
    category: "video",
    description:
      "数据的表示 — 整数（无符号数/补码/原码/移码）与 IEEE 754 浮点数（三段结构、手算 2.25、异常值、精度误差、加减四步）",
  },
  {
    id: "ArithConvert",
    component: ArithConvert,
    durationInFrames: ArithConvertFrames,
    orientation: "portrait",
    category: "video",
    description:
      "数据的表示 · 第二期 — 运算电路（半加器/全加器/行波进位/标志位/减法/乘法/除法）与类型转换（位模式不变、长度扩展截断、整型浮点、隐式显式）",
  },
  {
    id: "TCPBasics",
    component: TCPBasics,
    durationInFrames: TCPBasicsFrames,
    orientation: "portrait",
    category: "video",
    description:
      "TCP 可靠传输 — 四条规矩、首部与标志位、三次握手、四次挥手与 2MSL、滑动窗口与序列号回绕、三个窗口、累计确认、超时重传与 RTO、校验和、慢开始/拥塞避免/超时归零/快速重传与快速恢复",
  },

  {
    id: "UdpBasics",
    component: UdpBasics,
    durationInFrames: UdpBasicsFrames,
    orientation: "landscape",
    category: "video",
    description:
      "UDP（横版 1920×1080 · 3Blue1Brown 风格）— 8 字节首部四字段、分用与 ICMP 端口不可达、伪首部 12 字节、发送端四步与进位回卷、完整算例 43E1/BC1E、接收端验证与全 0 全 1 约定、五个特点、四类应用场景、考点表",
  },

  // ---- 横版视频 ----
  {
    id: "HighLowLanguage",
    component: HighLowLanguage,
    durationInFrames: HighLowLanguageFrames,
    orientation: "landscape",
    category: "video",
    description:
      "高级语言与机器码（横版 1920×1080 · 3Blue1Brown 风格，接《CISC/RISC》）— 主题页、编译四步（预处理/编译/汇编/链接）、编译与汇编之辨、if-else 四步控制流、while/do-while/for、栈帧布局、add 与 func 逐行拆解、考点表",
  },
  {
    id: "InstructionOps",
    component: InstructionOps,
    durationInFrames: InstructionOpsFrames,
    orientation: "landscape",
    category: "video",
    description:
      "指令操作码（横版 1920×1080 · 3Blue1Brown 风格，接《高级语言与机器码》）— 五份状态主线（REG/MEM/FLAGS/PC/PORT）、MOV 五种操作数组合、PUSH/POP 等价序列、EDX:EAX 乘除通路、四种位操作与三类移位、CMP 只改标志位、JMP 相对寻址偏移量与两套条件跳转、CALL/RET 返回地址、INT 陷阱与特权级切换、CLI/STI 与 IN/OUT 编址、五份状态收口表",
  },
  {
    id: "CpuStructure",
    component: CpuStructure,
    durationInFrames: CpuStructureFrames,
    orientation: "landscape",
    category: "video",
    description:
      "CPU 的结构（横版 1920×1080 · 3Blue1Brown 风格，接《指令操作码》）— 一条总线两种元件主线、五大部件到数据通路+控制器两分法、组合逻辑四件套（ALU/译码器/MUX/三态门）、时序逻辑与时钟、单总线逼出暂存器 T、控制器四步、8086 全景与指令队列、寄存器五类与可见性、CS:IP 拼二十位地址、段与栈帧与变址、标志寄存器 CF/OF 本质、8086 引脚复用、三列收口表",
  },
  {
    id: "CpuController",
    component: CpuController,
    durationInFrames: CpuControllerFrames,
    orientation: "landscape",
    category: "video",
    description:
      "控制器（横版 1920×1080 · 3Blue1Brown 风格，接《CPU 的结构》）— 三个功能三个部件、三类控制信号、RTL 五个符号、取指六拍与执行五拍的控制信号表、硬布线组合逻辑与 FSM、微程序 CM/µPC/µIR/地址形成、公共取指微程序、指令/微指令/微命令三层、三种编码方式与位宽公式、硬布线 vs 微程序",
  },
  {
    id: "CpuInterrupt",
    component: CpuInterrupt,
    durationInFrames: CpuInterruptFrames,
    orientation: "landscape",
    category: "video",
    description:
      "中断与异常（横版 1920×1080 · 亮色像素科技风）— 时间线主线、三个分类开关、中断 vs 异常的断点位置、向量表查表、中断隐指令三步、ISR 四条、断点 vs 现场、优先级与排队器、单级与多重嵌套、屏蔽字位图 0111=7、NMI 例外与收口表",
  },
  {
    id: "CpuPipeline",
    component: CpuPipeline,
    durationInFrames: CpuPipelineFrames,
    orientation: "landscape",
    category: "video",
    description:
      "指令流水线（横版 1920×1080 · 亮色像素科技风 + 鲸鱼娘解说）— 五个阶段、单周期/多周期/流水线、时空图画法、流水段寄存器、吞吐率与加速比、结构冒险（资源重复/停顿）、数据冒险 RAW/WAR/WAW、停顿与三种前推、Load-Use、控制冒险三办法、超标量/超流水/VLIW",
  },
  {
    id: "CpuMulticore",
    component: CpuMulticore,
    durationInFrames: CpuMulticoreFrames,
    orientation: "landscape",
    category: "video",
    description:
      "多处理机（横版 1920×1080 · 亮色像素科技风 + 鲸鱼娘解说）— 指令流×数据流的坐标系、弗林四类 SISD/SIMD/MISD/MIMD、SIMD 与 SIMT、物理核与逻辑核、超线程复制状态共享资源、并发与并行、共享内存多处理机与互连环瓶颈、三个易错点",
  },
  {
    id: "BusLab",
    component: BusLab,
    durationInFrames: BusLabFrames,
    orientation: "landscape",
    category: "video",
    description:
      "总线（横版 1920×1080 · Living Screencast 假录屏风）— 一台虚构的总线分析仪 BusLab，像素小人线仔在界面里搬数据：三条信号线（数据/地址/控制）、单总线/多总线/分层拓扑、总线事务四拍与总线周期、同步定时与等待周期、异步握手与三种互锁、突发传输、带宽公式与 DDR、四个易错点",
  },
  {
    id: "BusIO",
    component: BusIO,
    durationInFrames: BusIOFrames,
    orientation: "landscape",
    category: "video",
    description:
      "I/O 系统（横版 1920×1080 · Living Screencast 第二集）— 同一台 BusLab 加 I/O 模块：接口的两侧与五个功能、三类端口与 MMIO/PMIO 编址、四种 I/O 方式的时间轴对比、查询与中断、DMA 的四个寄存器与三阶段、总线独占/周期挪用/分时复用、通道与 DMA 的区别",
  },
  {
    id: "NetAddr",
    component: NetAddr,
    durationInFrames: NetAddrFrames,
    orientation: "landscape",
    category: "video",
    description:
      "网络层合集 第 1 集 · 地址（横版 1920×1080 · Living Screencast）— 同一台软件改成报文分析仪 PacketLab：网络层五个功能、32 位地址与点分十进制、网络号/主机号、特殊地址、分类寻址 A~E 与其粒度之弊、CIDR 与子网掩码、VLSM/FLSM 二叉树划分、子网聚合、IPv4 首部 20 字节五行、分片与片偏移、首部校验和与 TTL",
  },
  {
    id: "DllFrame",
    component: DllFrame,
    durationInFrames: DllFrameFrames,
    orientation: "landscape",
    category: "video",
    description:
      "数据链路层·成帧（横版 1920×1080 · Living Screencast）— 同一台软件换成帧分析仪 FrameLab：链路层五个功能与帧结构、字符计数法、首尾定界字符法与 ESC 转义、零比特填充法（01111110）、违规编码法（曼彻斯特高-高/低-低）、奇偶校验、模 2 除法、CRC 发送方与接收方校验",
  },
  {
    id: "DllFinal",
    component: DllFinal,
    durationInFrames: DllFinalFrames,
    orientation: "landscape",
    category: "video",
    description:
      "数据链路层 第 2 集 · 收口（横版 1920×1080 · Living Screencast）— 34 个考点串讲：海明码（2^r≥k+r+1、p1p2p3 与错误模式）、海明距离与 d−1 / ⌊(d−1)/2⌋、ARQ 与 ACK 语义、停等、GBN 与 SR 的两张窗口、窗口上限 2ⁿ−1 与 2ⁿ⁻¹、信道利用率、FDM/TDM/WDM/CDM（码片正交）、纯 ALOHA 18.4% 与时隙 36.8%、CSMA 三种坚持、CSMA/CD 流程与二进制指数退避、最小帧长 64B 的 2τ 推导、CSMA/CA 与 RTS/CTS/NAV/IFS、以太网帧 64~1518、四种介质、交换机转发表与三种交换方式、VLAN、HDLC 与 PPP",
  },
  {
    id: "PhySignal",
    component: PhySignal,
    durationInFrames: PhySignalFrames,
    orientation: "landscape",
    category: "video",
    description:
      "物理层 第 1 集 · 信号（横版 1920×1080 · Living Screencast）— 第四台软件 SignalLab 信号分析仪：四类接口特性（机械/电气/功能/过程）、码元与波特、比特率 = 波特率 × log₂V、带宽的两个含义与吞吐量、四种时延与发送/传播的区别、时延带宽积的管道图、奈奎斯特 C = 2W·log₂V（2W 的由来与 12 kbps 例题）、香农 C = W·log₂(1+S/N)（dB 换算与 30 kbps 例题、两定理分工）、五种编码（RZ/NRZ/NRZI/曼彻斯特/差分曼彻斯特，同一串 10110 并排画）、四种调制（ASK/FSK/PSK/QAM 与 16QAM 星座图）",
  },
  {
    id: "PhySwitch",
    component: PhySwitch,
    durationInFrames: PhySwitchFrames,
    orientation: "landscape",
    category: "video",
    description:
      "物理层 第 2 集 · 交换（横版 1920×1080 · Living Screencast）— 同一台 SignalLab 加交换模块：电路/报文/分组三种交换、电路交换的三阶段与资源独占、报文与分组的区别（首部、独立选路、乱序与丢失）、三种方式的距离—时间图（竖直段是传输、斜线段是传播）、流水线与瓶颈链路的总时间估算、数据报与虚电路的六行对比、物理层设备（集线器/中继器/网卡/MAC/双绞线与光纤与同轴）",
  },
  {
    id: "NetStack",
    component: NetStack,
    durationInFrames: NetStackFrames,
    orientation: "landscape",
    category: "video",
    description:
      "计算机网络概述 · 一集（横版 1920×1080 · Living Screencast）— 第五台软件 LayerLab 协议栈分析仪：OSI 七层（物链网输会示用）、通信子网与资源子网、七层功能、点到点与端到端、OSI 7 / 五层 5 / TCP-IP 4 的合并关系、七层 PDU 与封装解封装、冲突域与广播域（集线器/交换机/路由器）、五设备层次表与网桥交换机之别、协议三要素与应用层六个端口（HTTP/FTP/SMTP/POP3/DNS/DHCP）与四层协议清单",
  },
  {
    id: "AppLayer",
    component: AppLayer,
    durationInFrames: AppLayerFrames,
    orientation: "landscape",
    category: "video",
    description:
      "应用层 · 一集（横版 1920×1080 · Living Screencast）— 第六台软件 AppLab 应用协议分析仪：C/S 与 P2P 两种模型、层次域名空间与四类域名服务器（根/顶级/权威/本地）、递归查询与迭代查询的图解与实际组合、DNS 缓存与 TTL、FTP 的控制连接与数据连接（主动/被动、ASCII/二进制）、电子邮件的三个部分与 SMTP 推 / POP3 拉的时序、邮件信封与首部格式与 MIME 三能力、WWW 三件套与 HTTP 无状态、五个方法与三个状态码、长短连接与流水线队头阻塞、Cookie 的 Set-Cookie 下发与回带",
  },
  {
    id: "NetFinal",
    component: NetFinal,
    durationInFrames: NetFinalFrames,
    orientation: "landscape",
    category: "video",
    description:
      "网络层合集 第 2 集 · 收口（横版 1920×1080 · Living Screencast）— 六页串讲 37 个考点：一条路径上 IP 不变 MAC 每跳换、ARP 四步与跨网段问网关、DHCP 的 DORA、ICMP 五类差错与三类查询、ping 与 traceroute 原理、路由表五项与最长前缀匹配、默认路由、转发五步与改动字段、RIP 距离向量与坏消息传得慢、OSPF 链路状态、BGP 路径向量与三者对比、NAT 表与 SNAT/DNAT、路由器四块组成、SDN 三平面与流表、IPv6/组播/移动 IP",
  },
  {
    id: "NetDetail",
    component: NetDetail,
    durationInFrames: NetDetailFrames,
    orientation: "landscape",
    category: "video",
    description:
      "网络层合集 第 3 集 · 路由细节（横版 1920×1080 · Living Screencast）— 补上一集一句带过的三处：RIP 防环三招（水平分割 / 毒性逆转写 16 / 触发更新）、OSPF 五种分组（Hello·DD·LSR·LSU·LSAck，IP 89，224.0.0.5/6）、区域与骨干区域 0 和 ABR、LSA 1/2/3/5、BGP 四种报文（Open·Update·Keepalive·Notification，TCP 179）与六个状态（Idle→Connect→Active→OpenSent→OpenConfirm→Established）",
  },
  {
    id: "VirtualMemory",
    component: VirtualMemory,
    durationInFrames: VirtualMemoryFrames,
    orientation: "landscape",
    category: "video",
    description:
      "虚拟存储器（横版 1920×1080）— 物理/虚拟内存、页式划分、地址结构、MMU 分工、单级与多级页表、PTBR、TLB、缺页中断、请求页式、页面置换、完整访存流程与访存次数、综合例题",
  },
  {
    id: "InstructionFormat",
    component: InstructionFormat,
    durationInFrames: InstructionFormatFrames,
    orientation: "landscape",
    category: "video",
    description:
      "指令格式与寻址方式（横版 1920×1080 · 3Blue1Brown 风格）— 操作码/地址码、按操作码与地址数分类、定长变长、无效字段填充与指令前缀、扩展操作码 16 位真题、前缀编码与 VLSM、八种寻址方式与访存次数",
  },
  {
    id: "DataAlignment",
    component: DataAlignment,
    durationInFrames: DataAlignmentFrames,
    orientation: "landscape",
    category: "video",
    description:
      "数据对齐与结构体填充（横版 1920×1080 · 3Blue1Brown 风格，接《指令格式与寻址方式》）— 对齐因子与二进制视角、类型对齐因子表、不对齐的两次访存、地址译码、结构体 padding 逐字节铺开、成员不可重排、末尾整体补齐、两条规则与成员排序优化",
  },
  {
    id: "CiscRisc",
    component: CiscRisc,
    durationInFrames: CiscRiscFrames,
    orientation: "landscape",
    category: "video",
    description:
      "指令系统 · ISA 与 CISC/RISC（横版 1920×1080 · 3Blue1Brown 风格，接《数据对齐与结构体填充》）— ISA 是软硬件契约、七项内容、规定做什么不规定怎么做、一条 x86 对八条 MIPS、CISC 五特征与变长指令、RISC 五特征与寄存器阵列、有效地址拆解、定长与流水线、七行对照表",
  },
  {
    id: "DualVectorFoil",
    component: DualVectorFoil,
    durationInFrames: DualVectorFoilFrames,
    orientation: "landscape",
    category: "video",
    description: "二向箔 · 太阳系二维化 — 三体系列名场面，3D可视化重现",
  },

  // ---- 漫画版（唯一版本，电台体旧版已归档至 src/EternalSignal/legacy-radio）----
  {
    id: "EternalSignal",
    component: EternalSignalManga,
    durationInFrames: EternalSignalFrames,
    orientation: "landscape",
    category: "video",
    description:
      "永不消逝的电波 · 漫画版 — 51 张生成分镜 / 黑白网点 / 只出现剪影与背影 / 10 幕 92 行台词 / 7:54",
  },

  // ---- 封面（静态帧，still 出图）----
  {
    // npx remotion still EternalSignalCover out/cover-wide.png
    id: "EternalSignalCover",
    component: EternalSignalCover,
    durationInFrames: 1,
    orientation: "landscape",
    category: "demo",
    description: "《永不消逝的电波》封面 1920×1080（still 出图）",
  },
  {
    // npx remotion still EternalSignalCoverTall out/cover-tall.png
    id: "EternalSignalCoverTall",
    component: EternalSignalCover,
    durationInFrames: 1,
    orientation: "portrait",
    category: "demo",
    description: "《永不消逝的电波》封面 1080×1920（still 出图）",
  },

  // ---- 横版视频：三维微缩景观 ----
  {
    id: "ItomoriNight",
    component: ItomoriNight,
    durationInFrames: ItomoriNightFrames,
    orientation: "landscape",
    category: "video",
    description:
      "系守湖四季 · 微缩模型 — 三渲二日式动画夜景空镜，环形山峦环抱一片正圆陨石湖，御神体山丘、鸟居岩腔与湖畔小镇，春樱夏萤秋叶冬雪各环绕一周",
  },


  // ---- 横版纪录片：正序 ----
  {
    id: "GameCatEra",
    component: GameCatEra,
    durationInFrames: GameCatEraFrames,
    orientation: "landscape",
    category: "video",
    description: "像素到光子 — 一只橘猫的游戏图像史，正序：从 1970–1974 的黑白方块讲到 2023–2026 的神经渲染，含配音与底噪",
  },


  // ---- 角色设定 / 单场预览（still 出图，不属于成片）----
  {
    id: "PipelineWhaleSheet",
    component: WhaleSheet,
    durationInFrames: 60,
    orientation: "landscape",
    category: "demo",
    description: "鲸鱼娘角色设定图 — 弹性四拍 + 分层 + 色板（still 出图）",
  },
  {
    id: "PipelineS00",
    component: PipelineS00,
    durationInFrames: 1200,
    orientation: "landscape",
    category: "demo",
    description: "《指令流水线》s00 单场预览（含鲸鱼娘解说位）",
  },



  {
    id: "CpOS",
    component: CpOS,
    durationInFrames: CpOSFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 三张图版》铜版画 — 概念 / 环境 / 结构",
  },

  {
    id: "CpProc",
    component: CpProc,
    durationInFrames: CpProcFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 进程图版》铜版画 — 进程 / 调度 / 同步 / 死锁",
  },

  {
    id: "CpSync",
    component: CpSync,
    durationInFrames: CpSyncFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 三道同步题》铜版画 — 生产者消费者 / 读者写者 / 哲学家",
  },

  {
    id: "CpMem",
    component: CpMem,
    durationInFrames: CpMemFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 内存图版》铜版画 — 连续 / 离散 / 虚拟 / 置换",
  },

  {
    id: "CpFs",
    component: CpFs,
    durationInFrames: CpFsFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 文件图版》铜版画 — 文件 / 目录 / 文件系统",
  },

  {
    id: "CpIO",
    component: CpIO,
    durationInFrames: CpIOFrames,
    orientation: "landscape",
    category: "video",
    description: "《操作系统 · 设备图版》铜版画 — I/O 设备 / 设备管理 / 磁盘调度",
  },

  {
    id: "CoverDS",
    component: CoverDSComp,
    durationInFrames: 180,
    orientation: "landscape",
    category: "demo",
    description: "408 合集封面 · 数据结构（铜版画）",
  },
  {
    id: "CoverCO",
    component: CoverCOComp,
    durationInFrames: 180,
    orientation: "landscape",
    category: "demo",
    description: "408 合集封面 · 计算机组成原理（铜版画）",
  },
  {
    id: "CoverOS",
    component: CoverOSComp,
    durationInFrames: 180,
    orientation: "landscape",
    category: "demo",
    description: "408 合集封面 · 操作系统（铜版画）",
  },
  {
    id: "CoverNET",
    component: CoverNETComp,
    durationInFrames: 180,
    orientation: "landscape",
    category: "demo",
    description: "408 合集封面 · 计算机网络（铜版画）",
  },

  // ---- 示例/模板 ----
  {
    id: "HelloWorld",
    component: HelloWorld,
    durationInFrames: 150,
    orientation: "landscape",
    category: "demo",
    description: "Remotion 入门模板",
    schema: myCompSchema,
    defaultProps: {
      titleText: "Welcome to Remotion",
      titleColor: "#000000",
      logoColor1: "#91EAE4",
      logoColor2: "#86A8E7",
    },
  },
  {
    id: "OnlyLogo",
    component: Logo,
    durationInFrames: 150,
    orientation: "landscape",
    category: "demo",
    description: "单独 Logo 组件预览",
    schema: myCompSchema2,
    defaultProps: {
      logoColor1: "#91dAE2",
      logoColor2: "#86A8E7",
    },
  },
];

// ==================== 根组件 ====================

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {compositions.map((c) => {
        const { width, height } = RESOLUTION[c.orientation];
        return (
          <Composition
            key={c.id}
            id={c.id}
            component={c.component}
            durationInFrames={c.durationInFrames}
            fps={c.fps ?? DEFAULT_FPS}
            width={width}
            height={height}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            schema={c.schema as any}
            defaultProps={c.defaultProps}
          />
        );
      })}
    </>
  );
};
