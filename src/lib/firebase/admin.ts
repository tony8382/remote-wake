
import { cert, getApp, getApps, initializeApp, ServiceAccount } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Helper to construct service account object
function getServiceAccount(): ServiceAccount {
    return {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace \\n with actual newlines if stored as a string
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };
}

const firebaseAdminConfig = getServiceAccount();

// Initialize Firebase Admin
export function initAdmin() {
    if (getApps().length <= 0) {
        initializeApp({
            credential: cert(firebaseAdminConfig),
            projectId: firebaseAdminConfig.projectId,
            storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        });
    }
    return getApp();
}

// Accessors to ensure init is called
export const getAdminAuth = () => {
    initAdmin();
    return getAuth();
};

export const getAdminDb = () => {
    const app = initAdmin();
    const dbId = process.env.FIREBASE_DATABASE_ID;
    if (dbId && dbId !== "(default)") {
        // @ts-ignore: Version mismatch in types vs implementation
        return getFirestore(app, dbId);
    }
    return getFirestore(app);
};

export const adminAuth = getAdminAuth();
export const adminDb = getAdminDb();

