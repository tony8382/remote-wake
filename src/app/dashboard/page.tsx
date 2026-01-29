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
import { IconPlus, IconSearch, IconNotification, IconGhost, IconShieldLock, IconRefresh } from "@tabler/icons-react";
import { Computer, getComputers, checkComputerStatus } from "@/lib/actions/computer";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/i18n-context";

export default function DashboardPage() {
    const { user, profile, loading, signOut } = useAuth();
    const { t } = useI18n();
    const router = useRouter();
    const [computers, setComputers] = useState<Computer[]>([]);
    const [statusMap, setStatusMap] = useState<Record<string, boolean>>({});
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

    // Periodically check status of online devices
    useEffect(() => {
        if (computers.length > 0) {
            const checkAllStatus = async () => {
                const newStatus: Record<string, boolean> = {};
                await Promise.all(computers.map(async (c) => {
                    if (c.ipAddress) {
                        const online = await checkComputerStatus(c.ipAddress, c.port || 9);
                        newStatus[c.id] = online;
                    }
                }));
                setStatusMap(prev => ({ ...prev, ...newStatus }));
            };

            checkAllStatus();
            const interval = setInterval(checkAllStatus, 30000); // Every 30s
            return () => clearInterval(interval);
        }
    }, [computers]);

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
            <div className="flex-1 bg-background flex flex-col transition-colors duration-500">
                <div className="h-16 border-b border-border bg-background/50" />
                <div className="flex-1 container mx-auto p-8 space-y-8">
                    <div className="h-12 w-64 bg-muted rounded-xl animate-pulse" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-64 bg-muted rounded-3xl animate-pulse" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!profile.isEnabled) {
        return (
            <div className="flex-1 bg-background text-foreground flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 rounded-3xl bg-amber-500/10 flex items-center justify-center mb-8 border border-amber-500/20">
                    <IconShieldLock className="w-10 h-10 text-amber-500" />
                </div>
                <h1 className="text-3xl font-bold mb-3 tracking-tight">{t("accountPending")}</h1>
                <p className="text-muted-foreground max-w-md mb-8 leading-relaxed">
                    {t("pendingMsg")}
                </p>
                <Button
                    variant="outline"
                    className="h-12 px-8 rounded-xl border-border hover:bg-accent"
                    onClick={() => signOut()}
                >
                    {t("logout")}
                </Button>
            </div>
        );
    }

    const isAdmin = profile.role === "admin";

    return (
        <div className="flex-1 bg-background text-foreground selection:bg-blue-500/30 transition-colors duration-500">

            <main className="container mx-auto px-4 py-12 max-w-7xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold tracking-tight">{t("dashboardTitle")}</h1>
                        <p className="text-muted-foreground text-lg">
                            {t("dashboardSubtitle")}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative group w-full md:w-64">
                            <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-blue-500 transition-colors" />
                            <Input
                                placeholder={t("searchDevices")}
                                className="pl-10 h-11 bg-card/50 border-border rounded-xl focus:ring-blue-500/20"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        {isAdmin && (
                            <Button
                                className="h-11 px-6 rounded-xl bg-primary text-primary-foreground hover:opacity-90 font-bold gap-2 shadow-xl shadow-primary/10"
                                onClick={() => {
                                    setEditingDevice(null);
                                    setIsDialogOpen(true);
                                }}
                            >
                                <IconPlus className="w-5 h-5 stroke-[3]" />
                                <span className="hidden sm:inline">{t("addDevice")}</span>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Status Tabs */}
                <Tabs defaultValue="all" className="space-y-8">
                    <div className="flex items-center justify-between border-b border-border pb-1">
                        <TabsList className="bg-transparent h-auto p-0 gap-8 rounded-none">
                            <TabsTrigger value="all" className="bg-transparent px-0 pb-3 font-bold text-sm tracking-tight rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-foreground text-muted-foreground transition-all">
                                {t("allDevices")} <span className="ml-2 text-[10px] bg-foreground text-background px-1.5 py-0.5 rounded-full">{computers.length}</span>
                            </TabsTrigger>
                        </TabsList>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={fetchComputers}
                                disabled={isRefreshing}
                                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            >
                                <IconRefresh className={cn("w-3 h-3", isRefreshing && "animate-spin")} />
                                {t("refresh")}
                            </button>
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
                                    isOnline={statusMap[device.id]}
                                />
                            ))}

                            {isAdmin && (
                                <button
                                    className="group relative flex flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-border bg-card/20 hover:bg-card/40 hover:border-blue-500/30 transition-all min-h-[220px]"
                                    onClick={() => {
                                        setEditingDevice(null);
                                        setIsDialogOpen(true);
                                    }}
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <IconPlus className="w-6 h-6 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-bold">{t("addDevice")}</p>
                                        <p className="text-xs text-muted-foreground">{t("monitorNewMachine")}</p>
                                    </div>
                                </button>
                            )}

                            {filteredComputers.length === 0 && !isAdmin && (
                                <div className="col-span-full py-24 flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                                    <IconGhost className="w-16 h-16 stroke-[1]" />
                                    <div className="space-y-1">
                                        <p className="font-bold text-xl">{t("noDevicesFound")}</p>
                                        <p className="text-muted-foreground">{t("noDevicesDescription")}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <AddDeviceDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                device={editingDevice}
                onSuccess={fetchComputers}
            />

        </div>
    );
}
