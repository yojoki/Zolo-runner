import { useState, useEffect } from "react";
import { Play, Square, Pause } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatTime } from "@/lib/utils";
import { useCreateRun, getGetRunsQueryKey, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type RunState = "idle" | "running" | "paused";

export default function Home() {
  const [runState, setRunState] = useState<RunState>("idle");
  const [seconds, setSeconds] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { mutate: saveRun, isPending: isSaving } = useCreateRun({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetRunsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        toast({
          title: "Run Completed! 🏆",
          description: "Your stats have been saved.",
          className: "bg-primary text-primary-foreground border-none",
        });
        setRunState("idle");
        setSeconds(0);
      },
      onError: () => {
        toast({
          title: "Error saving run",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        });
        // Reset anyway for demo purposes if backend fails
        setRunState("idle");
        setSeconds(0);
      }
    }
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (runState === "running") {
      interval = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [runState]);

  // Simulated metrics
  const distanceKm = (seconds * 0.0028).toFixed(2);
  const calories = Math.floor(seconds * 0.18);
  const pace = seconds > 0 ? (seconds / 60) / parseFloat(distanceKm) : 0;
  
  // Format pace as MM:SS
  const formatPace = (paceVal: number) => {
    if (!isFinite(paceVal) || paceVal === 0) return "0:00";
    const m = Math.floor(paceVal);
    const s = Math.floor((paceVal - m) * 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleFinish = () => {
    saveRun({
      data: {
        distanceKm: parseFloat(distanceKm),
        durationSeconds: seconds,
        caloriesBurned: calories,
        avgPaceMinPerKm: pace,
        startedAt: new Date(Date.now() - seconds * 1000).toISOString(),
        notes: "Freestyle Run",
        routePoints: []
      }
    });
  };

  return (
    <div className="relative min-h-screen w-full bg-black overflow-hidden flex flex-col justify-between pb-28">
      {/* Map Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/map-dark.png`}
          alt="Map background"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
      </div>

      {/* Live Tracking Indicator */}
      <div className="relative z-10 pt-16 px-6 flex justify-between items-center">
        <div>
          <h2 className="text-primary font-display text-2xl">FREESTYLE RUN</h2>
          <p className="text-muted-foreground text-sm font-medium">GPS Signal Strong</p>
        </div>
        {runState === "running" && (
          <div className="w-4 h-4 bg-primary rounded-full animate-pulse-ring" />
        )}
      </div>

      {/* Main Stats Area */}
      <div className="relative z-10 flex flex-col items-center px-6 mt-auto mb-10">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="font-display text-8xl md:text-9xl leading-none text-white tracking-tighter drop-shadow-lg tabular-nums">
            {formatTime(seconds)}
          </div>
          <p className="text-white/60 font-bold tracking-widest text-sm mt-2">TOTAL TIME</p>
        </motion.div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md glass-panel rounded-3xl p-5 mb-8">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-display text-white tabular-nums">{distanceKm}</span>
            <span className="text-[10px] text-muted-foreground font-bold tracking-wider">KILOMETERS</span>
          </div>
          <div className="flex flex-col items-center border-x border-white/10">
            <span className="text-3xl font-display text-white tabular-nums">{formatPace(pace)}</span>
            <span className="text-[10px] text-muted-foreground font-bold tracking-wider">PACE /KM</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-display text-primary tabular-nums">{calories}</span>
            <span className="text-[10px] text-primary/70 font-bold tracking-wider">CALORIES</span>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full max-w-md flex justify-center items-center h-24">
          <AnimatePresence mode="wait">
            {runState === "idle" && (
              <motion.button
                key="start"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={() => setRunState("running")}
                className="w-full py-5 rounded-2xl bg-primary text-black font-display text-3xl tracking-wide uppercase hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(237,231,52,0.3)]"
              >
                START LIVE RUN
              </motion.button>
            )}

            {runState === "running" && (
              <motion.button
                key="pause"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={() => setRunState("paused")}
                className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
              >
                <Pause className="w-8 h-8 fill-black" />
              </motion.button>
            )}

            {runState === "paused" && (
              <motion.div 
                key="paused-controls"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex items-center gap-6"
              >
                <button
                  onClick={() => setRunState("running")}
                  className="w-20 h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  <Play className="w-8 h-8 fill-black translate-x-0.5" />
                </button>
                <button
                  onClick={handleFinish}
                  disabled={isSaving}
                  className="w-20 h-20 rounded-full bg-primary text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(237,231,52,0.4)] disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Square className="w-7 h-7 fill-black" />
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
