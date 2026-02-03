"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
(0, app_1.initializeApp)({
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    credential: (0, app_1.cert)(require("serviceAccountKey.json")),
});
const db = (0, firestore_1.getFirestore)();
const UID = "tfFFrB4himNxpUMmuSWh4wSkp7A3";
async function seed() {
    // 1️⃣ USER
    await db.collection("users").doc(UID).set({
        uid: UID,
        email: "student@mail.com",
        fullName: "STUDENT ACCOUNT",
        roles: ["STUDENT"],
        isActive: true,
        isApproved: true,
        createdAt: firestore_1.Timestamp.now(),
    });
    // 2️⃣ DEPARTMENT
    await db.collection("academics/departments").doc("CS").set({
        id: "CS",
        name: "Computer Science",
        faculty: "Engineering",
    });
    // 3️⃣ PROGRAM
    await db.collection("academics/programs").doc("CS-BSC").set({
        id: "CS-BSC",
        name: "Computer Science",
        degree: "Bachelors",
        departmentId: "CS",
        durationYears: 4,
    });
    // 4️⃣ STUDENT PROFILE
    await db.collection("academics/students").doc(UID).set({
        id: UID,
        userId: UID,
        studentNumber: "UOH-2025-001",
        programId: "CS-BSC",
        departmentId: "CS",
        admissionYear: 2025,
        status: "active",
        gpa: 0,
    });
    console.log("✅ Student base data seeded");
    console.log("❌ No enrollments, grades, attendance added (INTENTIONAL)");
}
seed().catch(console.error);
