import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

// Firestore Timestamp interface
interface FirestoreTimestamp {
    toDate: () => Date;
    seconds: number;
    nanoseconds: number;
}

// Type guard for Firestore Timestamp
function isFirestoreTimestamp(value: unknown): value is FirestoreTimestamp {
    return (
        typeof value === 'object' &&
        value !== null &&
        'toDate' in value &&
        typeof (value as FirestoreTimestamp).toDate === 'function' &&
        'seconds' in value &&
        typeof (value as FirestoreTimestamp).seconds === 'number' &&
        'nanoseconds' in value &&
        typeof (value as FirestoreTimestamp).nanoseconds === 'number'
    );
}

interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    authorId: string;
    authorName: string;
    authorRole?: string;
    category: "General" | "Academic" | "Events" | "Emergency" | "Campus";
    priority: "high" | "normal" | "low";
    isRead: boolean;
    tags?: string[];
    attachments?: string[];
    expiresAt?: string;
}

interface FirestoreAnnouncementData {
    title?: string;
    content?: string;
    body?: string;
    message?: string;
    date?: FirestoreTimestamp | string | Date;
    timestamp?: FirestoreTimestamp | string | Date;
    createdAt?: FirestoreTimestamp | string | Date;
    authorId?: string;
    createdBy?: string;
    authorName?: string;
    authorRole?: string;
    category?: string;
    priority?: string;
    isActive?: boolean;
    audience?: string;
    department?: string;
    specificCourses?: string[];
    tags?: string[];
    keywords?: string[];
    attachments?: string[];
    files?: string[];
    expiresAt?: FirestoreTimestamp | string | Date;
    targetAudience?: string[];
    status?: string;
    // Add these fields based on your data
    author?: string;
    published?: boolean;
    visibleToStudents?: boolean;
}

interface UserDocument {
    fullName?: string;
    email?: string;
    profileImage?: string;
    role?: string;
}

interface StudentDocument {
    courses?: string[];
    enrolledCourses?: string[];
    department?: string;
    program?: string;
}

function parseFirestoreTimestamp(timestamp: FirestoreTimestamp | string | Date | undefined): string {
    if (!timestamp) {
        return new Date().toISOString();
    }
    
    try {
        if (isFirestoreTimestamp(timestamp)) {
            return timestamp.toDate().toISOString();
        } else if (typeof timestamp === 'string') {
            return new Date(timestamp).toISOString();
        } else if (timestamp instanceof Date) {
            return timestamp.toISOString();
        } else {
            return new Date().toISOString();
        }
    } catch (error) {
        console.log(`[ANNOUNCEMENTS API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET() {
    try {
        console.log('[ANNOUNCEMENTS API] Starting announcements request');

        // Get token from headers or cookies
        const headersList = await headers();
        const authHeader = headersList.get('authorization');
        let token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
            // Try to get token from cookies
            const cookieHeader = headersList.get('cookie');
            if (cookieHeader) {
                const cookies = Object.fromEntries(
                    cookieHeader.split(';').map(cookie => {
                        const [name, value] = cookie.trim().split('=');
                        return [name, decodeURIComponent(value)];
                    })
                );
                token = cookies['auth-token'] || cookies['session'] || cookies['__session'];
            }
        }
        
        if (!token) {
            console.log('[ANNOUNCEMENTS API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[ANNOUNCEMENTS API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[ANNOUNCEMENTS API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Check if user has student role
        console.log(`[ANNOUNCEMENTS API] Checking user role for userId: ${userId}`);
        let userRole = 'student'; // Default to student
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (userDoc.exists) {
                const userData = userDoc.data() as UserDocument;
                userRole = userData?.role || 'student';
                if (userRole !== 'student') {
                    console.log(`[ANNOUNCEMENTS API] User role is not student: ${userRole}`);
                    return NextResponse.json(
                        { 
                            announcements: [],
                            total: 0,
                            unreadCount: 0,
                            message: 'User is not a student'
                        }, 
                        { status: 200 }
                    );
                }
            } else {
                // Create user document if it doesn't exist
                try {
                    const firebaseUser = await auth.getUser(userId);
                    const newUser = {
                        uid: userId,
                        email: firebaseUser.email || '',
                        fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
                        role: 'student',
                        isApproved: true,
                        isActive: true,
                        profileImage: firebaseUser.photoURL || '',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    };
                    
                    await db.collection('users').doc(userId).set(newUser);
                    console.log(`[ANNOUNCEMENTS API] Created user document`);
                } catch (createError) {
                    console.error('[ANNOUNCEMENTS API] Failed to create user document:', createError);
                }
            }
        } catch (userError) {
            console.error('[ANNOUNCEMENTS API] Error checking user document:', userError);
        }

        console.log('[ANNOUNCEMENTS API] User is a student, fetching announcements...');

        // Get student info for filtering (optional)
        let studentCourses: string[] = [];
        let studentDepartment: string = '';
        let studentProgram: string = '';
        
        try {
            const studentQuery = await db.collection('students')
                .where('userId', '==', userId)
                .limit(1)
                .get();
            
            if (!studentQuery.empty) {
                const studentData = studentQuery.docs[0].data() as StudentDocument;
                studentCourses = studentData?.courses || studentData?.enrolledCourses || [];
                studentDepartment = studentData?.department || '';
                studentProgram = studentData?.program || '';
                console.log(`[ANNOUNCEMENTS API] Student info: ${studentCourses.length} courses, dept: ${studentDepartment}`);
            } else {
                console.log(`[ANNOUNCEMENTS API] No student document found for userId: ${userId}`);
            }
        } catch (error) {
            console.log('[ANNOUNCEMENTS API] Could not fetch student courses:', error);
        }

        const announcements: Announcement[] = [];
        
        // Try different possible announcement collections
        const announcementCollections = [
            'announcements',  // Primary collection
            'notifications',
            'news',
            'updates',
            'student_announcements',
            'campus_announcements',
            'announcement'  // Singular version
        ];

        let foundAnnouncements = false;
        
        for (const collectionName of announcementCollections) {
            try {
                console.log(`[ANNOUNCEMENTS API] Searching in collection: ${collectionName}`);
                
                // Query announcements - most recent first
                let announcementsQuery;
                
                // Try different query approaches
                try {
                    // Try to get all announcements first
                    announcementsQuery = await db.collection(collectionName)
                        .orderBy('createdAt', 'desc')
                        .limit(50)
                        .get();
                        
                    if (!announcementsQuery.empty) {
                        console.log(`[ANNOUNCEMENTS API] Found ${announcementsQuery.size} announcements in ${collectionName} using createdAt`);
                    } else {
                        // Try with date field
                        announcementsQuery = await db.collection(collectionName)
                            .orderBy('date', 'desc')
                            .limit(50)
                            .get();
                            
                        if (!announcementsQuery.empty) {
                            console.log(`[ANNOUNCEMENTS API] Found ${announcementsQuery.size} announcements in ${collectionName} using date`);
                        }
                    }
                } catch (queryError) {
                    console.log(`[ANNOUNCEMENTS API] Could not query with ordering:`, queryError);
                    // Try without ordering
                    try {
                        announcementsQuery = await db.collection(collectionName)
                            .limit(50)
                            .get();
                            
                        if (!announcementsQuery.empty) {
                            console.log(`[ANNOUNCEMENTS API] Found ${announcementsQuery.size} announcements in ${collectionName} (no ordering)`);
                        }
                    } catch (simpleError) {
                        console.log(`[ANNOUNCEMENTS API] Could not query collection at all:`, simpleError);
                        continue;
                    }
                }

                if (announcementsQuery && !announcementsQuery.empty) {
                    foundAnnouncements = true;
                    
                    for (const announcementDoc of announcementsQuery.docs) {
                        const announcementData = announcementDoc.data() as FirestoreAnnouncementData;
                        const announcementId = announcementDoc.id;

                        console.log(`[ANNOUNCEMENTS API] Processing announcement ${announcementId}:`, {
                            title: announcementData.title,
                            content: announcementData.content?.substring(0, 50) + '...',
                            createdAt: announcementData.createdAt
                        });

                        // Check if announcement is expired (only if expiresAt exists)
                        if (announcementData.expiresAt) {
                            try {
                                const expiresAt = parseFirestoreTimestamp(announcementData.expiresAt);
                                if (new Date(expiresAt) < new Date()) {
                                    console.log(`[ANNOUNCEMENTS API] Skipping expired announcement: ${announcementId}`);
                                    continue;
                                }
                            } catch (expiryError) {
                                console.log(`[ANNOUNCEMENTS API] Error checking expiry:`, expiryError);
                            }
                        }

                        // Check status if exists
                        if (announcementData.status && 
                            (announcementData.status === 'draft' || announcementData.status === 'archived')) {
                            console.log(`[ANNOUNCEMENTS API] Skipping ${announcementData.status} announcement: ${announcementId}`);
                            continue;
                        }

                        // Check if published (if field exists)
                        if (announcementData.published === false) {
                            console.log(`[ANNOUNCEMENTS API] Skipping unpublished announcement: ${announcementId}`);
                            continue;
                        }

                        // Check if visible to students (if field exists)
                        if (announcementData.visibleToStudents === false) {
                            console.log(`[ANNOUNCEMENTS API] Skipping announcement not visible to students: ${announcementId}`);
                            continue;
                        }

                        // Filter by audience if specified
                        if (announcementData.audience) {
                            const audience = announcementData.audience.toLowerCase();
                            if (audience === 'faculty' || audience === 'staff' || audience === 'employees') {
                                console.log(`[ANNOUNCEMENTS API] Skipping faculty/staff announcement: ${announcementId}`);
                                continue;
                            }
                            if (audience === 'specific_department' && announcementData.department) {
                                if (announcementData.department !== studentDepartment) {
                                    console.log(`[ANNOUNCEMENTS API] Skipping department-specific announcement: ${announcementId}`);
                                    continue;
                                }
                            }
                        }

                        // Filter by target audience if specified
                        if (announcementData.targetAudience && announcementData.targetAudience.length > 0) {
                            const targetAudience = announcementData.targetAudience.map((a: string) => a.toLowerCase());
                            const isForStudent = targetAudience.includes('all') || 
                                                targetAudience.includes('students') ||
                                                targetAudience.includes('all_students');
                            
                            if (!isForStudent) {
                                // Check for program/department specific
                                const isForDepartment = studentDepartment && 
                                                       targetAudience.includes(studentDepartment.toLowerCase());
                                const isForProgram = studentProgram && 
                                                    targetAudience.includes(studentProgram.toLowerCase());
                                
                                if (!isForDepartment && !isForProgram) {
                                    console.log(`[ANNOUNCEMENTS API] Skipping announcement not for this student: ${announcementId}`);
                                    continue;
                                }
                            }
                        }

                        // Get author information
                        let authorName = 'University Administration';
                        let authorRole = 'Administration';
                        
                        const authorId = announcementData.authorId || announcementData.createdBy;
                        if (authorId) {
                            try {
                                const authorDoc = await db.collection('users').doc(authorId).get();
                                if (authorDoc.exists) {
                                    const authorData = authorDoc.data() as UserDocument;
                                    authorName = authorData?.fullName || 'University Staff';
                                    
                                    // Determine role
                                    if (authorData?.role === 'teacher' || authorData?.role === 'instructor') {
                                        authorRole = 'Instructor';
                                    } else if (authorData?.role === 'admin') {
                                        authorRole = 'Administration';
                                    } else if (authorData?.role === 'dean') {
                                        authorRole = 'Dean\'s Office';
                                    } else if (authorData?.role === 'staff') {
                                        authorRole = 'University Staff';
                                    }
                                }
                            } catch (error) {
                                console.log(`[ANNOUNCEMENTS API] Error fetching author details:`, error);
                            }
                        } else if (announcementData.authorName) {
                            authorName = announcementData.authorName;
                            authorRole = announcementData.authorRole || 'Administration';
                        } else if (announcementData.author) {
                            authorName = announcementData.author;
                            authorRole = 'Administration';
                        }

                        // Determine category
                        let category: "General" | "Academic" | "Events" | "Emergency" | "Campus" = "General";
                        if (announcementData.category) {
                            const cat = announcementData.category.toLowerCase();
                            if (cat.includes('academic') || cat.includes('course') || cat.includes('exam') || cat.includes('grade') || cat.includes('class')) {
                                category = "Academic";
                            } else if (cat.includes('event') || cat.includes('activity') || cat.includes('workshop') || cat.includes('seminar')) {
                                category = "Events";
                            } else if (cat.includes('emergency') || cat.includes('alert') || cat.includes('urgent') || cat.includes('safety')) {
                                category = "Emergency";
                            } else if (cat.includes('campus') || cat.includes('facility') || cat.includes('building') || cat.includes('maintenance')) {
                                category = "Campus";
                            } else {
                                category = "General";
                            }
                        }

                        // Determine priority
                        let priority: "high" | "normal" | "low" = "normal";
                        if (announcementData.priority) {
                            const pri = announcementData.priority.toLowerCase();
                            if (pri.includes('high') || pri.includes('urgent') || pri.includes('critical') || pri.includes('important')) {
                                priority = "high";
                            } else if (pri.includes('low') || pri.includes('informational') || pri.includes('notice')) {
                                priority = "low";
                            } else {
                                priority = "normal";
                            }
                        } else if (category === "Emergency") {
                            priority = "high";
                        }

                        // Check if student has read this announcement (optional)
                        let isRead = false;
                        try {
                            const readStatusDoc = await db.collection('announcement_reads')
                                .where('announcementId', '==', announcementId)
                                .where('studentId', '==', userId)
                                .limit(1)
                                .get();
                            
                            if (!readStatusDoc.empty) {
                                isRead = true;
                            }
                        } catch (error) {
                            // This is optional - if the collection doesn't exist, default to unread
                            console.log(`[ANNOUNCEMENTS API] Could not check read status:`, error);
                        }

                        // Parse dates
                        const date = parseFirestoreTimestamp(
                            announcementData.date || announcementData.timestamp || announcementData.createdAt
                        );
                        
                        const expiresAt = announcementData.expiresAt ? 
                            parseFirestoreTimestamp(announcementData.expiresAt) : undefined;

                        const announcement: Announcement = {
                            id: announcementId,
                            title: announcementData.title || 'No Title',
                            content: announcementData.content || announcementData.body || announcementData.message || '',
                            date: date,
                            authorId: authorId || '',
                            authorName,
                            authorRole,
                            category,
                            priority,
                            isRead,
                            tags: announcementData.tags || announcementData.keywords || [],
                            attachments: announcementData.attachments || announcementData.files || [],
                            expiresAt: expiresAt
                        };

                        announcements.push(announcement);
                        console.log(`[ANNOUNCEMENTS API] Added announcement: ${announcementId} - ${announcement.title}`);
                    }
                    
                    if (announcements.length > 0) {
                        console.log(`[ANNOUNCEMENTS API] Found ${announcements.length} announcements in ${collectionName}`);
                        break; // Break after finding announcements in this collection
                    }
                }
            } catch (error) {
                console.log(`[ANNOUNCEMENTS API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // Calculate unread count
        const unreadCount = announcements.filter(ann => !ann.isRead).length;
        
        console.log(`[ANNOUNCEMENTS API] Returning ${announcements.length} announcements (${unreadCount} unread)`);

        return NextResponse.json({
            announcements: announcements,
            total: announcements.length,
            unreadCount: unreadCount,
            timestamp: new Date().toISOString(),
            message: foundAnnouncements && announcements.length > 0 ? 
                'Announcements retrieved successfully' : 
                'No announcements found for students'
        });

    } catch (error: unknown) {
        console.error('[ANNOUNCEMENTS API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            announcements: [],
            total: 0,
            unreadCount: 0,
            message: 'Failed to retrieve announcements'
        }, { status: 500 });
    }
}