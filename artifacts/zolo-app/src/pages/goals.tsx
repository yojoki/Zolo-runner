import { useGetGoals } from "@workspace/api-client-react";
import { Target, ChevronRight, Flame, Trophy, Route } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Goals() {
  const { data: plans, isLoading, error } = useGetGoals();

  // Fallback data if API is empty/missing
  const displayPlans = plans?.length ? plans : [
    { id: 1, name: "5K Beginner", description: "From couch to your first 5K", targetDistanceKm: 5, durationWeeks: 8, difficulty: "beginner", weeklyRunsCount: 3 },
    { id: 2, name: "10K Intermediate", description: "Build endurance and speed", targetDistanceKm: 10, durationWeeks: 10, difficulty: "intermediate", weeklyRunsCount: 4 },
    { id: 3, name: "Half Marathon", description: "The ultimate endurance test", targetDistanceKm: 21.1, durationWeeks: 12, difficulty: "advanced", weeklyRunsCount: 5 },
  ];

  return (
    <div className="min-h-screen w-full bg-background pt-16 pb-32 px-6">
      <header className="mb-8">
        <h1 className="text-4xl md:text-5xl font-display text-white tracking-tight">TRAINING PLANS</h1>
        <p className="text-muted-foreground mt-2">Select a goal and start pushing your limits.</p>
      </header>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl bg-card" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {displayPlans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group relative bg-card border border-border rounded-3xl overflow-hidden hover:border-primary/50 transition-colors cursor-pointer"
            >
              {/* Gold Accent Bar */}
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-l-3xl transform origin-left group-hover:scale-x-200 transition-transform" />
              
              <div className="p-6 pl-8 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {plan.difficulty === 'beginner' && <Route className="w-4 h-4 text-green-400" />}
                      {plan.difficulty === 'intermediate' && <Flame className="w-4 h-4 text-orange-400" />}
                      {plan.difficulty === 'advanced' && <Trophy className="w-4 h-4 text-primary" />}
                      <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                        {plan.difficulty}
                      </span>
                    </div>
                    <h3 className="text-2xl font-display text-white">{plan.name}</h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-black transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-6 line-clamp-2">
                  {plan.description}
                </p>
                
                <div className="mt-auto flex items-center gap-6 pt-4 border-t border-border">
                  <div className="flex flex-col">
                    <span className="text-lg font-display text-white">{plan.durationWeeks} WKS</span>
                    <span className="text-[10px] font-bold tracking-wider text-muted-foreground">DURATION</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-display text-white">{plan.weeklyRunsCount}</span>
                    <span className="text-[10px] font-bold tracking-wider text-muted-foreground">RUNS/WEEK</span>
                  </div>
                  <div className="flex flex-col ml-auto text-right">
                    <span className="text-lg font-display text-primary">{plan.targetDistanceKm} KM</span>
                    <span className="text-[10px] font-bold tracking-wider text-primary/70">TARGET</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
