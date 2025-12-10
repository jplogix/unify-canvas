import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Server, Terminal, Box, Shield, Globe } from "lucide-react";

export function DeploymentGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 bg-background/50 backdrop-blur-sm border-white/10 hover:bg-white/10">
          <Server size={16} className="h-4 w-4" />
          Deploy
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl h-[80vh] flex flex-col p-0 bg-[#1E1E1E] border-white/10 text-white">
        <DialogHeader className="p-6 pb-2 border-b border-white/10">
          <DialogTitle className="text-2xl font-light tracking-tight flex items-center gap-2">
            <Globe size={24} className="h-6 w-6 text-[#6965DB]" />
            Self-Hosted Deployment Guide
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Deploy your private E-Com Draw instance using Dokploy on a VPS.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-8 max-w-2xl mx-auto pb-10">
            
            <section className="space-y-4">
              <div className="flex items-center gap-3 text-[#6965DB]">
                <Box size={20} className="h-5 w-5" />
                <h3 className="text-lg font-medium text-white">1. Prerequisites</h3>
              </div>
              <ul className="list-disc pl-5 space-y-2 text-gray-300 ml-2">
                <li>A VPS (Virtual Private Server) from providers like DigitalOcean, Hetzner, or AWS.</li>
                <li>Minimum specs: 2GB RAM, 1 vCPU (Excalidraw is lightweight).</li>
                <li>Ubuntu 20.04 or 22.04 LTS installed.</li>
                <li>A domain name pointing to your VPS IP (A Record).</li>
              </ul>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3 text-[#6965DB]">
                <Terminal size={20} className="h-5 w-5" />
                <h3 className="text-lg font-medium text-white">2. Install Dokploy</h3>
              </div>
              <p className="text-gray-300 ml-2">
                SSH into your VPS and run the following command to install Dokploy and Docker automatically:
              </p>
              <div className="bg-black/50 p-4 rounded-lg border border-white/10 font-mono text-sm text-green-400 overflow-x-auto ml-2">
                curl -sSL https://dokploy.com/install.sh | sh
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3 text-[#6965DB]">
                <Shield size={20} className="h-5 w-5" />
                <h3 className="text-lg font-medium text-white">3. Configure Application</h3>
              </div>
              <div className="space-y-4 ml-2 text-gray-300">
                <p>1. Open your browser and navigate to <code className="bg-white/10 px-1 rounded">http://your-ip:3000</code> to access the Dokploy dashboard.</p>
                <p>2. Create an account and a new project "E-Com Draw".</p>
                <p>3. Go to "Services" → "Application" → "Create Service".</p>
                <p>4. Select "Docker Image" provider.</p>
                <div className="bg-[#2D2D2D] p-4 rounded-lg border border-white/5 space-y-2 text-sm">
                  <div className="grid grid-cols-[120px_1fr] gap-2">
                    <span className="text-gray-400">Image Name:</span>
                    <span className="font-mono text-white">excalidraw/excalidraw:latest</span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr] gap-2">
                    <span className="text-gray-400">Internal Port:</span>
                    <span className="font-mono text-white">80</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3 text-[#6965DB]">
                <Globe size={20} className="h-5 w-5" />
                <h3 className="text-lg font-medium text-white">4. Domain & SSL</h3>
              </div>
              <p className="text-gray-300 ml-2">
                In the Dokploy service settings, navigate to the "Domains" tab.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-gray-300 ml-2">
                <li>Add your domain (e.g., <code className="text-sm bg-white/10 px-1 rounded">draw.yourcompany.com</code>).</li>
                <li>Select the port (80).</li>
                <li>Enable "Generate Certificate" (Let's Encrypt).</li>
                <li>Click "Save" and wait for the certificate to issue.</li>
              </ul>
            </section>

            <div className="bg-[#6965DB]/10 border border-[#6965DB]/20 p-4 rounded-lg text-sm text-[#A5A2E8]">
              <strong>Note:</strong> This setup provides a stateless instance. For collaboration features (Excalidraw+), you would need to deploy the `excalidraw-room` backend service, which requires Redis and more complex networking.
            </div>

          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
