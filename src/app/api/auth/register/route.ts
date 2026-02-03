// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import bcrypt from "bcryptjs";

// Allowed roles for user registration
const ALLOWED_ROLES = [
  'student', 
  'teacher', 
  'admin', 
  'parent', 
  'examination', 
  'hr', 
  'leader',
  'finance',
  'registrar',
  'library',
  'staff'
] as const;

type UserRole = typeof ALLOWED_ROLES[number];

// Default profile images (use HTTPS URLs or null)
const DEFAULT_PROFILE_IMAGES: Record<UserRole, string | null> = {
  student: "https://api.dicebear.com/7.x/avataaars/svg?seed=student&backgroundColor=b6e3f4",
  teacher: "https://api.dicebear.com/7.x/avataaars/svg?seed=teacher&backgroundColor=d1d4f9",
  admin: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin&backgroundColor=ffdfbf",
  parent: "https://api.dicebear.com/7.x/avataaars/svg?seed=parent&backgroundColor=ffd5dc",
  examination: "https://api.dicebear.com/7.x/avataaars/svg?seed=examination&backgroundColor=b1e2c0",
  hr: "https://api.dicebear.com/7.x/avataaars/svg?seed=hr&backgroundColor=ffd8b5",
  leader: "https://api.dicebear.com/7.x/avataaars/svg?seed=leader&backgroundColor=c8f7dc",
  finance: "https://api.dicebear.com/7.x/avataaars/svg?seed=finance&backgroundColor=ffebcc",
  registrar: "https://api.dicebear.com/7.x/avataaars/svg?seed=registrar&backgroundColor=e2e8f0",
  library: "https://api.dicebear.com/7.x/avataaars/svg?seed=library&backgroundColor=ffcccb",
  staff: "https://api.dicebear.com/7.x/avataaars/svg?seed=staff&backgroundColor=f0f0f0"
};

// Helper function to generate role-specific ID
function generateUserId(role: UserRole): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  
  const prefixes: Record<UserRole, string> = {
    student: 'STU',
    teacher: 'TCH',
    admin: 'ADM',
    parent: 'PAR',
    examination: 'EXM',
    hr: 'HRM',
    leader: 'LDR',
    finance: 'FIN',
    registrar: 'REG',
    library: 'LIB',
    staff: 'STF'
  };
  
  return `${prefixes[role]}-${timestamp}${random}`;
}

// ✅ Handle POST /api/auth/register
export async function POST(request: NextRequest) {
  try {
    // Parse form data
    const formData = await request.formData();
    
    // Extract fields safely
    const fullName = formData.get('fullName')?.toString().trim() || '';
    const email = formData.get('email')?.toString().trim().toLowerCase() || '';
    const password = formData.get('password')?.toString() || '';
    const role = (formData.get('role')?.toString().toLowerCase() || '') as UserRole;
    const phone = formData.get('phone')?.toString().trim() || '';
    const studentId = formData.get('studentId')?.toString().trim() || '';
    const department = formData.get('department')?.toString().trim() || '';
    const profileImageFile = formData.get('profileImage') as File | null;

    console.log("📥 Registration request received:", { fullName, email, role });

    // Validate required fields
    if (!fullName || !email || !password || !role) {
      return NextResponse.json(
        { 
          success: false,
          message: "Missing required fields: full name, email, password, and role are required." 
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { 
          success: false,
          message: "Invalid email format." 
        },
        { status: 400 }
      );
    }

    // Validate password
    if (password.length < 6) {
      return NextResponse.json(
        { 
          success: false,
          message: "Password must be at least 6 characters." 
        },
        { status: 400 }
      );
    }

    // Validate role
    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json(
        { 
          success: false,
          message: `Invalid role. Allowed: ${ALLOWED_ROLES.join(', ')}` 
        },
        { status: 400 }
      );
    }

    // Check if user already exists in Firebase Auth
    try {
      await auth.getUserByEmail(email);
      return NextResponse.json(
        { 
          success: false,
          message: "Email already registered." 
        },
        { status: 409 }
      );
    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if (firebaseError.code !== 'auth/user-not-found') {
        throw error;
      }
    }

    // Check if user already exists in Firestore
    const userQuery = await db.collection('users')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!userQuery.empty) {
      return NextResponse.json(
        { 
          success: false,
          message: "Email already exists in system." 
        },
        { status: 409 }
      );
    }

    // Handle profile image - Firebase Auth only accepts valid URLs
    // For now, we'll use the default avatar URLs
    // If you want actual image uploads, you need to:
    // 1. Upload to Firebase Storage
    // 2. Get the download URL
    // 3. Use that URL in Firebase Auth
    
    // For Firebase Auth, use a default avatar URL or null
    const authProfileImageUrl = DEFAULT_PROFILE_IMAGES[role] || null;
    
    // For Firestore, we'll store the original image data if provided
    let firestoreProfileImageData: string | null = null;
    
    if (profileImageFile && profileImageFile.size > 0) {
      try {
        // Convert file to base64 for Firestore storage
        const bytes = await profileImageFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const base64Image = buffer.toString('base64');
        const mimeType = profileImageFile.type || 'image/jpeg';
        firestoreProfileImageData = `data:${mimeType};base64,${base64Image}`;
      } catch (error) {
        console.error("Image processing error:", error);
      }
    }

    // Hash password for Firestore backup (optional)
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate user ID
    const userId = generateUserId(role);

    // Create user in Firebase Auth (with valid URL or null)
    const firebaseUser = await auth.createUser({
      email: email,
      password: password,
      displayName: fullName,
      photoURL: authProfileImageUrl, // Must be valid URL or null
      emailVerified: false,
      disabled: false,
    });

    console.log("✅ Firebase user created:", firebaseUser.uid);

    // Get current timestamp
    const now = new Date();

    // Prepare user data for Firestore
    const userData: Record<string, unknown> = {
      uid: firebaseUser.uid,
      email: email,
      fullName: fullName,
      role: role,
      roles: [role],
      profileImage: firestoreProfileImageData || DEFAULT_PROFILE_IMAGES[role] || null,
      isApproved: true,
      isActive: true,
      phone: phone || null,
      
      // Role-specific fields
      ...(role === 'student' && {
        studentId: studentId || userId,
        department: department || null,
        enrollmentStatus: 'active',
        admissionDate: now,
      }),
      ...(role === 'leader' && {
        studentId: studentId || userId,
        department: department || null,
        enrollmentStatus: 'active',
        admissionDate: now,
        leaderId: userId,
        class: formData.get('class')?.toString() || null,
        section: formData.get('section')?.toString() || null,
        term: now.getFullYear().toString(),
      }),
      
      ...(role === 'teacher' && {
        teacherId: userId,
        department: department || null,
        employmentDate: now,
        status: 'active',
      }),
      
      ...(role === 'admin' && {
        adminId: userId,
        permissions: ['full_access'],
        accessLevel: 'admin',
      }),
      
      ...(role === 'parent' && {
        parentId: userId,
        relationship: formData.get('relationship')?.toString() || 'parent',
        children: [],
      }),
      
      ...(role === 'examination' && {
        examOfficerId: userId,
        department: 'examination',
        canManageExams: true,
      }),
      
      ...(role === 'hr' && {
        hrId: userId,
        department: 'human_resources',
        canManageStaff: true,
      }),
      
      ...(role === 'library' && {
        libraryId: userId,
        department: 'library',
        canManageBooks: true,
      }),
      
      ...(role === 'finance' && {
        financeId: userId,
        department: 'finance',
        canManagePayments: true,
      }),
      
      ...(role === 'registrar' && {
        registrarId: userId,
        department: 'registrar',
        canManageRecords: true,
      }),
      
      ...(role === 'staff' && {
        staffId: userId,
        department: department || 'general',
        position: formData.get('position')?.toString() || 'staff',
      }),

      // Timestamps
      createdAt: now,
      updatedAt: now,
      lastLoginAt: null,
      emailVerified: false,
      
      // Optional backup fields
      passwordHash: hashedPassword,
      registrationSource: 'web',
    };

    // Save to Firestore users collection
    await db.collection('users').doc(firebaseUser.uid).set(userData);
    console.log("✅ User document saved to Firestore");

    // Also create a document in the role-specific collection if needed
    if (role === 'student' || role === 'leader') {
      const studentData = {
        userId: firebaseUser.uid,
        studentId: userData.studentId,
        fullName: fullName,
        email: email,
        phone: phone,
        department: department,
        profileImage: userData.profileImage,
        enrollmentStatus: 'active',
        admissionDate: now,
        createdAt: now,
        updatedAt: now,
      };
      await db.collection('students').doc(firebaseUser.uid).set(studentData);
    }

    console.log("🎉 Registration successful:", { 
      uid: firebaseUser.uid, 
      email, 
      role, 
      name: fullName 
    });

    // Send email verification (optional)
    try {
      const verificationLink = await auth.generateEmailVerificationLink(email);
      console.log("Email verification link generated");
      // TODO: Send email with verification link
    } catch (emailError) {
      console.warn("Email verification setup failed:", emailError);
    }

    // Return success response
    return NextResponse.json(
      { 
        success: true,
        message: "Registration successful!",
        user: {
          id: firebaseUser.uid,
          email: email,
          fullName: fullName,
          role: role,
          isApproved: true,
          profileImage: userData.profileImage,
        },
        nextSteps: [
          "You can now log in to your account",
          "Check your email for verification link",
          "Complete your profile in account settings"
        ]
      },
      { status: 201 }
    );

  } catch (error: unknown) {
    console.error("🔥 Registration error:", error);

    // Handle specific Firebase errors
    const errorMessages: Record<string, string> = {
      'auth/email-already-exists': "Email already registered.",
      'auth/invalid-email': "Invalid email address.",
      'auth/weak-password': "Password is too weak. Use at least 6 characters.",
      'auth/operation-not-allowed': "Email/password accounts are disabled. Contact support.",
      'auth/network-request-failed': "Network error. Please check your connection.",
      'auth/invalid-photo-url': "Invalid profile image URL. Please try again without an image or contact support.",
      'auth/missing-password': "Password is required.",
    };

    const firebaseError = error as { code?: string; message?: string };
    const errorMessage = errorMessages[firebaseError.code || ''] || "Registration failed. Please try again.";
    
    console.error("Firebase error details:", {
      code: firebaseError.code,
      message: firebaseError.message,
    });

    return NextResponse.json(
      { 
        success: false,
        message: errorMessage,
        error: process.env.NODE_ENV === 'development' ? firebaseError.message : undefined,
      },
      { status: 500 }
    );
  }
}

// ✅ Handle GET /api/auth/register
export async function GET(request: NextRequest) {
  return NextResponse.json(
    { 
      endpoint: "User Registration",
      methods: ["POST"],
      requiredFields: ["fullName", "email", "password", "role"],
      optionalFields: ["phone", "studentId", "department", "profileImage"],
      allowedRoles: ALLOWED_ROLES,
      notes: "Profile image is optional. For now, default avatars are used for Firebase Auth. Custom images are stored in Firestore."
    },
    { status: 200 }
  );
}