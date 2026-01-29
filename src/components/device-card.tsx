"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useI18n } from "@/context/i18n-context";
import { Computer, wakeComputer } from "@/lib/actions/computer";
import { cn } from "@/lib/utils";
import {
    IconBolt,
    IconDeviceDesktop,
    IconLock,
    IconSettings
} from "@tabler/icons-react";
import { useState } from "react";
import { toast } from "sonner";

interface DeviceCardProps {
    device: Computer;
    hasPermission: boolean;
    isAdmin: boolean;
    onEdit?: (device: Computer) => void;
    isOnline?: boolean; // Added isOnline prop
}

export function DeviceCard({ device, hasPermission, isAdmin, onEdit, isOnline }: DeviceCardProps) {
    const { t } = useI18n(); // Initialized t from useI18n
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
        <Card className="bg-card backdrop-blur-sm border-border hover:border-blue-500/50 transition-all group shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <IconDeviceDesktop className="w-6 h-6 text-muted-foreground group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div>
                        <h3 className="font-bold text-base leading-none">{device.name}</h3>
                        <div className="flex items-center gap-1.5 mt-1.5">
                            <Badge variant="outline" className={cn(
                                "px-2 py-0 text-[10px] font-black uppercase tracking-widest border-none h-5",
                                isOnline ? "bg-green-500/10 text-green-500" : "bg-muted/50 text-muted-foreground"
                            )}>
                                {isOnline ? t("online") : t("offline")}
                            </Badge>
                        </div>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 pb-4">
                <div className="space-y-2">
                    <div className="flex justify-between text-xs py-0.5 border-b border-border/50">
                        <span className="text-muted-foreground font-medium">MAC Address</span>
                        <span className="font-mono text-foreground/80">{device.macAddress}</span>
                    </div>
                    <div className="flex justify-between text-xs py-0.5 border-b border-border/50">
                        <span className="text-muted-foreground font-medium">IP Address</span>
                        <span className="text-foreground/80">{device.ipAddress || "192.168.1.XX"}</span>
                    </div>
                </div>
            </CardContent>

            <CardFooter className="gap-2 pt-2 pb-6">
                <Button
                    className={cn(
                        "flex-1 h-10 font-bold gap-2 rounded-xl transition-all shadow-lg shadow-blue-500/10",
                        (hasPermission || isAdmin) ? "bg-blue-600 hover:bg-blue-500 text-white" : "bg-muted/50 text-muted-foreground/50 border border-border cursor-not-allowed"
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
                    {(hasPermission || isAdmin) ? (isWaking ? t("waking") : t("wakeUp")) : t("noPermission")}
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    disabled={isAdmin ? false : true}
                    className="h-10 w-10 rounded-xl border-border bg-card hover:bg-accent"
                    onClick={() => isAdmin && onEdit?.(device)}
                >
                    <IconSettings className="w-4 h-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
