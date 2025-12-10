import { useState, useEffect, useRef } from "react";
import { Excalidraw, MainMenu, WelcomeScreen } from "@excalidraw/excalidraw";
import { DeploymentGuide } from "./DeploymentGuide";
import { EcommerceToolbar } from "./EcommerceToolbar";
import { nanoid } from "nanoid";

export function ExcalidrawWrapper() {
  const [excalidrawAPI, setExcalidrawAPI] = useState<any>(null);
  
  // Custom font loading if needed, though Excalidraw handles its own generally
  
  const handleInsertImage = async (src: string) => {
    if (!excalidrawAPI) return;
    
    // In a real app, we'd fetch the blob, but for this mock, 
    // we'll try to rely on Excalidraw's ability to handle data/links if we can.
    // However, robustly, we need to add the file to the `files` state.
    
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const dataURL = reader.result as string;
        const fileId = nanoid();
        
        // Add file to Excalidraw's data
        excalidrawAPI.addFiles([
          {
            id: fileId,
            dataURL: dataURL,
            mimeType: blob.type,
            created: Date.now(),
            lastRetrieved: Date.now(),
          }
        ]);
        
        // Add element referencing the file
        const imageElement = {
          type: "image",
          fileId: fileId,
          status: "saved",
          x: excalidrawAPI.getAppState().scrollX + window.innerWidth / 2 - 50, // center-ish
          y: excalidrawAPI.getAppState().scrollY + window.innerHeight / 2 - 50,
          width: 100,
          height: 100,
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
    <div 
      className="h-screen w-screen overflow-hidden bg-[#121212] flex flex-col relative"
      style={{ height: "100vh", width: "100vw" }}
    >
      <div className="absolute top-4 left-4 z-10">
         <h1 className="text-white/30 font-drawing text-xl pointer-events-none select-none">
           E-Com Draw <span className="text-[#6965DB]">Pro</span>
         </h1>
      </div>

      <EcommerceToolbar onInsertImage={handleInsertImage} />

      <div className="flex-1 w-full h-full" style={{ position: "relative" }}>
        <Excalidraw
          excalidrawAPI={(api) => setExcalidrawAPI(api)}
          theme="dark"
          initialData={{
            appState: { 
              viewBackgroundColor: "#121212", 
              currentItemFontFamily: 1, // Virgil
              theme: "dark"
            },
            scrollToContent: true
          }}
          renderTopRightUI={() => (
            <div className="flex gap-2">
              <DeploymentGuide />
            </div>
          )}
        >
          <MainMenu>
            <MainMenu.DefaultItems.LoadScene />
            <MainMenu.DefaultItems.SaveToActiveFile />
            <MainMenu.DefaultItems.Export />
            <MainMenu.DefaultItems.SaveAsImage />
            <MainMenu.DefaultItems.Help />
            <MainMenu.DefaultItems.ClearCanvas />
            <MainMenu.Separator />
            <MainMenu.Item onSelect={() => window.open("https://github.com/excalidraw/excalidraw", "_blank")}>
              Excalidraw GitHub
            </MainMenu.Item>
          </MainMenu>
          {/* WelcomeScreen can sometimes cause layout issues if not properly containerized, 
              but usually it's fine. We'll keep it but ensure the parent has explicit relative positioning. */}
          <WelcomeScreen />
        </Excalidraw>
      </div>
    </div>
  );
}
