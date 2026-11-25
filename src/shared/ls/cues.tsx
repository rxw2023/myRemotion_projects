import React, { createContext, useContext } from "react";

// ==========================================================================
// 字幕节拍
//
// 组件不认识"第几秒"，只认识"第几句"。场景里写 at(3) 就是第 4 句字幕开头。
// 改旁白 → 重跑 TTS → 时间轴整体重排，编舞和运镜自动跟着走。
// ==========================================================================

export interface Cue {
  text: string;
  start: number;
  end: number;
}

const Ctx = createContext<Record<string, Cue[]>>({});

export const CueProvider: React.FC<{ cues: Record<string, Cue[]>; children: React.ReactNode }> = ({ cues, children }) => (
  <Ctx.Provider value={cues}>{children}</Ctx.Provider>
);

export const useCues = (id: string) => {
  const all = useContext(Ctx);
  const list = all[id] ?? [];
  const starts = list.map((c) => c.start);
  const at = (i: number, offset = 0) => (starts[Math.min(i, Math.max(0, starts.length - 1))] ?? 0) + offset;
  /** 当前正在说的第几句 */
  const idx = (f: number) => {
    let k = 0;
    for (let i = 0; i < list.length; i += 1) if (f >= list[i].start) k = i;
    return k;
  };
  const cur = (f: number) => list[idx(f)];
  return { list, starts, at, idx, cur };
};
