import React from "react";
import { Cover, CoverColophon, CoverLeader, CoverRoundel, Fill, Grid, Link, Stack, makeTree } from "./frame";
import { Cut, Edge, Pt, ellipsePts, polar, rectPts, roundRectPts } from "../shared/cp/ink";
import { Wash } from "../shared/cp/wash";
import { F, P } from "../shared/cp/tokens";

// ==========================================================================
// I · 数据结构 —— 一棵树，根在下，冠在上
// ==========================================================================

export const CoverDS: React.FC = () => {
  const { nodes, edges } = makeTree();

  return (
    <Cover
      no="COLLECTIO I"
      title="数据结构"
      sub="Structurae Datorum"
      keywords="数组 · 链表 · 栈 · 队列 · 树 · 图 · 查找 · 排序"
      art={
        <>
          {/* 边：父到子，略带弧 */}
          {edges.map(([a, b], i) => {
            const p = nodes[a];
            const c = nodes[b];
            const mx = (p.x + c.x) / 2 + (i % 2 === 0 ? 8 : -8);
            const my = (p.y + c.y) / 2;
            return (
              <Cut
                key={i}
                s={{
                  pts: [
                    [p.x, p.y],
                    [mx, my],
                    [c.x, c.y],
                  ],
                  w: 3.2 - (p.r < 20 ? 0.8 : 0),
                  at: 12 + i * 3,
                  dur: 14,
                  opt: { taperIn: 0.12, taperOut: 0.1 },
                }}
              />
            );
          })}

          {/* 节点 */}
          {nodes.map((n, i) => (
            <g key={i}>
              <Edge shape={ellipsePts(n.x, n.y, n.r, n.r, 40)} w={n.r > 20 ? 2.8 : 2.2} at={6 + i * 2.4} dur={12} />
              <Fill shape={ellipsePts(n.x, n.y, n.r - 3, n.r - 3, 36)} at={12 + i * 2.4} spacing={n.r > 20 ? 6 : 5} w={0.9} />
            </g>
          ))}

          {/* 根须 */}
          {[
            [860, 900],
            [900, 916],
            [944, 898],
          ].map(([tx, ty], i) => (
            <Cut
              key={i}
              s={{
                pts: [
                  [900, 816],
                  [900 + (tx - 900) * 0.4, 856],
                  [tx, ty],
                ],
                w: 2.4,
                at: 60 + i * 4,
                dur: 16,
                opt: { taperIn: 0.1, taperOut: 0.4 },
              }}
            />
          ))}

          {/* 圆框 1：复杂度曲线 */}
          <CoverRoundel cx={1438} cy={428} r={132} n="1" at={70} label="COMPLEXITAS" sci="1 · log n · n · n²">
            <Cut s={{ pts: [[1332, 500], [1548, 500]], w: 1.8, at: 78, dur: 16 }} />
            <Cut s={{ pts: [[1332, 500], [1332, 340]], w: 1.8, at: 78, dur: 16 }} />
            {[
              { v: (x: number) => 0.1, end: 0.1 },
              { v: (x: number) => 0.1 + 0.42 * Math.log2(1 + x * 7) / 3, end: 0.48 },
              { v: (x: number) => 0.1 + x * 0.74, end: 0.84 },
              { v: (x: number) => 0.1 + x * x * 0.86, end: 0.96 },
            ].map((c, i) => {
              const pts: Pt[] = [];
              for (let k = 0; k <= 22; k++) {
                const x = k / 22;
                pts.push([1332 + x * 210, 500 - c.v(x) * 150]);
              }
              return (
                <g key={i}>
                  <Cut s={{ pts, w: i === 3 ? 2.4 : 1.8, at: 88 + i * 6, dur: 18, opt: { swell: 0.4 } }} />
                </g>
              );
            })}
            <text x={1540} y={518} fontFamily={F.italic} fontStyle="italic" fontSize={12} fill={P.inkSoft}>
              n
            </text>
          </CoverRoundel>

          {/* 圆框 2：栈 */}
          <CoverRoundel cx={1438} cy={736} r={110} n="2" at={104} label="STACK" sci="structura LIFO">
            <Edge shape={rectPts(1400, 686, 76, 118)} w={2} at={112} dur={14} />
            {[0, 1, 2].map((i) => (
              <Cut key={i} s={{ pts: [[1400, 686 + 30 + i * 30], [1476, 686 + 30 + i * 30]], w: 1.4, at: 118 + i * 3, dur: 8 }} />
            ))}
            <Fill shape={rectPts(1404, 722, 68, 26)} at={126} spacing={5} w={0.9} />
            <Cut s={{ pts: [[1438, 646], [1438, 682]], w: 2, at: 122, dur: 8 }} />
            <Cut s={{ pts: [[1430, 668], [1438, 682], [1446, 668]], w: 2, at: 126, dur: 6 }} />
          </CoverRoundel>

          <Wash cx={920} cy={470} rx={300} ry={190} color={P.olive} at={118} opacity={0.34} blur={16} rotate={-6} />
          <CoverLeader from={[nodes[0].x + 26, nodes[0].y]} to={[1180, 860]} at={70} text="根" />
          <CoverLeader from={[nodes[12].x, nodes[12].y]} to={[1276, 296]} at={78} text="叶" bend={0.4} />
          <CoverColophon text="ad naturam del. · MMXXVI" />
        </>
      }
      labels={
        <>
          <div
            style={{
              position: "absolute",
              left: 470,
              top: 806,
              fontFamily: F.script,
              fontSize: 34,
              color: P.inkSoft,
              transform: "rotate(-4deg)",
            }}
          >
            arbor
          </div>
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 404,
              fontFamily: F.cnKai,
              fontSize: 18,
              color: P.inkSoft,
              letterSpacing: 3,
              lineHeight: 1.9,
            }}
          >
            同一组数据
            <br />
            换一种组织
            <br />
            复杂度就换一档
          </div>
        </>
      }
    />
  );
};

// ==========================================================================
// II · 计算机组成原理 —— 一台机器的剖面
// ==========================================================================

export const CoverCO: React.FC = () => {
  return (
    <Cover
      no="COLLECTIO II"
      title="计算机组成原理"
      sub="Architectura Computatri"
      keywords="数据表示 · 运算器 · 存储系统 · 指令系统 · CPU · 总线 · I/O"
      art={
        <>
          {/* CPU */}
          <Edge shape={roundRectPts(690, 350, 500, 272, 8)} w={3.4} at={6} dur={22} double />
          {[
            { x: 726, y: 392, t: "ALU" },
            { x: 946, y: 392, t: "REG" },
            { x: 726, y: 500, t: "CU" },
            { x: 946, y: 500, t: "CACHE" },
          ].map((b, i) => (
            <g key={b.t}>
              <Edge shape={rectPts(b.x, b.y, 200, 82)} w={1.9} at={14 + i * 5} dur={12} />
              <Cut
                s={{ pts: [[b.x + 14, b.y + 20], [b.x + 62, b.y + 20]], w: 1.4, at: 20 + i * 5, dur: 8 }}
              />
              <text
                x={b.x + 100}
                y={b.y + 54}
                textAnchor="middle"
                fontFamily={F.roman}
                fontSize={20}
                letterSpacing={3}
                fill={P.ink}
              >
                {b.t}
              </text>
            </g>
          ))}
          <text x={940} y={606} textAnchor="middle" fontFamily={F.roman} fontSize={13} letterSpacing={5} fill={P.inkSoft}>
            PROCESSOR
          </text>

          {/* 总线：地址 / 数据 / 控制 */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <Cut
                s={{ pts: [[446, 642 + i * 20], [1392, 642 + i * 20]], w: i === 0 ? 5 : 3, at: 34 + i * 6, dur: 22 }}
              />
              <text x={1406} y={646 + i * 20} fontFamily={F.italic} fontStyle="italic" fontSize={13} fill={P.ink}>
                {["A", "D", "C"][i]}
              </text>
            </g>
          ))}
          <text x={920} y={716} textAnchor="middle" fontFamily={F.roman} fontSize={12} letterSpacing={6} fill={P.inkSoft}>
            SYSTEM BUS
          </text>

          {/* 内存 */}
          <Edge shape={rectPts(560, 762, 820, 96)} w={2.2} at={46} dur={18} />
          <Grid x={572} y={774} cols={10} rows={2} cw={72} ch={30} at={54} gap={5} />
          <text x={970} y={884} textAnchor="middle" fontFamily={F.cnKai} fontSize={15} letterSpacing={4} fill={P.inkSoft}>
            主存
          </text>

          {/* 左右 IO */}
          <Edge shape={rectPts(286, 452, 190, 150)} w={2.2} at={24} dur={16} />
          <Edge shape={rectPts(1400, 452, 190, 150)} w={2.2} at={28} dur={16} />
          <text x={381} y={534} textAnchor="middle" fontFamily={F.roman} fontSize={15} letterSpacing={3} fill={P.ink}>
            INPUT
          </text>
          <text x={1495} y={534} textAnchor="middle" fontFamily={F.roman} fontSize={15} letterSpacing={3} fill={P.ink}>
            OUTPUT
          </text>
          <Link from={[480, 526]} to={[672, 526]} at={40} w={1.8} />
          <Link from={[1208, 526]} to={[1388, 526]} at={42} w={1.8} />

          {/* 圆框 1：流水线时空图 */}
          <CoverRoundel cx={330} cy={768} r={110} n="1" at={72} label="PIPELINE" sci="quinque gradus">
            {[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2, 3, 4].map((c) =>
                c >= r ? (
                  <Fill
                    key={`${r}-${c}`}
                    shape={rectPts(246 + c * 34, 716 + r * 26, 28, 20)}
                    at={82 + (r + c) * 2}
                    spacing={4}
                    w={0.7}
                  />
                ) : null,
              ),
            )}
            {[0, 1, 2, 3, 4].map((r) => (
              <Edge key={r} shape={rectPts(246, 716 + r * 26, 168, 20)} w={0.9} at={86 + r * 3} dur={8} />
            ))}
          </CoverRoundel>

          {/* 圆框 2：一位加法 */}
          <CoverRoundel cx={1630} cy={756} r={110} n="2" at={88} label="ADDITIO" sci="ripple carry">
            <Grid x={1554} y={672} cols={4} rows={1} cw={30} ch={28} at={96} gap={4} />
            <Grid x={1554} y={716} cols={4} rows={1} cw={30} ch={28} at={100} gap={4} />
            <Cut s={{ pts: [[1550, 782], [1698, 782]], w: 1.8, at: 108, dur: 12 }} />
            <Grid x={1554} y={788} cols={4} rows={1} cw={30} ch={26} at={112} gap={4} />
            <text x={1700} y={740} fontFamily={F.roman} fontSize={22} fill={P.ink}>
              +
            </text>
          </CoverRoundel>

          <Wash cx={940} cy={486} rx={300} ry={190} color={P.ochre} at={130} opacity={0.24} blur={16} />
          <CoverLeader from={[940, 350]} to={[940, 292]} at={60} text="控制与运算在同一块硅上" bend={0.3} />
          <CoverLeader from={[1392, 662]} to={[1350, 742]} at={70} text="总线" bend={0.4} />
          <CoverColophon text="ad naturam del. · MMXXVI" />
        </>
      }
      labels={
        <>
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 306,
              fontFamily: F.script,
              fontSize: 32,
              color: P.inkSoft,
              transform: "rotate(-5deg)",
            }}
          >
            machina
          </div>

        </>
      }
    />
  );
};

// ==========================================================================
// III · 操作系统 —— 两种特权级，一道门
// ==========================================================================

export const CoverOS: React.FC = () => {
  const CX = 742;
  const CY = 552;
  const R3 = 244;
  const R0 = 126;

  return (
    <Cover
      no="COLLECTIO III"
      title="操作系统"
      sub="Systema Operativum"
      keywords="进程 · 内存 · 文件 · I/O · 并发 · 虚拟"
      art={
        <>
          <Cut s={{ pts: ellipsePts(CX, CY, R3, R3, 130), w: 3.4, at: 6, dur: 28, opt: { swell: 0.25 } }} />
          <Cut s={{ pts: ellipsePts(CX, CY, R3 - 7, R3 - 7, 130), w: 0.8, at: 14, dur: 26 }} />
          <Cut s={{ pts: ellipsePts(CX, CY, R0, R0, 110), w: 3, at: 14, dur: 24, opt: { swell: 0.25 } }} />
          <Fill shape={ellipsePts(CX, CY, R0 - 6, R0 - 6, 100)} at={22} spacing={26} w={1.05} />

          {/* 外环：四个用户程序 */}
          {[-138, -52, 52, 138].map((deg, i) => {
            const [ux, uy] = polar(CX, CY, 190, deg);
            return (
              <g key={i}>
                <Edge shape={rectPts(ux - 22, uy - 15, 44, 30)} w={1.7} at={30 + i * 5} dur={10} />
                <text x={ux} y={uy + 5} textAnchor="middle" fontFamily={F.roman} fontSize={13} fill={P.ink}>
                  {["A", "B", "C", "D"][i]}
                </text>
              </g>
            );
          })}

          {/* 内环：就绪队列 */}
          <rect x={CX - 86} y={CY - 52} width={160} height={44} fill={P.paperLight} opacity={0.92} />
          {[0, 1, 2].map((i) => (
            <g key={`q${i}`}>
              <Fill shape={rectPts(CX - 78 + i * 52, CY - 44, 44, 26)} at={44 + i * 4} spacing={5} w={0.9} />
              <Edge shape={rectPts(CX - 78 + i * 52, CY - 44, 44, 26)} w={1.5} at={42 + i * 4} dur={8} />
            </g>
          ))}
          <rect x={CX - 52} y={CY - 4} width={104} height={26} fill={P.paperLight} opacity={0.9} />
          <text x={CX} y={CY + 16} textAnchor="middle" fontFamily={F.roman} fontSize={14} letterSpacing={4} fill={P.ink}>
            KERNEL
          </text>

          {/* 门 */}
          <rect x={CX + R0 - 2} y={CY - 30} width={R3 - R0 + 2} height={60} fill={P.paper} />
          <Cut s={{ pts: [[CX + R0 - 2, CY - 30], [CX + R3 - 2, CY - 30]], w: 2.4, at: 54, dur: 12 }} />
          <Cut s={{ pts: [[CX + R0 - 2, CY + 30], [CX + R3 - 2, CY + 30]], w: 2.4, at: 56, dur: 12 }} />
          <Cut s={{ pts: [[CX + R0 + 34, CY - 30], [CX + R0 + 34, CY + 30]], w: 2.2, at: 60, dur: 8 }} />
          <Cut s={{ pts: [[CX + R3 - 22, CY], [CX + R0 + 6, CY]], w: 2.2, at: 64, dur: 12 }} />
          <Cut
            s={{ pts: [[CX + R0 + 18, CY - 7], [CX + R0 + 4, CY], [CX + R0 + 18, CY + 7]], w: 2.2, at: 72, dur: 6 }}
          />
          <text x={CX + 178} y={CY - 40} textAnchor="middle" fontFamily={F.roman} fontSize={12} letterSpacing={3} fill={P.ink}>
            SYSCALL
          </text>

          {/* 圆框 1：页表 */}
          <CoverRoundel cx={1470} cy={402} r={126} n="1" at={78} label="TABULA PAGINARUM" sci="virtus → physica">
            <Grid x={1380} y={340} cols={2} rows={4} cw={48} ch={24} at={86} gap={5} />
            <Grid x={1490} y={340} cols={2} rows={4} cw={48} ch={24} at={90} gap={5} />
            {[0, 1].map((i) => (
              <Link key={i} from={[1440, 352 + i * 58]} to={[1486, 384 + i * 58]} at={96 + i * 3} w={1.1} />
            ))}
            <text x={1412} y={478} textAnchor="middle" fontFamily={F.italic} fontStyle="italic" fontSize={11} fill={P.inkSoft}>
              virt
            </text>
            <text x={1518} y={478} textAnchor="middle" fontFamily={F.italic} fontStyle="italic" fontSize={11} fill={P.inkSoft}>
              phys
            </text>
          </CoverRoundel>

          {/* 圆框 2：时间片 */}
          <CoverRoundel cx={1470} cy={720} r={108} n="2" at={96} label="TEMPORIS SECTIO" sci="quattuor proc.">
            <Cut s={{ pts: [[1386, 690], [1554, 690]], w: 1.6, at: 104, dur: 12 }} />
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <Edge shape={rectPts(1386 + i * 42, 696, 40, 42)} w={1.4} at={108 + i * 3} dur={8} />
                <Fill shape={rectPts(1388 + i * 42, 698, 36, 38)} at={112 + i * 3} spacing={5} w={0.8} angle={i % 2 ? -46 : 46} />
              </g>
            ))}
            <text x={1470} y={764} textAnchor="middle" fontFamily={F.roman} fontSize={11} letterSpacing={2} fill={P.inkSoft}>
              ROUND ROBIN
            </text>
          </CoverRoundel>

          <Wash cx={CX} cy={CY} rx={R0 - 8} ry={R0 - 10} color={P.rose} at={136} opacity={0.3} blur={12} />
          <CoverLeader from={[CX + 150, CY + 190]} to={[1080, 872]} at={112} text="系统调用是唯一的合法越界" bend={0.35} />
          <CoverColophon text="ad naturam del. · MMXXVI" />
        </>
      }
      labels={
        <>
          <div
            style={{
              position: "absolute",
              left: 250,
              top: 300,
              fontFamily: F.script,
              fontSize: 32,
              color: P.inkSoft,
              transform: "rotate(-5deg)",
            }}
          >
            imperium
          </div>
          <div
            style={{
              position: "absolute",
              left: 246,
              top: 770,
              fontFamily: F.cnKai,
              fontSize: 17,
              color: P.inkSoft,
              letterSpacing: 3,
              lineHeight: 1.9,
            }}
          >
            外院跑程序
            <br />
            内殿管资源
            <br />
            中间一道门
          </div>
        </>
      }
    />
  );
};

// ==========================================================================
// IV · 计算机网络 —— 一张地球仪，几条跨洋链路
// ==========================================================================

export const CoverNET: React.FC = () => {
  const CX = 700;
  const CY = 548;
  const R = 236;

  return (
    <Cover
      no="COLLECTIO IV"
      title="计算机网络"
      sub="Retia Computatralia"
      keywords="分层 · 封装 · 寻址 · 路由 · 可靠传输"
      art={
        <>
          {/* 地球仪 */}
          <Cut s={{ pts: ellipsePts(CX, CY, R, R, 140), w: 3.4, at: 6, dur: 28, opt: { swell: 0.25 } }} />
          <clipPath id="net-globe">
            <circle cx={CX} cy={CY} r={R - 4} />
          </clipPath>
          <g clipPath="url(#net-globe)">
            {/* 经线 */}
            {[0.32, 0.62, 1].map((k, i) => (
              <Cut key={`m${i}`} s={{ pts: ellipsePts(CX, CY, R * k, R, 90), w: 1.2, at: 14 + i * 5, dur: 18 }} />
            ))}
            {/* 纬线 */}
            {[-0.55, 0, 0.55].map((k, i) => (
              <Cut
                key={`p${i}`}
                s={{
                  pts: ellipsePts(CX, CY + R * k, R * Math.sqrt(Math.max(0.05, 1 - k * k)), 26, 80),
                  w: i === 1 ? 1.8 : 1.1,
                  at: 22 + i * 5,
                  dur: 18,
                }}
              />
            ))}
            {/* 赤道加粗 */}
            <Cut s={{ pts: [[CX - R, CY], [CX + R, CY]], w: 1.6, at: 34, dur: 20 }} />
          </g>

          {/* 三个节点 + 跨洋链路 */}
          {[
            [CX - 96, CY - 116],
            [CX + 40, CY + 30],
            [CX - 60, CY + 150],
          ].map(([x, y], i) => (
            <g key={i}>
              <Cut s={{ pts: ellipsePts(x, y, 18, 18, 30), w: 2.6, at: 54 + i * 4, dur: 8 }} />
              <Fill shape={ellipsePts(x, y, 15, 15, 28)} at={58 + i * 4} spacing={4} w={0.9} />
            </g>
          ))}
          <Cut
            s={{
              pts: [
                [CX - 96, CY - 116],
                [CX - 60, CY - 40],
                [CX + 40, CY + 30],
              ],
              w: 3.2,
              at: 66,
              dur: 18,
              opt: { taperIn: 0.1, taperOut: 0.12 },
            }}
          />
          <Cut
            s={{
              pts: [
                [CX + 40, CY + 30],
                [CX + 10, CY + 100],
                [CX - 60, CY + 150],
              ],
              w: 3.2,
              at: 72,
              dur: 16,
              opt: { taperIn: 0.1, taperOut: 0.12 },
            }}
          />
          <Cut
            s={{
              pts: [
                [CX - 96, CY - 116],
                [CX - 150, CY + 20],
                [CX - 60, CY + 150],
              ],
              w: 1.8,
              at: 80,
              dur: 18,
              opt: { taperIn: 0.2, taperOut: 0.25 },
            }}
          />
          {/* 底座 */}
          <Cut s={{ pts: [[CX - 60, CY + R + 34], [CX + 60, CY + R + 34]], w: 2.4, at: 90, dur: 14 }} />
          <Cut s={{ pts: [[CX - 34, CY + R + 6], [CX - 52, CY + R + 34]], w: 2, at: 88, dur: 12 }} />
          <Cut s={{ pts: [[CX + 34, CY + R + 6], [CX + 52, CY + R + 34]], w: 2, at: 89, dur: 12 }} />

          {/* 协议栈 */}
          <Stack x={1120} y={392} w={270} n={5} at={62} />
          {["应用层", "传输层", "网络层", "链路层", "物理层"].map((t, i) => (
            <text
              key={t}
              x={1255}
              y={416 + i * 40}
              textAnchor="middle"
              fontFamily={F.cnKai}
              fontSize={14}
              fill={P.ink}
              letterSpacing={3}
            >
              {t}
            </text>
          ))}
          <text x={1255} y={608} textAnchor="middle" fontFamily={F.italic} fontStyle="italic" fontSize={13} fill={P.inkSoft}>
            strata protocollorum
          </text>

          {/* 圆框 1：三次握手 */}
          <CoverRoundel cx={1620} cy={420} r={112} n="1" at={104} label="MANUS CONIUNCTIO" sci="ter, et semel">
            <Cut s={{ pts: [[1566, 366], [1566, 486]], w: 1.6, at: 112, dur: 12 }} />
            <Cut s={{ pts: [[1674, 366], [1674, 486]], w: 1.6, at: 112, dur: 12 }} />
            <Link from={[1570, 384]} to={[1668, 384]} at={116} w={1.5} />
            <Link from={[1668, 414]} to={[1570, 414]} at={122} w={1.5} />
            <Link from={[1570, 444]} to={[1668, 444]} at={128} w={1.5} />
            <text x={1620} y={502} textAnchor="middle" fontFamily={F.roman} fontSize={11} letterSpacing={2} fill={P.inkSoft}>
              SYN · ACK · ACK
            </text>
          </CoverRoundel>

          {/* 圆框 2：封装 */}
          <CoverRoundel cx={1620} cy={730} r={104} n="2" at={124} label="CAPSULA" sci="ter circumdatur">
            <Edge shape={roundRectPts(1558, 690, 124, 78, 4)} w={1.6} at={132} dur={10} />
            <Edge shape={roundRectPts(1574, 704, 92, 50, 3)} w={1.4} at={136} dur={9} />
            <Fill shape={rectPts(1590, 718, 60, 22)} at={142} spacing={4} w={0.8} />
            <text x={1620} y={786} textAnchor="middle" fontFamily={F.roman} fontSize={11} letterSpacing={2} fill={P.inkSoft}>
              HEADER · DATA
            </text>
          </CoverRoundel>

          <Wash cx={CX} cy={CY} rx={R - 20} ry={R - 24} color={P.indigo} at={140} opacity={0.28} blur={18} />
          <CoverLeader from={[CX + 40, CY + 16]} to={[1000, 660]} at={96} text="一跳一跳地走" bend={0.45} />
          <CoverColophon text="ad naturam del. · MMXXVI" />
        </>
      }
      labels={
        <>
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 292,
              fontFamily: F.script,
              fontSize: 32,
              color: P.inkSoft,
              transform: "rotate(-5deg)",
            }}
          >
            orbis
          </div>
          <div
            style={{
              position: "absolute",
              left: 286,
              top: 830,
              fontFamily: F.cnKai,
              fontSize: 17,
              color: P.inkSoft,
              letterSpacing: 3,
              lineHeight: 1.9,
            }}
          >
            上面一层只管一件事
            <br />
            信封套信封
            <br />
            到了再拆开
          </div>
        </>
      }
    />
  );
};
