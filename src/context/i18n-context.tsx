"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import "@/lib/i18n";

interface i18nContextType {
    locale: string;
    setLocale: (locale: "en" | "zh") => void;
    t: (key: string) => string;
}

const i18nContext = createContext<i18nContextType>({
    locale: "en",
    setLocale: () => { },
    t: (key) => key,
});

export const I18nProvider = ({ children }: { children: ReactNode }) => {
    const { t, i18n } = useTranslation();

    const setLocale = (newLocale: "en" | "zh") => {
        i18n.changeLanguage(newLocale);
    };

    const normalizedLocale = i18n.language?.startsWith("zh") ? "zh" : "en";

    return (
        <i18nContext.Provider value={{ locale: normalizedLocale, setLocale, t }}>
            {children}
        </i18nContext.Provider>
    );
};

export const useI18n = () => useContext(i18nContext);
