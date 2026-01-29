"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Navbar } from "@/components/navbar";
import { DeviceCard } from "@/components/device-card";
import { AddDeviceDialog } from "@/components/add-device-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
    IconPlus,
    IconSearch,
    IconNotification,
    IconActivity,
    IconGhost,
    IconBolt,
    IconTerminal2
} from "@tabler/icons-react";
import { Computer, getComputers } from "@/lib/actions/computer";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const { user, profile, loading } = useAuth();
    const router = useRouter();
    const [computers, setComputers] = useState<Computer[]>([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingDevice, setEditingDevice] = useState<Computer | null>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/");
        } else if (user && profile) {
            fetchComputers();
        }
    }, [user, profile, loading, router]);

    const fetchComputers = async () => {
        if (!profile) return;
        setIsRefreshing(true);
        const data = await getComputers(profile.role, profile.uid);
        setComputers(data);
        setIsRefreshing(false);
    };

    const filteredComputers = computers.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.macAddress.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading || !user || !profile) {
        return (
            <div className="min-h-screen bg-black flex flex-col">
                <div className="h-16 border-b border-white/5 bg-white/[0.02]" />
                <div className="flex-1 container mx-auto p-8 space-y-8">
                    <div className="h-12 w-64 bg-white/5 rounded-xl animate-pulse" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 bg-white/5 rounded-3xl animate-pulse" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const isAdmin = profile.role === "admin";

    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30">
            <Navbar />

            <main className="container mx-auto px-4 py-12 max-w-7xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold tracking-tight">Devices Dashboard</h1>
                        <p className="text-muted-foreground text-lg">
                            Monitor and wake up your remote machines across the network.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative group w-full md:w-64">
                            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                            <Input
                                placeholder="Search devices..."
                                className="pl-10 h-11 bg-white/[0.03] border-white/10 rounded-xl focus:ring-blue-500/20"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        {isAdmin && (
                            <Button
                                className="h-11 px-6 rounded-xl bg-white text-black hover:bg-white/90 font-bold gap-2 shadow-xl shadow-white/5"
                                onClick={() => {
                                    setEditingDevice(null);
                                    setIsDialogOpen(true);
                                }}
                            >
                                <IconPlus className="w-5 h-5 stroke-[3]" />
                                <span className="hidden sm:inline">Add Device</span>
                            </Button>
                        )}
                        <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl border-white/10 bg-white/[0.02] relative">
                            <IconNotification className="w-5 h-5" />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#050505]" />
                        </Button>
                    </div>
                </div>

                {/* Status Tabs */}
                <Tabs defaultValue="all" className="space-y-8">
                    <div className="flex items-center justify-between border-b border-white/[0.05] pb-1">
                        <TabsList className="bg-transparent h-auto p-0 gap-8 rounded-none">
                            <TabsTrigger value="all" className="bg-transparent px-0 pb-3 font-bold text-sm tracking-tight rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-white text-muted-foreground transition-all">
                                All Devices <span className="ml-2 text-[10px] bg-white text-black px-1.5 py-0.5 rounded-full">{computers.length}</span>
                            </TabsTrigger>
                            <TabsTrigger value="online" className="bg-transparent px-0 pb-3 font-bold text-sm tracking-tight rounded-none border-b-2 border-transparent data-[state=active]:border-green-500 data-[state=active]:text-white text-muted-foreground transition-all">
                                Online
                            </TabsTrigger>
                            <TabsTrigger value="offline" className="bg-transparent px-0 pb-3 font-bold text-sm tracking-tight rounded-none border-b-2 border-transparent data-[state=active]:border-red-500 data-[state=active]:text-white text-muted-foreground transition-all">
                                Offline
                            </TabsTrigger>
                        </TabsList>
                        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hidden sm:block">
                            Updated just now
                        </div>
                    </div>

                    <TabsContent value="all" className="m-0 focus-visible:outline-none">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredComputers.map((device) => (
                                <DeviceCard
                                    key={device.id}
                                    device={device}
                                    isAdmin={isAdmin}
                                    hasPermission={device.allowedUsers.includes(profile.uid)}
                                    onEdit={(dev) => {
                                        setEditingDevice(dev);
                                        setIsDialogOpen(true);
                                    }}
                                />
                            ))}

                            {isAdmin && (
                                <button
                                    className="group relative flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-white/10 bg-white/[0.01] hover:bg-white/[0.03] hover:border-blue-500/30 transition-all min-h-[220px]"
                                    onClick={() => {
                                        setEditingDevice(null);
                                        setIsDialogOpen(true);
                                    }}
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-white/[0.05] flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <IconPlus className="w-6 h-6 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold text-white">Add New Device</p>
                                        <p className="text-xs text-muted-foreground">Monitor a new machine</p>
                                    </div>
                                </button>
                            )}

                            {filteredComputers.length === 0 && !isAdmin && (
                                <div className="col-span-full py-24 flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                                    <IconGhost className="w-16 h-16 stroke-[1]" />
                                    <div className="space-y-1">
                                        <p className="font-bold text-xl">No devices found</p>
                                        <p className="text-muted-foreground">You haven&apos;t been granted access to any devices yet.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Recent Activity */}
                <section className="mt-20 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">Recent Activity</h2>
                    </div>

                    <div className="bg-card/30 border border-white/5 rounded-3xl divide-y divide-white/[0.05] overflow-hidden">
                        {[
                            { id: 1, type: 'WAKE', user: 'Admin', target: 'Home-Server', status: 'SUCCESS', time: 'Today at 10:45 AM' },
                            { id: 2, type: 'SSH', user: 'Admin', target: 'Dev-Linux-Box', status: 'ACTIVE', time: 'Today at 09:12 AM' },
                            { id: 3, type: 'EVENT', user: 'System', target: 'Studio-Mac', status: 'OFFLINE', time: 'Yesterday at 11:30 PM' },
                        ].map((activity) => (
                            <div key={activity.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center",
                                        activity.type === 'WAKE' ? "bg-blue-500/10 text-blue-500" :
                                            activity.type === 'SSH' ? "bg-green-500/10 text-green-500" : "bg-muted/50 text-muted-foreground"
                                    )}>
                                        {activity.type === 'WAKE' ? <IconBolt className="w-5 h-5" /> :
                                            activity.type === 'SSH' ? <IconTerminal2 className="w-5 h-5" /> : <IconActivity className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold">
                                            {activity.type === 'WAKE' ? "Magic packet sent to " :
                                                activity.type === 'SSH' ? "SSH connection established with " :
                                                    activity.target + " went "}
                                            <span className="text-white">{activity.target}</span>
                                        </p>
                                        <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mt-0.5">{activity.time}</p>
                                    </div>
                                </div>
                                <Badge variant="outline" className={cn(
                                    "rounded-full px-3 py-0.5 border-none text-[10px] font-black uppercase tracking-widest",
                                    activity.status === 'SUCCESS' ? "bg-blue-500/10 text-blue-500" :
                                        activity.status === 'ACTIVE' ? "bg-green-500/10 text-green-500" : "bg-muted/50 text-muted-foreground"
                                )}>
                                    {activity.status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <AddDeviceDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                device={editingDevice}
            />

            <footer className="container mx-auto px-4 py-12 border-t border-white/[0.05] mt-20">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-muted-foreground font-medium">
                    <p>© 2024 RemoteManager Network Tools. All rights reserved.</p>
                    <div className="flex items-center gap-6">
                        <button className="hover:text-white transition-colors">Privacy</button>
                        <button className="hover:text-white transition-colors">Terms</button>
                        <button className="hover:text-white transition-colors">Support</button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
