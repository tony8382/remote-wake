"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/context/i18n-context";
import { Computer, addComputer, getAllUsers, updateComputer } from "@/lib/actions/computer";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconCheck, IconDeviceDesktop, IconUsers } from "@tabler/icons-react";
import React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const formSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    macAddress: z.string().regex(/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/, "Invalid MAC Address format."),
    ipAddress: z.string().optional(),
    port: z.coerce.number().default(9),
    description: z.string().optional(),
    allowedUsers: z.array(z.string()).default([]),
});

type FormValues = z.infer<typeof formSchema>;

interface AddDeviceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    device?: Computer | null;
    onSuccess?: () => void;
}

export function AddDeviceDialog({ open, onOpenChange, device, onSuccess }: AddDeviceDialogProps) {
    const isEditing = !!device;
    const { t } = useI18n();
    const [allUsers, setAllUsers] = React.useState<any[]>([]);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            name: device?.name || "",
            macAddress: device?.macAddress || "",
            ipAddress: device?.ipAddress || "",
            port: device?.port || 9,
            description: device?.description || "",
            allowedUsers: device?.allowedUsers || [],
        },
    });

    // Fetch users when dialog opens
    React.useEffect(() => {
        if (open) {
            getAllUsers().then(setAllUsers);
        }
    }, [open]);

    // Reset form when device changes
    React.useEffect(() => {
        if (device) {
            form.reset({
                name: device.name,
                macAddress: device.macAddress,
                ipAddress: device.ipAddress,
                port: device.port,
                description: device.description,
                allowedUsers: device.allowedUsers,
            });
        } else {
            form.reset({
                name: "",
                macAddress: "",
                ipAddress: "",
                port: 9,
                description: "",
                allowedUsers: [],
            });
        }
    }, [device, form]);

    const onSubmit = async (values: FormValues) => {
        try {
            if (isEditing && device) {
                const result = await updateComputer(device.id, values);
                if (result.success) {
                    toast.success(t("updateSuccess"));
                    onSuccess?.();
                    onOpenChange(false);
                } else {
                    toast.error(t("updateError"));
                }
            } else {
                const result = await addComputer(values);
                if (result.success) {
                    toast.success(t("addSuccess"));
                    onSuccess?.();
                    onOpenChange(false);
                } else {
                    toast.error(t("addError"));
                }
            }
        } catch (error) {
            toast.error(t("unexpectedError"));
        }
    };

    const toggleUser = (uid: string) => {
        const current = form.getValues("allowedUsers") || [];
        if (current.includes(uid)) {
            form.setValue("allowedUsers", current.filter(id => id !== uid));
        } else {
            form.setValue("allowedUsers", [...current, uid]);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px] bg-card border-border shadow-2xl rounded-3xl pb-8 max-h-[90vh] overflow-y-auto">
                <DialogHeader className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <DialogTitle className="text-2xl font-bold tracking-tight">
                                {isEditing ? t("updateDevice") : t("addDevice")}
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground">
                                {isEditing
                                    ? t("updateMachineConfig")
                                    : t("registerNewMachine")
                                }
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <IconDeviceDesktop className="w-4 h-4 text-blue-500" />
                                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-foreground">{t("machineDetails")}</h4>
                            </div>
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">{t("deviceName")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Office Workstation 01" {...field} className="h-12 bg-accent/20 border-border rounded-xl focus:ring-blue-500/20" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="macAddress"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">{t("macAddressLabel")}</FormLabel>
                                        <FormControl>
                                            <Input placeholder="00:1A:2B:3C:4D:5E" {...field} className="h-12 bg-accent/20 border-border rounded-xl font-mono focus:ring-blue-500/20" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="ipAddress"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">{t("ipAddressLabel")}</FormLabel>
                                            <FormControl>
                                                <Input placeholder="192.168.1.10" {...field} className="h-12 bg-accent/20 border-border rounded-xl focus:ring-blue-500/20" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="port"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">{t("portLabel")}</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} className="h-12 bg-accent/20 border-border rounded-xl focus:ring-blue-500/20" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Access Management */}
                        <div className="flex items-center gap-2">
                            <IconUsers className="w-4 h-4 text-blue-500" />
                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-foreground">{t("accessManagement")}</h4>
                        </div>
                        <div className="bg-muted/10 border border-border rounded-2xl overflow-hidden divide-y divide-border/50">
                            {allUsers.length === 0 ? (
                                <div className="p-4 text-center text-xs text-muted-foreground italic">{t("noOtherUsers")}</div>
                            ) : (
                                allUsers.map((u) => {
                                    const allowed = form.watch("allowedUsers") || [];
                                    const isSelected = allowed.includes(u.uid);
                                    return (
                                        <div
                                            key={u.uid}
                                            className="p-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors cursor-pointer"
                                            onClick={() => toggleUser(u.uid)}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-muted/50 overflow-hidden">
                                                    {u.photoURL ? (
                                                        <img src={u.photoURL} alt={u.displayName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{u.displayName?.[0]}</div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold">{u.displayName}</p>
                                                    <p className="text-[10px] text-muted-foreground">{u.email}</p>
                                                </div>
                                            </div>
                                            <div className={cn(
                                                "w-5 h-5 rounded-md border transition-all flex items-center justify-center",
                                                isSelected
                                                    ? "bg-blue-600 border-blue-600 text-white"
                                                    : "border-border bg-transparent"
                                            )}>
                                                {isSelected && <IconCheck className="w-3.5 h-3.5 stroke-[3]" />}
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                        <p className="text-[10px] text-muted-foreground">{t("allowedUsersDescription")}</p>

                        <DialogFooter className="pt-6 border-t border-border gap-3">
                            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="h-12 px-8 rounded-xl font-bold">
                                {t("cancel")}
                            </Button>
                            <Button type="submit" className="h-12 px-8 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold shadow-lg shadow-blue-500/20 text-white">
                                {isEditing ? t("saveChanges") : t("addDevice")}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
