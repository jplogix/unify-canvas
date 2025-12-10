import { useState } from "react";
import { Share2, Copy, Check, Link, Eye, Loader2 } from "lucide-react";

interface ShareDialogProps {
  excalidrawAPI: any;
}

export function ShareDialog({ excalidrawAPI }: ShareDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateShareLink = async () => {
    if (!excalidrawAPI) return;

    setIsGenerating(true);
    setError(null);

    try {
      const elements = excalidrawAPI.getSceneElements();
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();

      const response = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          elements,
          appState: {
            viewBackgroundColor: appState.viewBackgroundColor,
            zoom: appState.zoom,
            scrollX: appState.scrollX,
            scrollY: appState.scrollY,
          },
          files,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create share link");
      }

      const data = await response.json();
      const baseUrl = window.location.origin;
      setShareLink(`${baseUrl}/view/${data.shortCode}`);
      setIsOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create link");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareLink) return;
    await navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setIsOpen(false);
    setShareLink(null);
    setError(null);
  };

  return (
    <>
      <button
        onClick={generateShareLink}
        disabled={isGenerating}
        data-testid="button-share"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px",
          background: "#6965DB",
          color: "white",
          border: "none",
          borderRadius: 8,
          cursor: isGenerating ? "wait" : "pointer",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        {isGenerating ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Share2 size={16} />
        )}
        Share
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
              maxWidth: 480,
              width: "90%",
              border: "1px solid #333",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ background: "#6965DB", borderRadius: 8, padding: 8 }}>
                <Link size={20} color="white" />
              </div>
              <div>
                <h2 style={{ color: "white", fontSize: "1.25rem", margin: 0 }}>Share Drawing</h2>
                <p style={{ color: "#888", fontSize: "0.875rem", margin: 0 }}>
                  Create a view-only link
                </p>
              </div>
            </div>

            <div style={{
              background: "#252525",
              borderRadius: 8,
              padding: 16,
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}>
              <Eye size={20} color="#6965DB" />
              <div>
                <p style={{ color: "white", margin: 0, fontSize: "0.875rem", fontWeight: 500 }}>
                  View-Only Mode
                </p>
                <p style={{ color: "#888", margin: 0, fontSize: "0.75rem" }}>
                  Recipients can only view - no editing, no toolbars
                </p>
              </div>
            </div>

            {error ? (
              <div style={{
                background: "#ff4d4f20",
                border: "1px solid #ff4d4f",
                borderRadius: 8,
                padding: 12,
                marginBottom: 16,
                color: "#ff4d4f",
                fontSize: "0.875rem",
              }}>
                {error}
              </div>
            ) : (
              <div style={{
                background: "#252525",
                borderRadius: 8,
                padding: 12,
                marginBottom: 20,
                wordBreak: "break-all",
                fontSize: "0.875rem",
                color: "#6965DB",
              }}>
                {shareLink || "Generating link..."}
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
                Close
              </button>
              <button
                onClick={copyToClipboard}
                disabled={!shareLink}
                data-testid="button-copy-link"
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 16px",
                  background: shareLink ? "#6965DB" : "#444",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  cursor: shareLink ? "pointer" : "not-allowed",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied!" : "Copy Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
