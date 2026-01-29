"use client";

import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { IconBrandGoogle, IconShieldLock, IconDeviceDesktop } from "@tabler/icons-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/i18n-context";

export default function LoginPage() {
  const { user, signInWithGoogle, loading } = useAuth();
  const { t } = useI18n();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background text-foreground">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <IconDeviceDesktop className="w-8 h-8 text-white" />
          </div>
          <p className="text-sm font-medium opacity-50">{t("initializing")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background text-foreground relative overflow-hidden transition-colors duration-500">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full pointer-events-none opacity-20 transition-opacity">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 group cursor-default">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-all">
            <IconDeviceDesktop className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">RemoteWake</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 relative z-10">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              {t("welcomeBack")}
            </h1>
            <p className="text-muted-foreground text-lg">
              {t("loginDescription")}
            </p>
          </div>

          <div className="bg-card/30 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl space-y-6">
            <Button
              size="lg"
              variant="outline"
              className="w-full h-14 text-base font-semibold border-border hover:bg-accent/50 bg-background/50 flex items-center justify-center gap-3 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={signInWithGoogle}
            >
              <IconBrandGoogle className="w-6 h-6 text-blue-500" />
              <span>{t("loginWithGoogle")}</span>
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">
            {t("cantLogin")} <button className="text-blue-500 hover:underline font-medium">{t("contactAdmin")}</button>
          </p>
        </div>
      </main>
    </div>
  );
}
