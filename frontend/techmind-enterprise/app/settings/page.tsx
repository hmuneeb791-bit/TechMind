"use client";

import ProtectedRoute from "@/components/auth/ProtectedRoute";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { UserRole } from "@/types";
import { Settings, User, Bell, Shield, Palette, Globe, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
    return (
        <ProtectedRoute requiredRole={[UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN]}>
            <DashboardLayout>
                <div className="max-w-4xl mx-auto space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-2">
                            <Settings className="h-8 w-8 text-primary" />
                            Account Settings
                        </h1>
                        <p className="text-muted-foreground">Manage your personal information, security, and preferences.</p>
                    </div>

                    <Tabs defaultValue="profile">
                        <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
                            <TabsTrigger value="profile">Profile</TabsTrigger>
                            <TabsTrigger value="security">Security</TabsTrigger>
                            <TabsTrigger value="notifications">Alerts</TabsTrigger>
                            <TabsTrigger value="appearance">Theme</TabsTrigger>
                        </TabsList>

                        <TabsContent value="profile" className="mt-6 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Personal Information</CardTitle>
                                    <CardDescription>Update your public profile details.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center gap-6 pb-6 border-b">
                                        <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-black">
                                            JD
                                        </div>
                                        <Button variant="outline">Change Avatar</Button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Full Name</Label>
                                            <Input defaultValue="John Doe" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Email</Label>
                                            <Input defaultValue="john@techmind.edu" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Bio</Label>
                                        <Input defaultValue="Senior Educator at TechMind Enterprise." />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="security" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Account Security</CardTitle>
                                    <CardDescription>Change your password or enable 2FA.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Current Password</Label>
                                        <Input type="password" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>New Password</Label>
                                        <Input type="password" />
                                    </div>
                                    <Button>Update Password</Button>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="notifications" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Email Notifications</CardTitle>
                                    <CardDescription>Choose what you want to be notified about.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Course Enrollment</Label>
                                            <p className="text-xs text-muted-foreground">Notify me when I'm enrolled in a new course.</p>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Quiz Results</Label>
                                            <p className="text-xs text-muted-foreground">Get an email when a quiz is graded.</p>
                                        </div>
                                        <Switch defaultChecked />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="appearance" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Display Settings</CardTitle>
                                    <CardDescription>Customize how TechMind looks to you.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-center justify-between text-sm">
                                        <span>Compact Mode</span>
                                        <Switch />
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span>Show Performance Metrics</span>
                                        <Switch defaultChecked />
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <div className="flex justify-end">
                        <Button size="lg">
                            <Save className="mr-2 h-4 w-4" />
                            Save All Changes
                        </Button>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
