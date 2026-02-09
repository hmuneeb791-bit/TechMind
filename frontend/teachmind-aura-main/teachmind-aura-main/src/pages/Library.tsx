import { motion } from "framer-motion";
import { MultimodalLibrary } from "@/components/dashboard/MultimodalLibrary";
import { BookOpen } from "lucide-react";

const Library = () => {
    return (
        <div className="p-6 lg:p-8 space-y-8 max-w-6xl">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-9 h-9 rounded-lg gradient-lavender flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Multimodal Library</h1>
                        <p className="text-muted-foreground text-sm">Access and manage your learning resources</p>
                    </div>
                </div>
            </motion.div>

            {/* Library Content */}
            <div className="grid grid-cols-1 gap-6">
                <MultimodalLibrary />
            </div>
        </div>
    );
};

export default Library;
