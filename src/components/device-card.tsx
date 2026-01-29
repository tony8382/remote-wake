"use client";

import React, { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    IconDeviceDesktop,
    IconDots,
    IconBolt,
    IconPower,
    IconSettings,
    IconTerminal2,
    IconActivity,
    IconLock,
} from "@tabler/icons-react";
import { Computer, wakeComputer } from "@/lib/actions/computer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DeviceCardProps {
    device: Computer;
    hasPermission: boolean;
    isAdmin: boolean;
    onEdit?: (device: Computer) => void;
}

export function DeviceCard({ device, hasPermission, isAdmin, onEdit }: DeviceCardProps) {
    const [isWaking, setIsWaking] = useState(false);

    const handleWake = async () => {
        if (!hasPermission && !isAdmin) {
            toast.error("You don't have permission to wake this device.");
            return;
        }

        setIsWaking(true);
        try {
            const result = await wakeComputer(device.macAddress);
            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("An unexpected error occurred.");
        } finally {
            setIsWaking(false);
        }
    };

    return (
        <Card className="bg-card/40 backdrop-blur-sm border-white/10 hover:border-blue-500/50 transition-all group shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <IconDeviceDesktop className="w-6 h-6 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div>
                        <h3 className="font-bold text-base leading-none">{device.name}</h3>
                        <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[10px] uppercase font-black tracking-widest text-green-500/80">Online</span>
                        </div>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground border border-white/5 bg-white/[0.02]">
                    <IconDots className="w-4 h-4" />
                </Button>
            </CardHeader>

            <CardContent className="space-y-4 pb-4">
                <div className="space-y-2">
                    <div className="flex justify-between text-xs py-0.5 border-b border-white/[0.03]">
                        <span className="text-muted-foreground font-medium">MAC Address</span>
                        <span className="font-mono text-white/80">{device.macAddress}</span>
                    </div>
                    <div className="flex justify-between text-xs py-0.5 border-b border-white/[0.03]">
                        <span className="text-muted-foreground font-medium">IP Address</span>
                        <span className="text-white/80">{device.ipAddress || "192.168.1.XX"}</span>
                    </div>
                    <div className="flex justify-between text-xs py-0.5 border-b border-white/[0.03]">
                        <span className="text-muted-foreground font-medium">Uptime</span>
                        <span className="text-white/80">4d 12h 31m</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="gap-2 pt-2 pb-6">
                <Button
                    className={cn(
                        "flex-1 h-10 font-bold gap-2 rounded-xl transition-all shadow-lg shadow-blue-500/10",
                        (hasPermission || isAdmin) ? "bg-blue-600 hover:bg-blue-500 text-white" : "bg-muted/50 text-muted-foreground/50 border border-white/5 cursor-not-allowed"
                    )}
                    onClick={handleWake}
                    disabled={isWaking || (!hasPermission && !isAdmin)}
                >
                    {isWaking ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (hasPermission || isAdmin) ? (
                        <IconBolt className="w-4 h-4" />
                    ) : (
                        <IconLock className="w-4 h-4" />
                    )}
                    {(hasPermission || isAdmin) ? (isWaking ? "Waking..." : "Wake Up") : "No Permission"}
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                    onClick={() => isAdmin && onEdit?.(device)}
                >
                    <IconSettings className="w-4 h-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
