import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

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
    attachments?: { name: string; url: string; size: string }[];
}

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
    attachedFiles?: (string | Attachment)[];
}

interface Attachment {
    name?: string;
    filename?: string;
    url?: string;
    path?: string;
    size?: string;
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

interface Params {
    params: Promise<{ id: string }>;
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
        console.log(`[MESSAGE DETAIL API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET(request: Request, { params }: Params) {
    try {
        const { id: messageId } = await params;
        console.log(`[MESSAGE DETAIL API] Getting message with ID: ${messageId}`);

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
            console.log('[MESSAGE DETAIL API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[MESSAGE DETAIL API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[MESSAGE DETAIL API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Find student ID using userId
        console.log(`[MESSAGE DETAIL API] Looking for student with userId: ${userId}`);
        const studentQuery = await db.collection('students')
            .where('userId', '==', userId)
            .limit(1)
            .get();

        let studentId = userId;

        if (studentQuery.empty) {
            console.log(`[MESSAGE DETAIL API] No student found for userId: ${userId}, using user ID`);
            
            // Check if user has student role
            try {
                const userDoc = await db.collection('users').doc(userId).get();
                if (userDoc.exists) {
                    const userData = userDoc.data() as UserDocument;
                    if (userData?.role !== 'student') {
                        console.log(`[MESSAGE DETAIL API] User role is not student: ${userData?.role}`);
                        return NextResponse.json(
                            { 
                                message: null,
                                error: 'User is not a student'
                            }, 
                            { status: 403 }
                        );
                    }
                }
            } catch (userError) {
                console.error('[MESSAGE DETAIL API] Error checking user document:', userError);
            }
        } else {
            const studentDoc = studentQuery.docs[0];
            studentId = studentDoc.id;
            console.log(`[MESSAGE DETAIL API] Found student ID: ${studentId}`);
        }

        // Try to find the message in different collections
        const messageCollections = [
            'messages',
            'communications',
            'announcements',
            'student_messages',
            'conversations',
            'notifications'
        ];

        let foundMessage: FirestoreMessageData | null = null;
        let collectionFound = '';

        for (const collectionName of messageCollections) {
            try {
                const messageDoc = await db.collection(collectionName).doc(messageId).get();
                
                if (messageDoc.exists) {
                    const messageData = messageDoc.data() as FirestoreMessageData;
                    
                    // Check if this message belongs to the student
                    const recipientId = messageData?.recipientId || messageData?.userId;
                    if (recipientId === studentId || recipientId === userId) {
                        foundMessage = messageData;
                        collectionFound = collectionName;
                        console.log(`[MESSAGE DETAIL API] Found message in ${collectionName}`);
                        
                        // Mark as read if not already
                        if (!messageData.isRead && !messageData.read) {
                            try {
                                await db.collection(collectionName).doc(messageId).update({
                                    isRead: true,
                                    read: true,
                                    readAt: new Date()
                                });
                                console.log(`[MESSAGE DETAIL API] Marked message as read`);
                            } catch (updateError) {
                                console.log(`[MESSAGE DETAIL API] Could not mark as read:`, updateError);
                            }
                        }
                        break;
                    } else {
                        console.log(`[MESSAGE DETAIL API] Message found but recipient mismatch`);
                    }
                }
            } catch (error) {
                console.log(`[MESSAGE DETAIL API] Collection ${collectionName} error:`, error);
                continue;
            }
        }

        if (!foundMessage) {
            console.log(`[MESSAGE DETAIL API] Message not found: ${messageId}`);
            return NextResponse.json(
                { 
                    message: null,
                    error: 'Message not found'
                }, 
                { status: 404 }
            );
        }

        // Get sender information
        let senderName = foundMessage.senderName || 'Unknown Sender';
        let senderRole = foundMessage.senderRole || '';
        let senderAvatarUrl = foundMessage.senderAvatarUrl || '';
        let senderEmail = foundMessage.senderEmail || '';

        const senderId = foundMessage.senderId || foundMessage.fromUserId;
        if (senderId && !foundMessage.senderName) {
            try {
                const senderUserDoc = await db.collection('users').doc(senderId).get();
                if (senderUserDoc.exists) {
                    const senderUserData = senderUserDoc.data() as UserDocument;
                    senderName = senderUserData?.fullName || 'Unknown Sender';
                    senderEmail = senderUserData?.email || '';
                    senderAvatarUrl = senderUserData?.profileImage || '';
                    
                    // Get role-specific information
                    if (senderUserData?.role === 'teacher' || senderUserData?.role === 'instructor') {
                        senderRole = 'Instructor';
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
                            console.log(`[MESSAGE DETAIL API] Could not fetch teacher details:`, error);
                        }
                    } else if (senderUserData?.role === 'admin') {
                        senderRole = 'Administration';
                    } else if (senderUserData?.role === 'staff') {
                        senderRole = 'University Staff';
                    }
                }
            } catch (error) {
                console.log(`[MESSAGE DETAIL API] Error fetching sender details:`, error);
            }
        }

        // Determine category
        let category: "academic" | "administrative" | "announcement" | "personal" = "personal";
        if (foundMessage.category) {
            const cat = foundMessage.category.toLowerCase();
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
        } else if (foundMessage.subject?.toLowerCase().includes('announcement') || foundMessage.subject?.toLowerCase().includes('notice')) {
            category = "announcement";
        }

        // Determine priority
        let priority: "high" | "normal" | "low" = "normal";
        if (foundMessage.priority) {
            const pri = foundMessage.priority.toLowerCase();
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
            foundMessage.timestamp || foundMessage.createdAt || foundMessage.date
        );

        // Process attachments
        const attachments = foundMessage.attachments || foundMessage.files || foundMessage.attachedFiles || [];
        const processedAttachments = attachments.map((att: string | Attachment, index: number) => {
            if (typeof att === 'string') {
                return {
                    name: `attachment-${index + 1}.${att.split('.').pop() || 'file'}`,
                    url: att,
                    size: 'Unknown size'
                };
            }
            return {
                name: att.name || att.filename || `attachment-${index + 1}`,
                url: att.url || att.path || '#',
                size: att.size || 'Unknown size'
            };
        });

        const message: Message = {
            id: messageId,
            senderId: senderId || '',
            senderName,
            senderEmail,
            senderRole,
            senderAvatarUrl,
            recipientId: studentId,
            subject: foundMessage.subject || foundMessage.title || 'No Subject',
            body: foundMessage.body || foundMessage.content || foundMessage.message || '',
            timestamp: timestamp,
            isRead: foundMessage.isRead || foundMessage.read || foundMessage.seen || false,
            priority,
            category,
            attachments: processedAttachments
        };

        console.log(`[MESSAGE DETAIL API] Returning message details`);

        return NextResponse.json({
            message: message,
            timestamp: new Date().toISOString(),
            messageInfo: `Retrieved from ${collectionFound}`
        });

    } catch (error: unknown) {
        console.error('[MESSAGE DETAIL API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            message: null,
            messageInfo: 'Failed to retrieve message details'
        }, { status: 500 });
    }
}