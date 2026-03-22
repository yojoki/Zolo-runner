import { useState } from "react";
import { 
  useGetProfile, 
  useGetWeeklyStats, 
  useGetRuns,
  useUpdateProfile,
  getGetProfileQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Activity, Flame, MapPin, Medal, Edit3 } from "lucide-react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { formatPace, formatTime } from "@/lib/utils";

export default function Stats() {
  const { data: profile, isLoading: profileLoading } = useGetProfile();
  const { data: weeklyStats, isLoading: statsLoading } = useGetWeeklyStats();
  const { data: runs, isLoading: runsLoading } = useGetRuns();
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editGoal, setEditGoal] = useState("");

  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
        toast({ title: "Profile updated successfully", className: "bg-primary text-black border-none" });
        setIsEditOpen(false);
      }
    }
  });

  const handleEditOpen = () => {
    if (profile) {
      setEditName(profile.name || "Runner");
      setEditGoal(profile.weeklyGoalKm?.toString() || "20");
    }
    setIsEditOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      data: {
        name: editName,
        weeklyGoalKm: parseFloat(editGoal) || 20
      }
    });
  };

  // Fallbacks if backend is missing
  const displayProfile = profile || {
    name: "Alex Runner",
    totalRuns: 42,
    totalDistanceKm: 215.5,
    totalCalories: 14500,
    personalBestKm: 15.2,
    weeklyGoalKm: 30,
    currentWeekKm: 12.5,
  };

  const displayStats = weeklyStats?.length ? weeklyStats : [
    { day: "Mon", distanceKm: 5.2, durationSeconds: 1500 },
    { day: "Tue", distanceKm: 0, durationSeconds: 0 },
    { day: "Wed", distanceKm: 7.1, durationSeconds: 2100 },
    { day: "Thu", distanceKm: 0, durationSeconds: 0 },
    { day: "Fri", distanceKm: 4.5, durationSeconds: 1300 },
    { day: "Sat", distanceKm: 12.0, durationSeconds: 3600 },
    { day: "Sun", distanceKm: 0, durationSeconds: 0 },
  ];

  const recentRuns = runs?.length ? runs.slice(0, 5) : [
    { id: 1, startedAt: new Date().toISOString(), distanceKm: 5.2, durationSeconds: 1500, caloriesBurned: 350, avgPaceMinPerKm: 4.8 },
    { id: 2, startedAt: new Date(Date.now() - 86400000 * 2).toISOString(), distanceKm: 7.1, durationSeconds: 2100, caloriesBurned: 480, avgPaceMinPerKm: 4.9 },
  ];

  const progressPercentage = Math.min(100, ((displayProfile.currentWeekKm || 0) / (displayProfile.weeklyGoalKm || 1)) * 100);

  if (profileLoading) return <div className="p-6 pt-16 space-y-6"><Skeleton className="h-32 w-full bg-card" /><Skeleton className="h-64 w-full bg-card" /></div>;

  return (
    <div className="min-h-screen w-full bg-background pb-32">
      {/* Header Profile Section */}
      <div className="bg-card px-6 pt-16 pb-8 rounded-b-[2rem] border-b border-border shadow-xl">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-black font-display text-3xl">
              {displayProfile.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-display text-white">{displayProfile.name}</h1>
              <p className="text-sm text-primary font-medium">Pro Member</p>
            </div>
          </div>
          
          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogTrigger asChild>
              <button onClick={handleEditOpen} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
                <Edit3 className="w-5 h-5 text-white" />
              </button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-white">Edit Profile</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-4 pt-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">Name</label>
                  <input 
                    type="text" 
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase mb-1 block">Weekly Goal (KM)</label>
                  <input 
                    type="number" 
                    value={editGoal}
                    onChange={e => setEditGoal(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isUpdating}
                  className="w-full bg-primary text-black font-display text-xl py-3 rounded-xl hover:bg-primary/90 mt-4"
                >
                  {isUpdating ? "SAVING..." : "SAVE CHANGES"}
                </button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Weekly Progress */}
        <div className="mb-2">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white font-medium">Weekly Goal</span>
            <span className="text-muted-foreground">
              <strong className="text-white">{displayProfile.currentWeekKm}</strong> / {displayProfile.weeklyGoalKm} km
            </span>
          </div>
          <div className="h-3 w-full bg-background rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-1000 ease-out rounded-full"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="px-6 mt-8 space-y-8">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card border border-border p-4 rounded-2xl">
            <MapPin className="w-5 h-5 text-primary mb-2" />
            <div className="text-3xl font-display text-white">{displayProfile.totalDistanceKm}</div>
            <div className="text-[10px] text-muted-foreground font-bold tracking-wider">TOTAL KM</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-2xl">
            <Flame className="w-5 h-5 text-orange-500 mb-2" />
            <div className="text-3xl font-display text-white">{(displayProfile.totalCalories / 1000).toFixed(1)}k</div>
            <div className="text-[10px] text-muted-foreground font-bold tracking-wider">CALORIES</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-2xl">
            <Activity className="w-5 h-5 text-blue-400 mb-2" />
            <div className="text-3xl font-display text-white">{displayProfile.totalRuns}</div>
            <div className="text-[10px] text-muted-foreground font-bold tracking-wider">TOTAL RUNS</div>
          </div>
          <div className="bg-card border border-border p-4 rounded-2xl">
            <Medal className="w-5 h-5 text-primary mb-2" />
            <div className="text-3xl font-display text-white">{displayProfile.personalBestKm}</div>
            <div className="text-[10px] text-muted-foreground font-bold tracking-wider">LONGEST RUN (KM)</div>
          </div>
        </div>

        {/* Chart */}
        <div>
          <h3 className="text-xl font-display text-white mb-4">THIS WEEK</h3>
          <div className="h-48 w-full bg-card border border-border rounded-2xl p-4 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayStats}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                  dy={10}
                />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--primary))' }}
                />
                <Bar 
                  dataKey="distanceKm" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Runs */}
        <div>
          <h3 className="text-xl font-display text-white mb-4">RECENT RUNS</h3>
          <div className="space-y-3">
            {recentRuns.map((run: any) => (
              <div key={run.id} className="bg-card border border-border p-4 rounded-2xl flex items-center justify-between hover:border-white/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center border border-white/5">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{format(new Date(run.startedAt), "MMM d, yyyy")}</h4>
                    <p className="text-sm text-muted-foreground">
                      {formatTime(run.durationSeconds)} • {formatPace(run.avgPaceMinPerKm)} /km
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-display text-primary">{run.distanceKm}</div>
                  <div className="text-[10px] text-muted-foreground font-bold tracking-wider">KM</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
