"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth-context";
import { useI18n } from "@/context/i18n-context";
import { IconDeviceDesktop, IconLanguage, IconLayoutDashboard, IconLogout, IconMoon, IconSun, IconUsers } from "@tabler/icons-react";
import { useTheme } from "next-themes";
import Link from "next/link";

export function Navbar() {
    const { user, profile, signOut } = useAuth();
    const { locale, setLocale, t } = useI18n();
    const { theme, setTheme } = useTheme();

    if (!user) return null;

    const isAdmin = profile?.role === "admin";

    return (
        <nav className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-8">
                    <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tight">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                            <IconDeviceDesktop className="text-white w-5 h-5" />
                        </div>
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                            RemoteWake
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground transition-colors">
                        <Link href="/dashboard" className="hover:text-foreground transition-colors flex items-center gap-1.5">
                            {t("dashboard")}
                        </Link>
                        {isAdmin && (
                            <Link href="/dashboard/users" className="hover:text-foreground transition-colors flex items-center gap-1.5">
                                {t("users")}
                            </Link>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-border bg-card/50">
                                <IconLanguage className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32">
                            <DropdownMenuItem onClick={() => setLocale("en")}>
                                <span className={locale === "en" ? "font-bold text-blue-500" : ""}>English</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setLocale("zh")}>
                                <span className={locale === "zh" ? "font-bold text-blue-500" : ""}>繁體中文</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Theme Toggle */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-border bg-card/50">
                                <IconSun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                <IconMoon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                                <span className="sr-only">Toggle theme</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setTheme("light")}>
                                <span className={theme === "light" ? "font-bold text-blue-500" : ""}>{t("themeLight")}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("dark")}>
                                <span className={theme === "dark" ? "font-bold text-blue-500" : ""}>{t("themeDark")}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setTheme("system")}>
                                <span className={theme === "system" ? "font-bold text-blue-500" : ""}>{t("themeSystem")}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 border border-border bg-card/50">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />
                                    <AvatarFallback className="bg-blue-600 text-white font-bold">
                                        {user.displayName?.[0] || "U"}
                                    </AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end" forceMount>
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{user.displayName}</p>
                                    <p className="text-xs leading-none text-muted-foreground italic">
                                        {profile?.role === "admin" ? t("adminRole") : t("userRole")}
                                    </p>
                                    <p className="text-xs leading-none text-muted-foreground truncate">
                                        {user.email}
                                    </p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/dashboard">
                                    <IconLayoutDashboard className="mr-2 h-4 w-4" />
                                    <span>{t("dashboard")}</span>
                                </Link>
                            </DropdownMenuItem>
                            {isAdmin && (
                                <DropdownMenuItem asChild>
                                    <Link href="/dashboard/users">
                                        <IconUsers className="mr-2 h-4 w-4" />
                                        <span>{t("users")}</span>
                                    </Link>
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-500 focus:text-red-500" onClick={() => signOut()}>
                                <IconLogout className="mr-2 h-4 w-4" />
                                <span>{t("logout")}</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </nav>
    );
}
