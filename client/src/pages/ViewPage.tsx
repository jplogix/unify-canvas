import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { ExcalidrawWrapper } from "@/components/ExcalidrawWrapper";
import { Loader2 } from "lucide-react";

interface SharedData {
  elements: any[];
  appState: any;
  files: any;
}

export default function ViewPage() {
  const params = useParams<{ shortCode: string }>();
  const [data, setData] = useState<SharedData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSharedData = async () => {
      try {
        const response = await fetch(`/api/share/${params.shortCode}`);
        if (!response.ok) {
          throw new Error("Shared link not found");
        }
        const result = await response.json();
        setData({
          elements: result.elements || [],
          appState: result.appState || {},
          files: result.files || {},
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setIsLoading(false);
      }
    };

    if (params.shortCode) {
      fetchSharedData();
    }
  }, [params.shortCode]);

  if (isLoading) {
    return (
      <div style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#121212",
        flexDirection: "column",
        gap: 16,
      }}>
        <Loader2 size={48} color="#6965DB" className="animate-spin" />
        <p style={{ color: "#888" }}>Loading design...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#121212",
        flexDirection: "column",
        gap: 16,
      }}>
        <h1 style={{ color: "white", fontSize: "1.5rem" }}>Design Not Found</h1>
        <p style={{ color: "#888" }}>{error}</p>
        <a 
          href="/" 
          style={{ 
            color: "#6965DB", 
            textDecoration: "none",
            padding: "10px 20px",
            border: "1px solid #6965DB",
            borderRadius: 8,
          }}
        >
          Go to Editor
        </a>
      </div>
    );
  }

  return (
    <ExcalidrawWrapper
      viewOnly={true}
      initialElements={data?.elements}
      initialAppState={data?.appState}
      initialFiles={data?.files}
    />
  );
}
