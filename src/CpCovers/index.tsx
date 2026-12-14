import React from "react";
import { AbsoluteFill } from "remotion";
import { CoverDS, CoverCO, CoverOS, CoverNET } from "./covers";

/** 408 四门科目的合集封面，同一套铜版画版式 */
export const CoverDSComp: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <CoverDS />
  </AbsoluteFill>
);

export const CoverCOComp: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <CoverCO />
  </AbsoluteFill>
);

export const CoverOSComp: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <CoverOS />
  </AbsoluteFill>
);

export const CoverNETComp: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <CoverNET />
  </AbsoluteFill>
);

/** 四张并排（校验套系一致性用） */
export const CoverSet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F1E8D2" }}>
    <CoverDS />
  </AbsoluteFill>
);
