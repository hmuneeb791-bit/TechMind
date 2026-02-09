"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";
import {
    LayoutDashboard,
    BookOpen,
    Users,
    FileText,
    MessageSquare,
    BarChart3,
    Settings,
    GraduationCap,
    Upload,
    CheckSquare,
    UserCheck,
    Library,
    TrendingUp,
    Activity,
    Brain,
    BrainCircuit,
} from "lucide-react";

interface NavItem {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    roles: UserRole[];
}

const navItems: NavItem[] = [
    // Admin
    {
        title: "Admin Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        roles: [UserRole.ADMIN],
    },
    {
        title: "User Approvals",
        href: "/admin/approvals",
        icon: UserCheck,
        roles: [UserRole.ADMIN],
    },
    {
        title: "System Monitoring",
        href: "/admin/monitoring",
        icon: Activity,
        roles: [UserRole.ADMIN],
    },
    {
        title: "User Management",
        href: "/admin/users",
        icon: Users,
        roles: [UserRole.ADMIN],
    },

    // Teacher
    {
        title: "Teacher Dashboard",
        href: "/teacher",
        icon: LayoutDashboard,
        roles: [UserRole.TEACHER],
    },
    {
        title: "Course Management",
        href: "/teacher/courses",
        icon: BookOpen,
        roles: [UserRole.TEACHER],
    },
    {
        title: "Student Tracking",
        href: "/teacher/students",
        icon: TrendingUp,
        roles: [UserRole.TEACHER],
    },
    {
        title: "Upload Content",
        href: "/teacher/upload",
        icon: Upload,
        roles: [UserRole.TEACHER],
    },
    {
        title: "Assessments",
        href: "/teacher/quizzes",
        icon: BrainCircuit,
        roles: [UserRole.TEACHER],
    },
    {
        title: "Attendance",
        href: "/teacher/attendance",
        icon: CheckSquare,
        roles: [UserRole.TEACHER],
    },

    // Student
    {
        title: "My Dashboard",
        href: "/student",
        icon: LayoutDashboard,
        roles: [UserRole.STUDENT],
    },
    {
        title: "Courses",
        href: "/student/courses",
        icon: BookOpen,
        roles: [UserRole.STUDENT],
    },
    {
        title: "Quizzes",
        href: "/student/quizzes",
        icon: Brain,
        roles: [UserRole.STUDENT],
    },
    {
        title: "Learning Path",
        href: "/student/learning-path",
        icon: GraduationCap,
        roles: [UserRole.STUDENT],
    },
    {
        title: "Library",
        href: "/student/library",
        icon: Library,
        roles: [UserRole.STUDENT],
    },
    {
        title: "My Progress",
        href: "/student/progress",
        icon: BarChart3,
        roles: [UserRole.STUDENT],
    },
    {
        title: "AI Assistant",
        href: "/student/ai-assistant",
        icon: MessageSquare,
        roles: [UserRole.STUDENT],
    },

    // Shared
    {
        title: "Messages",
        href: "/messages",
        icon: MessageSquare,
        roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT],
    },
    {
        title: "Analytics",
        href: "/analytics",
        icon: BarChart3,
        roles: [UserRole.ADMIN, UserRole.TEACHER],
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user } = useAuth();

    const filteredNavItems = navItems.filter((item) =>
        user?.role ? item.roles.includes(user.role) : false
    );

    return (
        <aside className="hidden md:flex w-64 flex-col border-r bg-card">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    TeachMind
                </h1>
                <p className="text-xs text-muted-foreground mt-1">Learning Management System</p>
            </div>

            <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
                {filteredNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            {item.title}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t">
                <div className="flex items-center gap-3 px-3 py-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                        {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user?.username}</p>
                        <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
