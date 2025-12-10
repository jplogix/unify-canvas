import { Button } from "@/components/ui/button";
import { MARKETPLACE_ASSETS } from "@/lib/assets";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ShoppingCart, FileSpreadsheet } from "lucide-react";

interface EcommerceToolbarProps {
  onInsertImage: (src: string) => void;
}

export function EcommerceToolbar({ onInsertImage }: EcommerceToolbarProps) {
  return (
    <div className="absolute top-1/2 -translate-y-1/2 left-4 z-10 flex flex-col gap-2 bg-[#2D2D2D] p-2 rounded-xl border border-white/10 shadow-2xl animate-in slide-in-from-left-4 fade-in duration-500">
      <div className="text-[10px] uppercase tracking-wider text-gray-500 font-bold text-center mb-1">
        Assets
      </div>
      
      <TooltipProvider>
        {MARKETPLACE_ASSETS.map((asset) => (
          <Tooltip key={asset.name}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 hover:bg-[#3D3D3D] rounded-lg transition-colors p-1"
                onClick={() => onInsertImage(asset.src)}
              >
                <img 
                  src={asset.src} 
                  alt={asset.name} 
                  className="w-full h-full object-contain filter invert opacity-80 hover:opacity-100 transition-opacity" 
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#1E1E1E] text-white border-white/10">
              <p>Insert {asset.name}</p>
            </TooltipContent>
          </Tooltip>
        ))}
        
        <div className="h-px bg-white/10 my-1" />
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 hover:text-white hover:bg-[#3D3D3D]">
              <ShoppingCart size={20} className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-[#1E1E1E] text-white border-white/10">
            <p>E-Com Shapes</p>
          </TooltipContent>
        </Tooltip>
        
         <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 hover:text-white hover:bg-[#3D3D3D]">
              <FileSpreadsheet size={20} className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-[#1E1E1E] text-white border-white/10">
            <p>Business Tools</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
