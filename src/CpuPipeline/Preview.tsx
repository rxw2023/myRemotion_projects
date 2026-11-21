import React from "react";
import { AbsoluteFill } from "remotion";
import { CueProvider } from "../shared/px/ui";
import { CUES } from "./timings";
import { S00 } from "./scenes-a";

/**
 * 单场预览：只出 s00，用来在铺开 12 场之前对版式与角色。
 * 帧号采样：npx remotion still PipelineS00 out/s00.png --frame=300
 */
export const PipelineS00: React.FC = () => (
  <CueProvider cues={CUES}>
    <AbsoluteFill style={{ backgroundColor: "#F2F5F8" }}>
      <S00 />
    </AbsoluteFill>
  </CueProvider>
);
