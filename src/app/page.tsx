"use client";

import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { IconBrandGoogle, IconShieldLock } from "@tabler/icons-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { IconDeviceDesktop } from "@tabler/icons-react";

export default function LoginPage() {
  const { user, signInWithGoogle, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && !loading) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
            <IconDeviceDesktop className="w-8 h-8" />
          </div>
          <p className="text-sm font-medium opacity-50">Initializing RemoteWake...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 group cursor-default">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <IconDeviceDesktop className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">RemoteWake</span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <button className="hover:text-primary transition-colors">Support</button>
          <button className="hover:text-primary transition-colors">Contact</button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 relative z-10">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Welcome back
            </h1>
            <p className="text-muted-foreground text-lg">
              Securely access your remote management console and Wake-on-WAN tools.
            </p>
          </div>

          <div className="bg-card/30 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6">
            <Button
              size="lg"
              variant="outline"
              className="w-full h-14 text-base font-semibold border-white/10 hover:bg-white/5 bg-white/[0.02] flex items-center justify-center gap-3 rounded-2xl transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={signInWithGoogle}
            >
              <IconBrandGoogle className="w-6 h-6 text-blue-500" />
              <span>Continue with Google</span>
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#0a0a0a] px-3 text-muted-foreground font-semibold tracking-wider">
                  Enterprise Security
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-left group hover:bg-white/[0.04] transition-colors cursor-default">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <IconShieldLock className="w-6 h-6 text-blue-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white">Single Sign-On</p>
                <p className="text-xs text-muted-foreground truncate">
                  Your organization uses Google Workspace
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Can&apos;t log in? <button className="text-blue-500 hover:underline font-medium">Contact your administrator</button>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-12 flex flex-col items-center gap-6 mt-auto z-10">
        <div className="flex items-center gap-8 text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
          <button className="hover:text-white transition-colors">Privacy Policy</button>
          <button className="hover:text-white transition-colors">Terms of Service</button>
          <button className="hover:text-white transition-colors">Security Certifications</button>
          <button className="hover:text-white transition-colors">System Status</button>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
          <IconShieldLock className="w-3 h-3" />
          <span>Encrypted End-to-End</span>
        </div>
      </footer>
    </div>
  );
}
