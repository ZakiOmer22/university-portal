// app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import { signInWithEmailAndPassword } from "firebase/auth";
import { clientAuth } from "@/lib/firebaseClient";
import { db, auth } from "@/lib/firebaseAdmin"; // ADD auth import
import { cookies } from 'next/headers';

interface FirestoreUser {
  uid: string; // ADD THIS
  email: string;
  role: "admin" | "teacher" | "student" | "parent" | "employee";
  fullName: string;
  isApproved: boolean;
  isActive: boolean;
  profileImage?: string;
}

export async function POST(request: Request) {
  try {
    const { email, password }: { email: string; password: string } =
      await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email & password required" },
        { status: 400 }
      );
    }

    // 🔐 Firebase Auth
    const credential = await signInWithEmailAndPassword(
      clientAuth,
      email,
      password
    );

    const uid = credential.user.uid;
    const token = await credential.user.getIdToken();

    // 🔍 Query Firestore by email
    const snap = await db
      .collection("users")
      .where("email", "==", email)
      .limit(1)
      .get();

    if (snap.empty) {
      // If no user found by email, create one using the Firebase Auth UID as document ID
      console.log('No user found by email, creating new user document with UID:', uid);
      
      const newUser: FirestoreUser = {
        uid: uid, // Store the Firebase Auth UID
        email: email,
        role: "student", // Default role
        fullName: credential.user.displayName || email.split('@')[0],
        isApproved: true,
        isActive: true,
        profileImage: credential.user.photoURL || "",
      };
      
      // Create user document with UID as document ID
      await db.collection("users").doc(uid).set(newUser);
      
      // Also set custom claims for the user
      await auth.setCustomUserClaims(uid, { role: "student" });
      
      // 🍪 SET AUTH COOKIE
      const cookieStore = await cookies();
      cookieStore.set({
        name: 'auth-token',
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
        sameSite: 'strict'
      });

      return NextResponse.json({
        user: {
          id: uid,
          email: email,
          role: "student",
          fullName: newUser.fullName,
          profileImage: newUser.profileImage ?? "",
          activated: true,
        },
        token: token,
      });
    }

    const doc = snap.docs[0];
    const user = doc.data() as FirestoreUser;

    if (!user.isApproved || !user.isActive) {
      return NextResponse.json(
        { error: "Account not approved or inactive" },
        { status: 403 }
      );
    }

    // Update the user document to include UID if missing
    if (!user.uid) {
      await db.collection("users").doc(doc.id).update({
        uid: uid,
      });
    }

    // Set custom claims
    await auth.setCustomUserClaims(uid, { role: user.role });

    // 🍪 SET AUTH COOKIE
    const cookieStore = await cookies();
    cookieStore.set({
      name: 'auth-token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
      sameSite: 'strict'
    });

    return NextResponse.json({
      user: {
        id: uid,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
        profileImage: user.profileImage ?? "",
        activated: user.isActive,
      },
      token: token,
    });
  } catch (err) {
    console.error("🔥 Login error:", err);
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }
}