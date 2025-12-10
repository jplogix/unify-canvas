import { useState } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { DeploymentGuide } from "./DeploymentGuide";
import { EcommerceToolbar } from "./EcommerceToolbar";
import { nanoid } from "nanoid";

export function ExcalidrawWrapper() {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);

  const handleInsertImage = async (src: string) => {
    if (!excalidrawAPI) return;

    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const reader = new FileReader();

      reader.onloadend = () => {
        const dataURL = reader.result as string;
        const fileId = nanoid();

        excalidrawAPI.addFiles([
          {
            id: fileId,
            dataURL: dataURL,
            mimeType: blob.type,
            created: Date.now(),
            lastRetrieved: Date.now(),
          },
        ]);

        const appState = excalidrawAPI.getAppState();
        const imageElement = {
          type: "image",
          id: nanoid(),
          fileId: fileId,
          status: "saved",
          x: (appState.scrollX || 0) + window.innerWidth / 2 - 50,
          y: (appState.scrollY || 0) + window.innerHeight / 2 - 50,
          width: 100,
          height: 100,
          angle: 0,
          strokeColor: "transparent",
          backgroundColor: "transparent",
          fillStyle: "solid",
          strokeWidth: 1,
          strokeStyle: "solid",
          roughness: 0,
          opacity: 100,
          roundness: null,
          seed: Math.floor(Math.random() * 100000),
          version: 1,
          versionNonce: Math.floor(Math.random() * 100000),
          isDeleted: false,
          boundElements: null,
          link: null,
          locked: false,
          scale: [1, 1],
        };

        excalidrawAPI.updateScene({
          elements: [...excalidrawAPI.getSceneElements(), imageElement],
        });
      };

      reader.readAsDataURL(blob);
    } catch (e) {
      console.error("Failed to insert image", e);
    }
  };

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#121212" }}>
      {/* Logo - positioned to the right of Excalidraw's hamburger menu */}
      <div style={{ position: "absolute", top: 22, left: 67, zIndex: 5, pointerEvents: "none" }}>
        <h1 style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", userSelect: "none", fontFamily: "Virgil, Segoe Script, Bradley Hand, cursive", margin: 0 }}>
          Unify Draw <span style={{ color: "#6965DB" }}>Pro</span>
        </h1>
      </div>

      {/* Asset Toolbar - positioned on the right side to avoid Excalidraw's left toolbar */}
      <div style={{ position: "absolute", top: "50%", right: 16, transform: "translateY(-50%)", zIndex: 5 }}>
        <EcommerceToolbar onInsertImage={handleInsertImage} />
      </div>

      {/* Deploy button - positioned bottom right */}
      <div style={{ position: "absolute", bottom: 16, right: 16, zIndex: 5 }}>
        <DeploymentGuide />
      </div>

      <Excalidraw
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        theme="dark"
      />
    </div>
  );
}
