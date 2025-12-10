import { useState } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";

export function ExcalidrawWrapper() {
  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <Excalidraw theme="dark" />
    </div>
  );
}
