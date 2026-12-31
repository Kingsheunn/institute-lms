"use client";

import { Button } from "@/components/ui/button";
import { Play, Pause, Volume2, Maximize, Settings, SkipForward, SkipBack } from "lucide-react";
import { useState } from "react";

export function VideoPlayer({ title, videoUrl }: { title: string; videoUrl?: string | null }) {
  const [isPlaying, setIsPlaying] = useState(false);

  if (videoUrl) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-xl bg-black shadow-2xl">
        <video className="h-full w-full" controls src={videoUrl}>
          <track kind="captions" />
        </video>
      </div>
    );
  }

  return (
    <div className="relative aspect-video bg-black rounded-xl overflow-hidden group shadow-2xl">
      {/* Mock Video Content */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
        <div className="text-white/50 text-4xl font-bold tracking-widest opacity-20 select-none">
          INSTITUTE PLAYER
        </div>
      </div>

      {/* Play/Pause Overlay */}
      <div 
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
        onClick={() => setIsPlaying(!isPlaying)}
      >
        {!isPlaying && (
          <div className="h-20 w-20 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center transition-transform hover:scale-110">
            <Play className="h-10 w-10 text-white fill-current ml-1" />
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        {/* Progress Bar */}
        <div className="w-full h-1 bg-white/20 rounded-full mb-4 cursor-pointer hover:h-2 transition-all">
          <div className="h-full w-1/3 bg-primary rounded-full relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-3 w-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <SkipBack className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <SkipForward className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2 group/vol">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Volume2 className="h-5 w-5" />
              </Button>
              <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-300">
                <div className="h-1 bg-white/30 rounded-full w-16 ml-2">
                  <div className="h-full w-2/3 bg-white rounded-full" />
                </div>
              </div>
            </div>
            <span className="text-sm font-medium">04:20 / 12:45</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium mr-2">{title}</span>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Settings className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Maximize className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
