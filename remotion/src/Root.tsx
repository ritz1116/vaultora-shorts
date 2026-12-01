import React from "react";
import { Composition } from "remotion";
import { Short, Props } from "./Short";

const FPS = 30;

const defaults: Props = {
  handle: "@the.vaultora",
  ep: { id: "preview", format: "AI TRICK", lines: [{ say: "", caption: "Preview", visual: { type: "title", text: "*Vaultora*" } }] },
  timing: { lines: [{ start: 0, end: 2 }], duration: 2 },
};

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={60}
    defaultProps={defaults}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil((props.timing.duration + 0.6) * FPS) })}
  />
);
