"use client";

import React from "react";
import { useAuth } from "@/context/auth-context";
import { Navbar } from "@/components/navbar";

export function MainLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();

    return (
        <div className="flex-1 flex flex-col">
            {user && !loading && <Navbar />}
            <main className="flex-1 flex flex-col">
                {children}
            </main>
        </div>
    );
}
