import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { DeploymentGuide } from "./DeploymentGuide";

export function ExcalidrawWrapper() {
  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#121212" }}>
      <div style={{ position: "absolute", top: 16, left: 16, zIndex: 10, pointerEvents: "none" }}>
        <h1 style={{ color: "rgba(255,255,255,0.3)", fontSize: "1.25rem", userSelect: "none", fontFamily: "sans-serif", margin: 0 }}>
          E-Com Draw <span style={{ color: "#6965DB" }}>Pro</span>
        </h1>
      </div>

      <div style={{ position: "absolute", top: 16, right: 16, zIndex: 10 }}>
        <DeploymentGuide />
      </div>

      <Excalidraw theme="dark" />
    </div>
  );
}
