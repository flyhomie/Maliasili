import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, MapPin, Camera, Compass, Bot, ChevronUp, ChevronDown, 
  Plus, X, Compass as CompassIcon, Flame, Navigation, GripHorizontal, Move
} from 'lucide-react';

interface DiscoverPinWidgetProps {
  onOpenAddLocation: () => void;
  onOpenDiscovery: () => void;
  onOpenMap: () => void;
  onOpenAi: () => void;
  activeTab: string;
}

export const DiscoverPinWidget: React.FC<DiscoverPinWidgetProps> = ({
  onOpenAddLocation,
  onOpenDiscovery,
  onOpenMap,
  onOpenAi,
  activeTab,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  
  // Draggable position state
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{ mouseX: number; mouseY: number; initialX: number; initialY: number } | null>(null);
  const widgetRef = useRef<HTMLDivElement>(null);

  // Initialize position to bottom right default if null
  useEffect(() => {
    if (pos === null && typeof window !== 'undefined') {
      const defaultX = Math.max(16, window.innerWidth - 340);
      const defaultY = Math.max(16, window.innerHeight - 200);
      setPos({ x: defaultX, y: defaultY });
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only allow dragging via drag header or grip
    e.stopPropagation();
    setIsDragging(true);
    const initialX = pos ? pos.x : Math.max(16, window.innerWidth - 340);
    const initialY = pos ? pos.y : Math.max(16, window.innerHeight - 200);

    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX,
      initialY,
    };
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    const touch = e.touches[0];
    const initialX = pos ? pos.x : Math.max(16, window.innerWidth - 340);
    const initialY = pos ? pos.y : Math.max(16, window.innerHeight - 200);

    dragStartRef.current = {
      mouseX: touch.clientX,
      mouseY: touch.clientY,
      initialX,
      initialY,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.mouseX;
      const dy = e.clientY - dragStartRef.current.mouseY;

      const newX = Math.min(Math.max(12, dragStartRef.current.initialX + dx), window.innerWidth - 280);
      const newY = Math.min(Math.max(12, dragStartRef.current.initialY + dy), window.innerHeight - 80);

      setPos({ x: newX, y: newY });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || !dragStartRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartRef.current.mouseX;
      const dy = touch.clientY - dragStartRef.current.mouseY;

      const newX = Math.min(Math.max(12, dragStartRef.current.initialX + dx), window.innerWidth - 280);
      const newY = Math.min(Math.max(12, dragStartRef.current.initialY + dy), window.innerHeight - 80);

      setPos({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragStartRef.current = null;
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  const stylePosition = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, right: 'auto', bottom: 'auto' }
    : { right: '16px', bottom: '20px' };

  return (
    <div
      ref={widgetRef}
      style={stylePosition}
      className={`fixed z-[999] flex flex-col items-end pointer-events-auto font-sans select-none transition-shadow ${
        isDragging ? 'opacity-90 scale-[1.02] cursor-grabbing' : ''
      }`}
    >
      {/* Expanded Movable Quick Actions Dock */}
      {isExpanded && (
        <div className="bg-slate-950/95 border border-amber-500/50 backdrop-blur-2xl p-2.5 rounded-2xl shadow-2xl shadow-amber-500/20 flex flex-col gap-2 max-w-xs sm:max-w-none transition-all">
          
          {/* Draggable Header Grip */}
          <div 
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between border-b border-slate-800/80 bg-slate-900/60 rounded-xl cursor-grab active:cursor-grabbing hover:bg-slate-800/80 transition-colors"
            title="Click and drag to move widget anywhere on screen"
          >
            <span className="flex items-center gap-1.5">
              <GripHorizontal className="w-4 h-4 text-amber-400 shrink-0" />
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Safari Field Dock</span>
            </span>

            <div className="flex items-center gap-1">
              <span className="text-[9px] text-slate-400 font-normal hidden sm:inline">Movable</span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(false);
                }}
                className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-slate-700/50"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            
            {/* Discover Gems Button */}
            <button
              onClick={onOpenDiscovery}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 border ${
                activeTab === 'discovery'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 border-emerald-300 shadow-emerald-500/20'
                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
              }`}
            >
              <Camera className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-left">
                <div className="leading-none text-xs font-black">Discover Gems</div>
                <div className="text-[9px] opacity-80 font-normal">Photo AI Analysis</div>
              </div>
            </button>

            {/* Pin GPS Spot Button */}
            <button
              onClick={onOpenAddLocation}
              className="px-3.5 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 border border-amber-300 shadow-lg shadow-amber-500/20 transition-all cursor-pointer active:scale-95"
            >
              <MapPin className="w-4 h-4 text-slate-950 shrink-0" />
              <div className="text-left">
                <div className="leading-none text-xs font-black">Pin GPS Spot</div>
                <div className="text-[9px] opacity-80 font-normal">Add Mine / Deposit</div>
              </div>
            </button>

          </div>

          {/* Secondary Shortcuts */}
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800/80">
            <button
              onClick={onOpenMap}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                activeTab === 'map'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <CompassIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Safari Map</span>
            </button>

            <button
              onClick={onOpenAi}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
                activeTab === 'ai'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              <span>AI Advisor</span>
            </button>
          </div>

        </div>
      )}

      {/* Main Collapsed Trigger Button with Drag Handle */}
      {!isExpanded && (
        <div className="flex items-center gap-1">
          <div
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
            className="p-3 bg-slate-900 border border-amber-500/40 rounded-full text-amber-400 cursor-grab active:cursor-grabbing hover:bg-slate-800 transition-all shadow-xl"
            title="Drag widget position"
          >
            <Move className="w-4 h-4" />
          </div>

          <button
            onClick={() => setIsExpanded(true)}
            className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black px-4 py-3 rounded-full shadow-2xl shadow-amber-500/40 border border-amber-300 flex items-center gap-2 transition-all active:scale-95 cursor-pointer ring-4 ring-amber-500/20 group"
          >
            <Sparkles className="w-4 h-4 text-slate-950 group-hover:rotate-12 transition-transform" />
            <span className="text-xs tracking-wider uppercase font-black">Discover & Pin</span>
            <ChevronUp className="w-4 h-4 text-slate-950" />
          </button>
        </div>
      )}

    </div>
  );
};
