import { useState, useEffect } from "react";
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import { DeploymentGuide } from "./DeploymentGuide";
import { ShareDialog } from "./ShareDialog";
import { createLibraryItems } from "@/lib/ecommerceLibrary";

export function ExcalidrawWrapper() {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);
  const [libraryLoaded, setLibraryLoaded] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewOnly = params.get("view") === "1";
    const data = params.get("data");
    
    setIsViewMode(viewOnly);
    
    if (data) {
      try {
        const decoded = JSON.parse(decodeURIComponent(atob(data)));
        setInitialData(decoded);
      } catch (e) {
        console.error("Failed to parse shared data", e);
      }
    }
  }, []);

  useEffect(() => {
    if (excalidrawAPI && initialData) {
      if (initialData.files) {
        excalidrawAPI.addFiles(Object.values(initialData.files));
      }
      excalidrawAPI.updateScene({
        elements: initialData.elements || [],
        appState: initialData.appState || {},
      });
    }
  }, [excalidrawAPI, initialData]);

  useEffect(() => {
    const loadLibrary = async () => {
      if (excalidrawAPI && !libraryLoaded && !isViewMode) {
        try {
          const libraryItems = await createLibraryItems(excalidrawAPI);
          excalidrawAPI.updateLibrary({
            libraryItems,
            merge: true,
            openLibraryMenu: false,
          });
          setLibraryLoaded(true);
        } catch (e) {
          console.error("Failed to load library", e);
        }
      }
    };
    loadLibrary();
  }, [excalidrawAPI, libraryLoaded, isViewMode]);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative", background: "#121212" }}>
      {!isViewMode && (
        <>
          {/* Logo - positioned to the right of Excalidraw's hamburger menu */}
          <div style={{ position: "absolute", top: 22, left: 67, zIndex: 5, pointerEvents: "none" }}>
            <h1 style={{ color: "rgba(255,255,255,0.5)", fontSize: "1.1rem", userSelect: "none", fontFamily: "Virgil, Segoe Script, Bradley Hand, cursive", margin: 0 }}>
              Unify Canvas <span style={{ color: "#6965DB" }}>Pro</span>
            </h1>
          </div>

          {/* Share button - positioned bottom left */}
          <div style={{ position: "absolute", bottom: 16, left: 16, zIndex: 5 }}>
            <ShareDialog excalidrawAPI={excalidrawAPI} />
          </div>

          {/* Deploy button - positioned bottom right */}
          <div style={{ position: "absolute", bottom: 16, right: 16, zIndex: 5 }}>
            <DeploymentGuide />
          </div>
        </>
      )}

      <Excalidraw
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        theme="dark"
        viewModeEnabled={isViewMode}
        UIOptions={isViewMode ? {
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
        } : undefined}
      />
    </div>
  );
}
