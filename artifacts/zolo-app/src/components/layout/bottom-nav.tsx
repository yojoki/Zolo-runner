import { Link, useRoute } from "wouter";
import { Activity, Target, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function BottomNav() {
  const [isHome] = useRoute("/");
  const [isGoals] = useRoute("/goals");
  const [isStats] = useRoute("/stats");

  const navItems = [
    { name: "RUN", path: "/", icon: Activity, isActive: isHome },
    { name: "PLANS", path: "/goals", icon: Target, isActive: isGoals },
    { name: "STATS", path: "/stats", icon: User, isActive: isStats },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2">
      <div className="mx-auto max-w-md bg-card/90 backdrop-blur-lg border border-white/10 rounded-3xl p-2 flex justify-between items-center shadow-2xl">
        {navItems.map((item) => (
          <Link 
            key={item.path} 
            href={item.path}
            className="relative flex flex-col items-center justify-center w-20 h-14 rounded-2xl group transition-colors"
          >
            {item.isActive && (
              <motion.div
                layoutId="active-nav"
                className="absolute inset-0 bg-white/5 rounded-2xl"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <item.icon 
              className={cn(
                "w-6 h-6 mb-1 transition-colors duration-200 z-10",
                item.isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
              )} 
            />
            <span className={cn(
              "text-[10px] font-bold tracking-wider z-10",
              item.isActive ? "text-primary" : "text-muted-foreground group-hover:text-white"
            )}>
              {item.name}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
