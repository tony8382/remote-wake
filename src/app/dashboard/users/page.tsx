"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { IconUsers, IconCircleCheck, IconCircleX, IconShieldLock } from "@tabler/icons-react";
import { UserProfile, getAllUsers, updateUserStatus } from "@/lib/actions/user";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/i18n-context";

export default function UsersManagementPage() {
    const { user, profile, loading } = useAuth();
    const { t } = useI18n();
    const router = useRouter();
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        if (!loading && (!user || profile?.role !== "admin")) {
            router.push("/dashboard");
        } else if (user && profile?.role === "admin") {
            fetchUsers();
        }
    }, [user, profile, loading, router]);

    const fetchUsers = async () => {
        setIsRefreshing(true);
        const data = await getAllUsers();
        setUsers(data);
        setIsRefreshing(false);
    };

    const handleToggleStatus = async (targetUser: UserProfile) => {
        if (!user) return;
        const newStatus = !targetUser.isEnabled;
        try {
            const result = await updateUserStatus(targetUser.uid, newStatus, user.uid);
            if (result.success) {
                toast.success(t("userStatusUpdateSuccess"));
                fetchUsers();
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error(t("userStatusUpdateError"));
        }
    };

    if (loading || !user || profile?.role !== "admin") {
        return (
            <div className="flex-1 bg-background flex flex-col">
                <div className="h-16 border-b border-border" />
                <div className="flex-1 container mx-auto p-8 space-y-8 animate-pulse">
                    <div className="h-10 w-48 bg-muted rounded-lg" />
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-20 bg-muted rounded-2xl" />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-background text-foreground transition-colors duration-500">
            <main className="container mx-auto px-4 py-12 max-w-5xl">
                <div className="flex items-center justify-between mb-12">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-blue-500 mb-2">
                            <IconShieldLock className="w-5 h-5" />
                            <span className="text-xs font-black uppercase tracking-[0.3em]">{t("accessControl")}</span>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight">{t("users")}</h1>
                    </div>
                    <Button
                        variant="outline"
                        onClick={fetchUsers}
                        disabled={isRefreshing}
                        className="rounded-xl border-border hover:bg-accent"
                    >
                        {isRefreshing ? t("refreshing") : t("refreshList")}
                    </Button>
                </div>

                <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-2xl">
                    <div className="grid grid-cols-1 divide-y divide-border/50">
                        {users.map((u) => (
                            <div key={u.uid} className="p-6 flex items-center justify-between hover:bg-accent/5 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12 border border-border group-hover:scale-105 transition-transform">
                                        <AvatarImage src={u.photoURL || ""} />
                                        <AvatarFallback className="bg-blue-600 font-bold text-white">
                                            {u.displayName?.[0] || u.email?.[0] || "U"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-lg">{u.displayName || t("anonymousUser")}</p>
                                            {u.role === "admin" && (
                                                <Badge className="bg-blue-500/10 text-blue-500 border-none text-[10px] font-black uppercase py-0.5">{t("adminRole")}</Badge>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">{u.email}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right hidden sm:block">
                                        <div className={u.isEnabled ? "text-green-500" : "text-amber-500"}>
                                            <div className="flex items-center gap-1.5 justify-end">
                                                {u.isEnabled ? <IconCircleCheck className="w-4 h-4" /> : <IconCircleX className="w-4 h-4" />}
                                                <span className="text-[10px] font-black uppercase tracking-widest">
                                                    {u.isEnabled ? t("active") : t("disabled")}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {u.uid !== user.uid ? (
                                        <Button
                                            onClick={() => handleToggleStatus(u)}
                                            variant={u.isEnabled ? "destructive" : "default"}
                                            className={u.isEnabled
                                                ? "rounded-xl border-red-500/20"
                                                : "rounded-xl shadow-lg shadow-blue-500/20"
                                            }
                                        >
                                            {u.isEnabled ? t("disable") : t("enableAccess")}
                                        </Button>
                                    ) : (
                                        <div className="w-[100px] text-center italic text-xs text-muted-foreground opacity-50">
                                            ({t("currentUser")})
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {users.length === 0 && (
                            <div className="p-20 text-center space-y-4 opacity-50">
                                <IconUsers className="w-16 h-16 mx-auto stroke-[1]" />
                                <p className="text-xl font-medium tracking-tight">{t("noUsersFound")}</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
