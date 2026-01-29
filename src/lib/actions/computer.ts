"use server";

import { adminDb } from "@/lib/firebase/admin";
import { revalidatePath } from "next/cache";
import wol from "wake_on_lan";
import net from "net";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export interface Computer {
    id: string;
    name: string;
    macAddress: string;
    ipAddress?: string;
    port: number;
    description?: string;
    allowedUsers: string[];
    isOnline?: boolean;
}

/**
 * Send a Wake-on-LAN Magic Packet
 */
export async function wakeComputer(macAddress: string) {
    return new Promise<{ success: boolean; message: string }>((resolve) => {
        wol.wake(macAddress, (error: any) => {
            if (error) {
                console.error("WOL Error:", error);
                resolve({ success: false, message: error.message || "Failed to send magic packet" });
            } else {
                resolve({ success: true, message: "Magic packet sent successfully!" });
            }
        });
    });
}

/**
 * Check if a computer is online (ICMP ping with TCP fallback)
 */
export async function checkComputerStatus(ip?: string, port: number = 9): Promise<boolean> {
    if (!ip) return false;

    // 1. Try ICMP Ping first (most reliable for "is it on?")
    try {
        const isWindows = process.platform === "win32";
        const cmd = isWindows
            ? `ping -n 1 -w 1000 ${ip}`
            : `ping -c 1 -W 1 ${ip}`;

        await execAsync(cmd);
        return true;
    } catch (pingError) {
        // 2. Fallback to TCP ping if a specific non-WOL port is provided
        if (port && port !== 9) {
            return new Promise((resolve) => {
                const socket = new net.Socket();
                socket.setTimeout(1500);

                socket.on('connect', () => {
                    socket.destroy();
                    resolve(true);
                });

                socket.on('timeout', () => {
                    socket.destroy();
                    resolve(false);
                });

                socket.on('error', () => {
                    socket.destroy();
                    resolve(false);
                });

                socket.connect(port, ip);
            });
        }
        return false;
    }
}

/**
 * Add a new computer (Admin only)
 */
export async function addComputer(data: Omit<Computer, "id">) {
    try {
        const docRef = await adminDb.collection("computers").add({
            ...data,
            createdAt: new Date().toISOString(),
        });
        revalidatePath("/dashboard");
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Add Computer Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Update an existing computer (Admin only)
 */
export async function updateComputer(id: string, data: Partial<Computer>) {
    try {
        await adminDb.collection("computers").doc(id).update({
            ...data,
            updatedAt: new Date().toISOString(),
        });
        revalidatePath("/dashboard");
        return { success: true };
    } catch (error: any) {
        console.error("Update Computer Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Delete a computer (Admin only)
 */
export async function deleteComputer(id: string) {
    try {
        await adminDb.collection("computers").doc(id).delete();
        revalidatePath("/dashboard");
        return { success: true };
    } catch (error: any) {
        console.error("Delete Computer Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Fetch all computers (Admin: all, User: those they have access to)
 * Note: Real security should be at the Firebase Rules level too, but 
 * for server actions we can just filter here.
 */
export async function getComputers(userRole: "admin" | "user", uid: string) {
    try {
        let query;
        if (userRole === "admin") {
            query = adminDb.collection("computers");
        } else {
            // For users, we still show all but maybe filter or mark them.
            // The request says "user can only wake their own, others show but say no permission"
            // So we fetch all.
            query = adminDb.collection("computers");
        }

        const snapshot = await query.orderBy("name").get();
        const computers = await Promise.all(snapshot.docs.map(async (doc) => {
            const data = doc.data();
            // Optional: Check online status if IP exists
            // To avoid slow dashboard, you might want to do this on the client or in a separate call
            // But for now, let's just return the data. 
            // We'll add a separate action for status updates to be more performant.
            return {
                id: doc.id,
                ...data,
                isOnline: false, // Default to false, will be updated by client-side polling or manual refresh
            } as Computer;
        }));

        return computers;
    } catch (error) {
        console.error("Get Computers Error:", error);
        return [];
    }
}

/**
 * Assign users to a computer (Admin only)
 */
export async function assignUsersToComputer(computerId: string, userUids: string[]) {
    try {
        await adminDb.collection("computers").doc(computerId).update({
            allowedUsers: userUids,
        });
        revalidatePath("/dashboard");
        return { success: true };
    } catch (error: any) {
        console.error("Assign Users Error:", error);
        return { success: false, message: error.message };
    }
}

/**
 * Fetch all users for admin management
 */
export async function getAllUsers() {
    try {
        const snapshot = await adminDb.collection("users").get();
        return snapshot.docs.map(doc => doc.data());
    } catch (error) {
        console.error("Get All Users Error:", error);
        return [];
    }
}
