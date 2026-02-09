import { motion } from "framer-motion";
import { LearningPath } from "@/components/dashboard/LearningPath";
import { WeakAreaHeatmap } from "@/components/dashboard/WeakAreaHeatmap";
import { MultimodalLibrary } from "@/components/dashboard/MultimodalLibrary";
import { StatsOverview } from "@/components/dashboard/StatsOverview";

import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const { user } = useAuth();
  const displayName = user?.username || "Alex";

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-6xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold tracking-tight">
          Good morning, <span className="text-gradient-lavender">{displayName}</span> 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Here's your learning progress for this week.
        </p>
      </motion.div>

      {/* Stats */}
      <StatsOverview />

      {/* Learning Path */}
      <LearningPath />

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WeakAreaHeatmap />
        <MultimodalLibrary />
      </div>
    </div>
  );
};

export default Index;
