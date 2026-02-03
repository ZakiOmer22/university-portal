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

interface Message {
    id: string;
    senderId: string;
    senderName: string;
    senderEmail?: string;
    senderRole?: string;
    senderAvatarUrl?: string;
    recipientId: string;
    subject: string;
    body: string;
    timestamp: string;
    isRead: boolean;
    priority?: "high" | "normal" | "low";
    category?: "academic" | "administrative" | "announcement" | "personal";
    attachments?: string[];
}

interface FirestoreMessageData {
    senderId?: string;
    fromUserId?: string;
    recipientId?: string;
    userId?: string;
    subject?: string;
    title?: string;
    body?: string;
    content?: string;
    message?: string;
    timestamp?: FirestoreTimestamp | string | Date;
    createdAt?: FirestoreTimestamp | string | Date;
    date?: FirestoreTimestamp | string | Date;
    isRead?: boolean;
    read?: boolean;
    seen?: boolean;
    priority?: string;
    category?: string;
    senderName?: string;
    senderRole?: string;
    senderEmail?: string;
    senderAvatarUrl?: string;
    fromName?: string;
    fromEmail?: string;
    fromAvatar?: string;
    attachments?: string[];
    files?: string[];
    attachedFiles?: string[];
}

interface UserDocument {
    fullName?: string;
    email?: string;
    profileImage?: string;
    role?: string;
}

interface TeacherDocument {
    department?: string;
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
        console.log(`[MESSAGES API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET() {
    try {
        console.log('[MESSAGES API] Starting messages request');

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
            console.log('[MESSAGES API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[MESSAGES API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[MESSAGES API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Find student ID using userId
        console.log(`[MESSAGES API] Looking for student with userId: ${userId}`);
        const studentQuery = await db.collection('students')
            .where('userId', '==', userId)
            .limit(1)
            .get();

        let studentId = userId;

        if (studentQuery.empty) {
            console.log(`[MESSAGES API] No student found for userId: ${userId}, using user ID`);
            
            // Check if user has student role in users collection
            try {
                const userDoc = await db.collection('users').doc(userId).get();
                if (userDoc.exists) {
                    const userData = userDoc.data() as UserDocument;
                    if (userData?.role === 'student') {
                        console.log(`[MESSAGES API] User has student role`);
                    } else {
                        console.log(`[MESSAGES API] User role is not student: ${userData?.role}`);
                        return NextResponse.json(
                            { 
                                messages: [],
                                total: 0,
                                unreadCount: 0,
                                message: 'User is not a student'
                            }, 
                            { status: 200 }
                        );
                    }
                } else {
                    console.log(`[MESSAGES API] User document not found`);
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
                        console.log(`[MESSAGES API] Created user document`);
                    } catch (createError) {
                        console.error('[MESSAGES API] Failed to create user document:', createError);
                    }
                }
            } catch (userError) {
                console.error('[MESSAGES API] Error checking user document:', userError);
            }
        } else {
            const studentDoc = studentQuery.docs[0];
            studentId = studentDoc.id;
            console.log(`[MESSAGES API] Found student ID: ${studentId}`);
        }

        // Get messages from database
        const messages: Message[] = [];
        
        // Try different possible message collections
        const messageCollections = [
            'messages',
            'communications',
            'announcements',
            'student_messages',
            'conversations',
            'notifications'
        ];

        let foundMessages = false;
        
        for (const collectionName of messageCollections) {
            try {
                console.log(`[MESSAGES API] Searching in collection: ${collectionName}`);
                
                // Query messages for this student
                let messagesQuery;
                
                // Try recipientId first
                try {
                    messagesQuery = await db.collection(collectionName)
                        .where('recipientId', '==', studentId)
                        .orderBy('timestamp', 'desc')
                        .limit(50)
                        .get();
                        
                    if (!messagesQuery.empty) {
                        console.log(`[MESSAGES API] Found ${messagesQuery.size} messages by recipientId in ${collectionName}`);
                    }
                } catch (error) {
                    console.log(`[MESSAGES API] Could not query by recipientId:`, error);
                    // Try userId instead
                    try {
                        messagesQuery = await db.collection(collectionName)
                            .where('userId', '==', userId)
                            .orderBy('timestamp', 'desc')
                            .limit(50)
                            .get();
                            
                        if (!messagesQuery.empty) {
                            console.log(`[MESSAGES API] Found ${messagesQuery.size} messages by userId in ${collectionName}`);
                        }
                    } catch (userIdError) {
                        console.log(`[MESSAGES API] Could not query by userId:`, userIdError);
                        continue;
                    }
                }

                if (messagesQuery && !messagesQuery.empty) {
                    foundMessages = true;
                    
                    for (const messageDoc of messagesQuery.docs) {
                        const messageData = messageDoc.data() as FirestoreMessageData;
                        const messageId = messageDoc.id;

                        // Get sender information
                        let senderName = 'Unknown Sender';
                        let senderRole = '';
                        let senderAvatarUrl = '';
                        let senderEmail = '';

                        const senderId = messageData.senderId || messageData.fromUserId;
                        if (senderId) {
                            try {
                                // First try to get from users collection
                                const senderUserDoc = await db.collection('users').doc(senderId).get();
                                if (senderUserDoc.exists) {
                                    const senderUserData = senderUserDoc.data() as UserDocument;
                                    senderName = senderUserData?.fullName || 'Unknown Sender';
                                    senderEmail = senderUserData?.email || '';
                                    senderAvatarUrl = senderUserData?.profileImage || '';
                                    
                                    // Get role-specific information
                                    if (senderUserData?.role === 'teacher' || senderUserData?.role === 'instructor') {
                                        senderRole = 'Instructor';
                                        // Try to get teacher document for more details
                                        try {
                                            const teacherQuery = await db.collection('teachers')
                                                .where('userId', '==', senderId)
                                                .limit(1)
                                                .get();
                                            if (!teacherQuery.empty) {
                                                const teacherData = teacherQuery.docs[0].data() as TeacherDocument;
                                                if (teacherData?.department) {
                                                    senderRole = `${teacherData.department} Instructor`;
                                                }
                                            }
                                        } catch (error) {
                                            console.log(`[MESSAGES API] Could not fetch teacher details:`, error);
                                        }
                                    } else if (senderUserData?.role === 'admin') {
                                        senderRole = 'Administration';
                                    } else if (senderUserData?.role === 'staff') {
                                        senderRole = 'University Staff';
                                    }
                                } else {
                                    // Try to get sender name from message data directly
                                    senderName = messageData.senderName || messageData.fromName || 'Unknown Sender';
                                    senderRole = messageData.senderRole || '';
                                    senderAvatarUrl = messageData.senderAvatarUrl || messageData.fromAvatar || '';
                                    senderEmail = messageData.senderEmail || messageData.fromEmail || '';
                                }
                            } catch (error) {
                                console.log(`[MESSAGES API] Error fetching sender details:`, error);
                                // Use fallback data from message
                                senderName = messageData.senderName || messageData.fromName || 'Unknown Sender';
                                senderRole = messageData.senderRole || '';
                                senderAvatarUrl = messageData.senderAvatarUrl || messageData.fromAvatar || '';
                                senderEmail = messageData.senderEmail || messageData.fromEmail || '';
                            }
                        } else {
                            // Use data directly from message document
                            senderName = messageData.senderName || messageData.fromName || 'Unknown Sender';
                            senderRole = messageData.senderRole || '';
                            senderAvatarUrl = messageData.senderAvatarUrl || messageData.fromAvatar || '';
                            senderEmail = messageData.senderEmail || messageData.fromEmail || '';
                        }

                        // Determine category
                        let category: "academic" | "administrative" | "announcement" | "personal" = "personal";
                        if (messageData.category) {
                            const cat = messageData.category.toLowerCase();
                            if (cat.includes('academic') || cat.includes('course') || cat.includes('grade') || cat.includes('exam')) {
                                category = "academic";
                            } else if (cat.includes('admin') || cat.includes('administrative') || cat.includes('registration') || cat.includes('finance') || cat.includes('fee')) {
                                category = "administrative";
                            } else if (cat.includes('announcement') || cat.includes('news') || cat.includes('event') || cat.includes('notice')) {
                                category = "announcement";
                            } else {
                                category = "personal";
                            }
                        } else if (senderRole?.toLowerCase().includes('instructor') || senderRole?.toLowerCase().includes('teacher') || senderRole?.toLowerCase().includes('professor')) {
                            category = "academic";
                        } else if (senderRole?.toLowerCase().includes('admin')) {
                            category = "administrative";
                        } else if (messageData.subject?.toLowerCase().includes('announcement') || messageData.subject?.toLowerCase().includes('notice')) {
                            category = "announcement";
                        }

                        // Determine priority
                        let priority: "high" | "normal" | "low" = "normal";
                        if (messageData.priority) {
                            const pri = messageData.priority.toLowerCase();
                            if (pri.includes('high') || pri.includes('urgent') || pri.includes('important')) {
                                priority = "high";
                            } else if (pri.includes('low') || pri.includes('non-urgent')) {
                                priority = "low";
                            } else {
                                priority = "normal";
                            }
                        }

                        // Parse timestamp
                        const timestamp = parseFirestoreTimestamp(
                            messageData.timestamp || messageData.createdAt || messageData.date
                        );

                        const message: Message = {
                            id: messageId,
                            senderId: senderId || '',
                            senderName,
                            senderEmail,
                            senderRole,
                            senderAvatarUrl,
                            recipientId: studentId,
                            subject: messageData.subject || messageData.title || 'No Subject',
                            body: messageData.body || messageData.content || messageData.message || '',
                            timestamp: timestamp,
                            isRead: messageData.isRead || messageData.read || messageData.seen || false,
                            priority,
                            category,
                            attachments: messageData.attachments || messageData.files || messageData.attachedFiles || []
                        };

                        messages.push(message);
                    }
                    break; // Break after finding messages in this collection
                }
            } catch (error) {
                console.log(`[MESSAGES API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // Calculate unread count
        const unreadCount = messages.filter(msg => !msg.isRead).length;
        
        console.log(`[MESSAGES API] Returning ${messages.length} messages (${unreadCount} unread)`);

        return NextResponse.json({
            messages: messages,
            total: messages.length,
            unreadCount: unreadCount,
            timestamp: new Date().toISOString(),
            message: foundMessages ? 'Messages retrieved successfully' : 'No messages found'
        });

    } catch (error: unknown) {
        console.error('[MESSAGES API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            messages: [],
            total: 0,
            unreadCount: 0,
            message: 'Failed to retrieve messages'
        }, { status: 500 });
    }
}