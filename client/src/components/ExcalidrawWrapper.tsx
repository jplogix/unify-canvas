import { useState, useEffect } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { DeploymentGuide } from "./DeploymentGuide";
import { ShareDialog } from "./ShareDialog";
import { AIConvertDialog } from "./AIConvertDialog";
import { SaveLoadDialog } from "./SaveLoadDialog";
import { createLibraryItems } from "@/lib/ecommerceLibrary";

interface ExcalidrawWrapperProps {
  viewOnly?: boolean;
  initialElements?: any[];
  initialAppState?: any;
  initialFiles?: any;
}

export function ExcalidrawWrapper({ 
  viewOnly = false, 
  initialElements, 
  initialAppState, 
  initialFiles 
}: ExcalidrawWrapperProps) {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  const [libraryLoaded, setLibraryLoaded] = useState(false);

  useEffect(() => {
    if (excalidrawAPI && initialElements) {
      if (initialFiles && Object.keys(initialFiles).length > 0) {
        excalidrawAPI.addFiles(Object.values(initialFiles));
      }
      excalidrawAPI.updateScene({
        elements: initialElements || [],
        appState: initialAppState || {},
      });
    }
  }, [excalidrawAPI, initialElements, initialAppState, initialFiles]);

  useEffect(() => {
    const loadLibrary = async () => {
      if (excalidrawAPI && !libraryLoaded && !viewOnly) {
        try {
          const libraryItems = await createLibraryItems(excalidrawAPI);
          excalidrawAPI.updateLibrary({
            libraryItems,
            merge: false,
            openLibraryMenu: false,
          });
          setLibraryLoaded(true);
        } catch (e) {
          console.error("Failed to load library", e);
        }
      }
    };
    loadLibrary();
  }, [excalidrawAPI, libraryLoaded, viewOnly]);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#121212" }}>
      {!viewOnly && (
        <>
          <div style={{ position: "absolute", top: 22, left: 67, zIndex: 5, pointerEvents: "none" }}>
            <h1 style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", userSelect: "none", fontFamily: "Virgil, Segoe Script, Bradley Hand, cursive", margin: 0 }}>
              Unify Canvas <span style={{ color: "#6965DB" }}>Pro</span>
            </h1>
          </div>

          <div style={{ position: "absolute", bottom: 16, left: 16, zIndex: 5, display: "flex", gap: 8 }}>
            <ShareDialog excalidrawAPI={excalidrawAPI} />
            <SaveLoadDialog excalidrawAPI={excalidrawAPI} />
            <AIConvertDialog excalidrawAPI={excalidrawAPI} />
          </div>

          <div style={{ position: "absolute", bottom: 16, right: 16, zIndex: 5 }}>
            <DeploymentGuide />
          </div>
        </>
      )}

      <Excalidraw
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        theme="dark"
        viewModeEnabled={viewOnly}
        UIOptions={viewOnly ? {
          canvasActions: {
            changeViewBackgroundColor: false,
            clearCanvas: false,
            export: false,
            loadScene: false,
            saveToActiveFile: false,
            toggleTheme: false,
            saveAsImage: false,
          },
          tools: {
            image: false,
          },
        } : {
          canvasActions: {
            loadScene: false,
          },
        }}
      />
    </div>
  );
}
