import { useState, useRef } from "react";
import { Wand2, Upload, X, Loader2, ImageIcon, Grid3X3, Boxes } from "lucide-react";

interface AIConvertDialogProps {
  excalidrawAPI: any;
}

type ConversionMode = "high_fidelity" | "wireframe" | "abstracted_diagram";

const modes: { id: ConversionMode; label: string; description: string; icon: React.ReactNode }[] = [
  {
    id: "high_fidelity",
    label: "High Fidelity",
    description: "Pixel-accurate UI representation",
    icon: <ImageIcon size={20} />,
  },
  {
    id: "wireframe",
    label: "Wireframe",
    description: "Simple shapes and layout",
    icon: <Grid3X3 size={20} />,
  },
  {
    id: "abstracted_diagram",
    label: "Diagram",
    description: "Logical flow & components",
    icon: <Boxes size={20} />,
  },
];

export function AIConvertDialog({ excalidrawAPI }: AIConvertDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<ConversionMode>("wireframe");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please drop an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleConvert = async () => {
    if (!imagePreview || !excalidrawAPI) return;

    setIsConverting(true);
    setError(null);

    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: imagePreview,
          mode: selectedMode,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Conversion failed");
      }

      const { elements } = await response.json();
      
      const currentElements = excalidrawAPI.getSceneElements();
      excalidrawAPI.updateScene({
        elements: [...currentElements, ...elements],
      });

      setIsOpen(false);
      setImagePreview(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed");
    } finally {
      setIsConverting(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setImagePreview(null);
    setError(null);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        data-testid="button-ai-convert"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px",
          background: "linear-gradient(135deg, #6965DB 0%, #8B5CF6 100%)",
          color: "white",
          border: "none",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        <Wand2 size={16} />
        AI Convert
      </button>

      {isOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={handleClose}
        >
          <div
            style={{
              background: "#1e1e1e",
              borderRadius: 12,
              padding: 24,
              maxWidth: 560,
              width: "90%",
              border: "1px solid #333",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ background: "linear-gradient(135deg, #6965DB 0%, #8B5CF6 100%)", borderRadius: 8, padding: 8 }}>
                  <Wand2 size={20} color="white" />
                </div>
                <div>
                  <h2 style={{ color: "white", fontSize: "1.25rem", margin: 0 }}>AI Image to Diagram</h2>
                  <p style={{ color: "#888", fontSize: "0.875rem", margin: 0 }}>
                    Convert screenshots to editable shapes
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}
              >
                <X size={20} color="#888" />
              </button>
            </div>

            <div
              style={{
                border: "2px dashed #444",
                borderRadius: 8,
                padding: 32,
                textAlign: "center",
                marginBottom: 20,
                cursor: "pointer",
                background: imagePreview ? "transparent" : "#252525",
              }}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 4 }}
                />
              ) : (
                <>
                  <Upload size={32} color="#666" style={{ marginBottom: 12 }} />
                  <p style={{ color: "#888", margin: 0 }}>
                    Drag & drop an image or click to upload
                  </p>
                  <p style={{ color: "#666", fontSize: "0.75rem", margin: "8px 0 0" }}>
                    Supports PNG, JPG, WebP
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: "none" }}
                data-testid="input-file-upload"
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <p style={{ color: "#888", fontSize: "0.875rem", marginBottom: 12 }}>Conversion Mode</p>
              <div style={{ display: "flex", gap: 8 }}>
                {modes.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setSelectedMode(mode.id)}
                    data-testid={`button-mode-${mode.id}`}
                    style={{
                      flex: 1,
                      padding: "12px 8px",
                      background: selectedMode === mode.id ? "#6965DB20" : "#252525",
                      border: selectedMode === mode.id ? "1px solid #6965DB" : "1px solid #333",
                      borderRadius: 8,
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span style={{ color: selectedMode === mode.id ? "#6965DB" : "#888" }}>
                      {mode.icon}
                    </span>
                    <span style={{ color: "white", fontSize: "0.75rem", fontWeight: 500 }}>
                      {mode.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div style={{
                background: "#ff4d4f20",
                border: "1px solid #ff4d4f",
                borderRadius: 8,
                padding: 12,
                marginBottom: 20,
                color: "#ff4d4f",
                fontSize: "0.875rem",
              }}>
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={handleClose}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  background: "transparent",
                  color: "#888",
                  border: "1px solid #444",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: "0.875rem",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConvert}
                disabled={!imagePreview || isConverting}
                data-testid="button-convert"
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 16px",
                  background: !imagePreview || isConverting ? "#444" : "linear-gradient(135deg, #6965DB 0%, #8B5CF6 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  cursor: !imagePreview || isConverting ? "not-allowed" : "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                {isConverting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <Wand2 size={16} />
                    Convert
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
