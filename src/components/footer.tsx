"use client";

import React from "react";
import { useI18n } from "@/context/i18n-context";

export function Footer() {
    const { t } = useI18n();

    return (
        <footer className="container mx-auto px-4 py-8 border-t border-border mt-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-muted-foreground font-medium">
                <p>© {new Date().getFullYear()} {t("copyright")}</p>
                <div className="flex items-center gap-6">
                    <span className="opacity-50">RemoteWake v1.0.0</span>
                </div>
            </div>
        </footer>
    );
}
