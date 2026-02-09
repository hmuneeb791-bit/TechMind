"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole, User } from "@/types";
import { usersApi } from "@/lib/api/users.api";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckSquare, Calendar as CalendarIcon, Loader2, Save, UserCheck, UserX } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AttendancePage() {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [attendance, setAttendance] = useState<Record<number, boolean>>({});

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const users = await usersApi.getAll();
            const studentUsers = users.filter(u => u.role === UserRole.STUDENT);
            setStudents(studentUsers);

            // Initialize all as present for now
            const initial: Record<number, boolean> = {};
            studentUsers.forEach(s => initial[s.id] = true);
            setAttendance(initial);
        } catch (error) {
            console.error("Failed to fetch students:", error);
        } finally {
            setLoading(false);
        }
    };

    const toggleAttendance = (id: number) => {
        setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const handleSave = async () => {
        setSaving(true);
        // In a real app: await attendanceApi.save({ date: new Date(), records: attendance })
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSaving(false);
        alert("Attendance records saved successfully!");
    };

    const presentCount = Object.values(attendance).filter(Boolean).length;

    return (
        <ProtectedRoute requiredRole={[UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="space-y-6 max-w-4xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold flex items-center gap-2">
                                <CheckSquare className="h-8 w-8 text-primary" />
                                Attendance Marking
                            </h1>
                            <p className="text-muted-foreground">Record daily attendance for students in your active modules.</p>
                        </div>

                        <div className="flex items-center gap-3 bg-muted/50 p-2 rounded-lg border">
                            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-semibold">{formatDate(new Date().toISOString())}</span>
                        </div>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-green-100 text-green-600">
                                        <UserCheck className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Present</p>
                                        <p className="text-2xl font-bold">{presentCount}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-red-100 text-red-600">
                                        <UserX className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Absent</p>
                                        <p className="text-2xl font-bold">{students.length - presentCount}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-full bg-primary/10 text-primary">
                                        <CheckSquare className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Students</p>
                                        <p className="text-2xl font-bold">{students.length}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Attendance Sheet</CardTitle>
                                <CardDescription>Select students who are present for today's session</CardDescription>
                            </div>
                            <Button onClick={() => {
                                const updated = { ...attendance };
                                students.forEach(s => updated[s.id] = true);
                                setAttendance(updated);
                            }} variant="ghost" size="sm">
                                Mark All Present
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {loading ? (
                                <div className="flex flex-col items-center justify-center py-10">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12"></TableHead>
                                            <TableHead>Student Name</TableHead>
                                            <TableHead>Email Address</TableHead>
                                            <TableHead className="text-center">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {students.map((student) => (
                                            <TableRow key={student.id} className="cursor-pointer" onClick={() => toggleAttendance(student.id)}>
                                                <TableCell onClick={(e) => e.stopPropagation()}>
                                                    <Checkbox
                                                        checked={attendance[student.id]}
                                                        onCheckedChange={() => toggleAttendance(student.id)}
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium">{student.username}</TableCell>
                                                <TableCell className="text-muted-foreground">{student.email}</TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant={attendance[student.id] ? "success" : "destructive"}>
                                                        {attendance[student.id] ? "PRESENT" : "ABSENT"}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex justify-end">
                        <Button size="lg" onClick={handleSave} disabled={saving || loading}>
                            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            Finalize and Save Attendance
                        </Button>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
