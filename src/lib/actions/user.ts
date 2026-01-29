"use server";

import { adminDb } from "@/lib/firebase/admin";

export interface UserProfile {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    role: "admin" | "user";
    isEnabled: boolean;
}

export async function syncUserProfile(userData: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
}): Promise<UserProfile | null> {
    try {
        const userDocRef = adminDb.collection("users").doc(userData.uid);
        const userDoc = await userDocRef.get();

        if (userDoc.exists) {
            const data = userDoc.data() as UserProfile;
            // Always ensure role and isEnabled exist in older docs
            return {
                ...data,
                role: data.role || "user",
                isEnabled: data.isEnabled ?? false,
            };
        } else {
            // First user becomes admin and is auto-enabled
            const usersSnapshot = await adminDb.collection("users").limit(1).get();
            const isFirstUser = usersSnapshot.empty;

            const newProfile: UserProfile = {
                uid: userData.uid,
                email: userData.email,
                displayName: userData.displayName,
                photoURL: userData.photoURL,
                role: isFirstUser ? "admin" : "user",
                isEnabled: isFirstUser ? true : false,
            };
            await userDocRef.set({
                ...newProfile,
                createdAt: new Date().toISOString(),
            });
            return newProfile;
        }
    } catch (error) {
        console.error("Error syncing user profile:", error);
        return null;
    }
}

/**
 * Get all users for admin dashboard
 */
export async function getAllUsers(): Promise<UserProfile[]> {
    try {
        const snapshot = await adminDb.collection("users").orderBy("createdAt", "desc").get();
        return snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                role: data.role || "user",
                isEnabled: data.isEnabled ?? false,
            } as UserProfile;
        });
    } catch (error) {
        console.error("Error getting users:", error);
        return [];
    }
}

/**
 * Update user enable/disable status (Admin only)
 */
export async function updateUserStatus(uid: string, isEnabled: boolean, adminUid: string) {
    try {
        if (uid === adminUid) {
            return { success: false, message: "You cannot disable your own account." };
        }

        await adminDb.collection("users").doc(uid).update({
            isEnabled,
            updatedAt: new Date().toISOString(),
        });
        return { success: true };
    } catch (error: any) {
        console.error("Error updating user status:", error);
        return { success: false, message: error.message };
    }
}
