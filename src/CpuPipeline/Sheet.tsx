import React from "react";
import { P, PF } from "../shared/px/tokens";
import { Head, Panel, Paper } from "../shared/px/ui";
import { WhaleGirl } from "../shared/px/mascot";

// ==========================================================================
// 角色设定图（still 出图）
//
//   npx remotion still PipelineWhaleSheet out/whale-sheet.png --frame=12
//
// 立绘换成 AI 生成的原创角色后，这一页记两件事：
// 她在片子里多大、以什么姿态出现；以及哪些动效做了、哪些没做（和为什么）。
// ==========================================================================

const NOTES = [
  ["立绘", "AI 生成的原创角色 · 透明底 · 裁掉留白后 620×1008"],
  ["入片尺寸", "10px/格 → 高 340 · 宽 209，站右下角，脚踩 936"],
  ["呼吸", "整图每 12 帧上抬 2px，步进不补间"],
  ["跳跃", "hopTo() 分段位移，每段走一条小弧 —— 关键处走上来指"],
  ["说话", "不假造嘴型，用右侧三根声波条跟着字幕跳"],
  ["没做", "逐帧眨眼与分层四拍：需要把头/发/尾拆成单独的图，否则一动就穿帮"],
];

export const WhaleSheet: React.FC = () => {
  return (
    <Paper label="408 · 指令流水线 · 角色设定">
      <Head x={96} y={104} no="★" text="鲸鱼娘 · 立绘与用法" color={P.ink} delay={0} size={28} />

      <Panel x={96} y={176} w={420} h={470} delay={0} color={P.cyan} />
      <div style={{ position: "absolute", left: 118, top: 190, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.cyan }}>
        入片尺寸 · h 340
      </div>
      <WhaleGirl x={200} y={218} px={10} state="talk" ground={false} />

      <Panel x={548} y={176} w={300} h={470} delay={0} color={P.line} />
      <div style={{ position: "absolute", left: 568, top: 190, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.sub }}>
        缩小 · h 240
      </div>
      <WhaleGirl x={600} y={250} px={7} state="idle" ground={false} />

      <Panel x={880} y={176} w={300} h={470} delay={0} color={P.line} />
      <div style={{ position: "absolute", left: 900, top: 190, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.sub }}>
        再缩 · h 170
      </div>
      <WhaleGirl x={940} y={300} px={5} state="idle" ground={false} />

      <div style={{ position: "absolute", left: 96, top: 676, fontFamily: PF.mono, fontSize: 12, letterSpacing: 2, color: P.sub }}>
        NOTES
      </div>
      {NOTES.map(([k, v], i) => {
        const y = 706 + i * 44;
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: 96, top: y, width: 96, fontFamily: PF.cn, fontSize: 15, fontWeight: 700, color: P.ink }}>
              {k}
            </div>
            <div style={{ position: "absolute", left: 200, top: y, width: 1100, fontFamily: PF.cn, fontSize: 15, lineHeight: 1.6, color: P.sub }}>
              {v}
            </div>
          </React.Fragment>
        );
      })}
    </Paper>
  );
};
