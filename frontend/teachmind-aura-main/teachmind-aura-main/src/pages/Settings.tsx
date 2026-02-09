import { motion } from "framer-motion";
import { Settings as SettingsIcon, User, Bell, Lock, Palette } from "lucide-react";

export default function Settings() {
    const sections = [
        { title: "Profile", icon: User, description: "Manage your account details and preferences" },
        { title: "Notifications", icon: Bell, description: "Configure how you want to be notified" },
        { title: "Security", icon: Lock, description: "Update your password and security settings" },
        { title: "Appearance", icon: Palette, description: "Customize the look and feel of TeachMind" },
    ];

    return (
        <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-9 h-9 rounded-lg gradient-lavender flex items-center justify-center">
                        <SettingsIcon className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                        <p className="text-muted-foreground text-sm">Manage your account and app preferences</p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sections.map((section, i) => (
                    <motion.div
                        key={section.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-card rounded-xl p-6 border border-border/50 soft-shadow hover:soft-shadow-md transition-all cursor-pointer group"
                    >
                        <div className="flex items-start gap-4">
                            <div className="p-2.5 rounded-lg bg-muted group-hover:bg-lavender-light group-hover:text-lavender transition-colors">
                                <section.icon className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm mb-1">{section.title}</h3>
                                <p className="text-xs text-muted-foreground">{section.description}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
