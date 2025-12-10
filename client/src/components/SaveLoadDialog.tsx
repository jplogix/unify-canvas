import { useState, useEffect } from "react";
import { Save, FolderOpen, Trash2, Edit2, Check, X, Loader2, Plus } from "lucide-react";

interface Design {
  id: string;
  name: string;
  elements: any[];
  appState: any;
  files: any;
  createdAt: string;
  updatedAt: string;
}

interface SaveLoadDialogProps {
  excalidrawAPI: any;
}

export function SaveLoadDialog({ excalidrawAPI }: SaveLoadDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newDesignName, setNewDesignName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);

  const fetchDesigns = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/designs");
      if (response.ok) {
        const data = await response.json();
        setDesigns(data);
      }
    } catch (error) {
      console.error("Failed to fetch designs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchDesigns();
    }
  }, [isOpen]);

  const handleSaveNew = async () => {
    if (!newDesignName.trim() || !excalidrawAPI) return;

    setIsSaving(true);
    try {
      const elements = excalidrawAPI.getSceneElements();
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();

      const response = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newDesignName.trim(),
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

      if (response.ok) {
        setNewDesignName("");
        setShowNewForm(false);
        fetchDesigns();
      }
    } catch (error) {
      console.error("Failed to save design:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!excalidrawAPI) return;

    setIsSaving(true);
    try {
      const elements = excalidrawAPI.getSceneElements();
      const appState = excalidrawAPI.getAppState();
      const files = excalidrawAPI.getFiles();

      const response = await fetch(`/api/designs/${id}`, {
        method: "PUT",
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

      if (response.ok) {
        fetchDesigns();
      }
    } catch (error) {
      console.error("Failed to update design:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRename = async (id: string) => {
    if (!editingName.trim()) return;

    try {
      const response = await fetch(`/api/designs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingName.trim() }),
      });

      if (response.ok) {
        setEditingId(null);
        fetchDesigns();
      }
    } catch (error) {
      console.error("Failed to rename design:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/designs/${id}`, { method: "DELETE" });
      if (response.ok) {
        fetchDesigns();
      }
    } catch (error) {
      console.error("Failed to delete design:", error);
    }
  };

  const handleLoad = async (design: Design) => {
    if (!excalidrawAPI) return;

    if (design.files && Object.keys(design.files).length > 0) {
      excalidrawAPI.addFiles(Object.values(design.files));
    }
    excalidrawAPI.updateScene({
      elements: design.elements || [],
      appState: design.appState || {},
    });
    setIsOpen(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        data-testid="button-save-load"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px",
          background: "#252525",
          color: "white",
          border: "1px solid #444",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        <FolderOpen size={16} />
        My Designs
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
          onClick={() => setIsOpen(false)}
        >
          <div
            style={{
              background: "#1e1e1e",
              borderRadius: 12,
              padding: 24,
              maxWidth: 560,
              width: "90%",
              maxHeight: "80vh",
              display: "flex",
              flexDirection: "column",
              border: "1px solid #333",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ background: "#6965DB", borderRadius: 8, padding: 8 }}>
                  <FolderOpen size={20} color="white" />
                </div>
                <div>
                  <h2 style={{ color: "white", fontSize: "1.25rem", margin: 0 }}>My Designs</h2>
                  <p style={{ color: "#888", fontSize: "0.875rem", margin: 0 }}>
                    Save, load, and manage your designs
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: "transparent", border: "none", cursor: "pointer", padding: 4 }}
              >
                <X size={20} color="#888" />
              </button>
            </div>

            {showNewForm ? (
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <input
                  type="text"
                  value={newDesignName}
                  onChange={(e) => setNewDesignName(e.target.value)}
                  placeholder="Enter design name..."
                  autoFocus
                  data-testid="input-design-name"
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    background: "#252525",
                    border: "1px solid #444",
                    borderRadius: 8,
                    color: "white",
                    fontSize: "0.875rem",
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSaveNew()}
                />
                <button
                  onClick={handleSaveNew}
                  disabled={!newDesignName.trim() || isSaving}
                  data-testid="button-save-new"
                  style={{
                    padding: "10px 16px",
                    background: "#6965DB",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                </button>
                <button
                  onClick={() => { setShowNewForm(false); setNewDesignName(""); }}
                  style={{
                    padding: "10px 16px",
                    background: "transparent",
                    color: "#888",
                    border: "1px solid #444",
                    borderRadius: 8,
                    cursor: "pointer",
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowNewForm(true)}
                data-testid="button-new-design"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "12px",
                  background: "#252525",
                  color: "#6965DB",
                  border: "1px dashed #6965DB",
                  borderRadius: 8,
                  cursor: "pointer",
                  marginBottom: 16,
                  width: "100%",
                }}
              >
                <Plus size={16} />
                Save Current Design
              </button>
            )}

            <div style={{ flex: 1, overflowY: "auto" }}>
              {isLoading ? (
                <div style={{ textAlign: "center", padding: 32 }}>
                  <Loader2 size={32} color="#6965DB" className="animate-spin" style={{ margin: "0 auto" }} />
                </div>
              ) : designs.length === 0 ? (
                <div style={{ textAlign: "center", padding: 32, color: "#666" }}>
                  No saved designs yet
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {designs.map((design) => (
                    <div
                      key={design.id}
                      data-testid={`design-item-${design.id}`}
                      style={{
                        background: "#252525",
                        borderRadius: 8,
                        padding: 12,
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      {editingId === design.id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          autoFocus
                          style={{
                            flex: 1,
                            padding: "6px 10px",
                            background: "#1e1e1e",
                            border: "1px solid #6965DB",
                            borderRadius: 4,
                            color: "white",
                            fontSize: "0.875rem",
                          }}
                          onKeyDown={(e) => e.key === "Enter" && handleRename(design.id)}
                        />
                      ) : (
                        <div style={{ flex: 1 }}>
                          <p style={{ color: "white", margin: 0, fontWeight: 500 }}>{design.name}</p>
                          <p style={{ color: "#666", fontSize: "0.75rem", margin: 0 }}>
                            {formatDate(design.updatedAt)}
                          </p>
                        </div>
                      )}

                      <div style={{ display: "flex", gap: 4 }}>
                        {editingId === design.id ? (
                          <>
                            <button
                              onClick={() => handleRename(design.id)}
                              style={{ background: "#6965DB", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                            >
                              <Check size={14} color="white" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              style={{ background: "#444", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                            >
                              <X size={14} color="white" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleLoad(design)}
                              data-testid={`button-load-${design.id}`}
                              style={{ background: "#6965DB", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                              title="Load"
                            >
                              <FolderOpen size={14} color="white" />
                            </button>
                            <button
                              onClick={() => handleUpdate(design.id)}
                              data-testid={`button-update-${design.id}`}
                              style={{ background: "#444", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                              title="Update with current"
                            >
                              <Save size={14} color="white" />
                            </button>
                            <button
                              onClick={() => { setEditingId(design.id); setEditingName(design.name); }}
                              style={{ background: "#444", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                              title="Rename"
                            >
                              <Edit2 size={14} color="white" />
                            </button>
                            <button
                              onClick={() => handleDelete(design.id)}
                              data-testid={`button-delete-${design.id}`}
                              style={{ background: "#ff4d4f20", border: "none", borderRadius: 4, padding: 6, cursor: "pointer" }}
                              title="Delete"
                            >
                              <Trash2 size={14} color="#ff4d4f" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
