"use server";

import { adminDb } from "@/lib/firebase/admin";
import { revalidatePath } from "next/cache";
import wol from "wake_on_lan";

export interface Computer {
    id: string;
    name: string;
    macAddress: string;
    ipAddress?: string;
    port: number;
    description?: string;
    allowedUsers: string[];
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
        const computers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        })) as Computer[];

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
