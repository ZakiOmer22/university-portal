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

// Attachment interface
interface AttachmentData {
    name?: string;
    filename?: string;
    url?: string;
    path?: string;
    size?: string | number;
    fileSize?: string | number;
}

interface Announcement {
    id: string;
    title: string;
    content: string;
    date: string;
    authorId: string;
    authorName: string;
    authorRole?: string;
    authorEmail?: string;
    authorAvatar?: string;
    category: "General" | "Academic" | "Events" | "Emergency" | "Campus";
    priority: "high" | "normal" | "low";
    isRead: boolean;
    tags?: string[];
    attachments?: { name: string; url: string; size: string }[];
    expiresAt?: string;
    publishedDate?: string;
    lastUpdated?: string;
    views?: number;
    department?: string;
    targetAudience?: string[];
    relatedAnnouncements?: string[];
}

interface FirestoreAnnouncementData {
    title?: string;
    content?: string;
    body?: string;
    message?: string;
    description?: string;
    date?: FirestoreTimestamp | string | Date;
    timestamp?: FirestoreTimestamp | string | Date;
    createdAt?: FirestoreTimestamp | string | Date;
    updatedAt?: FirestoreTimestamp | string | Date;
    publishedAt?: FirestoreTimestamp | string | Date;
    authorId?: string;
    createdBy?: string;
    authorName?: string;
    authorRole?: string;
    authorEmail?: string;
    authorAvatar?: string;
    category?: string;
    priority?: string;
    isActive?: boolean;
    published?: boolean;
    audience?: string;
    department?: string;
    targetAudience?: string[];
    specificCourses?: string[];
    tags?: string[];
    keywords?: string[];
    attachments?: (string | AttachmentData)[];
    files?: (string | AttachmentData)[];
    attachedFiles?: (string | AttachmentData)[];
    expiresAt?: FirestoreTimestamp | string | Date;
    status?: string;
    visibleToStudents?: boolean;
    views?: number;
    relatedAnnouncements?: string[];
}

interface UserDocument {
    fullName?: string;
    email?: string;
    profileImage?: string;
    role?: string;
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
        console.log(`[ANNOUNCEMENT DETAIL API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function isAttachmentData(value: unknown): value is AttachmentData {
    return (
        typeof value === 'object' &&
        value !== null &&
        ('name' in value || 'filename' in value || 'url' in value || 'path' in value || 'size' in value || 'fileSize' in value)
    );
}

export async function GET(request: Request, { params }: Params) {
    try {
        const { id: announcementId } = await params;
        console.log(`[ANNOUNCEMENT DETAIL API] Getting announcement with ID: ${announcementId}`);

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
            console.log('[ANNOUNCEMENT DETAIL API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[ANNOUNCEMENT DETAIL API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[ANNOUNCEMENT DETAIL API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Check if user exists and ensure they have student access
        console.log(`[ANNOUNCEMENT DETAIL API] Checking/creating user document for userId: ${userId}`);
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (!userDoc.exists) {
                // Create user document if it doesn't exist
                try {
                    const firebaseUser = await auth.getUser(userId);
                    const newUser = {
                        uid: userId,
                        email: firebaseUser.email || '',
                        fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
                        role: 'student', // Default to student
                        isApproved: true,
                        isActive: true,
                        profileImage: firebaseUser.photoURL || '',
                        createdAt: new Date(),
                        updatedAt: new Date(),
                    };
                    
                    await db.collection('users').doc(userId).set(newUser);
                    console.log(`[ANNOUNCEMENT DETAIL API] Created user document with student role`);
                } catch (createError) {
                    console.error('[ANNOUNCEMENT DETAIL API] Failed to create user document:', createError);
                }
            } else {
                // Check and update role if needed
                const userData = userDoc.data() as UserDocument;
                if (!userData.role || userData.role === '') {
                    // Update to student role if no role is set
                    await db.collection('users').doc(userId).update({
                        role: 'student',
                        updatedAt: new Date()
                    });
                    console.log(`[ANNOUNCEMENT DETAIL API] Updated user role to student`);
                }
            }
        } catch (userError) {
            console.error('[ANNOUNCEMENT DETAIL API] Error checking/updating user document:', userError);
        }

        console.log('[ANNOUNCEMENT DETAIL API] User authenticated, fetching announcement...');

        // Try to find the announcement in different collections
        const announcementCollections = [
            'announcements',
            'announcement',
            'notifications',
            'news',
            'updates',
            'student_announcements',
            'campus_announcements'
        ];

        let foundAnnouncement: FirestoreAnnouncementData | null = null;
        let collectionFound = '';

        for (const collectionName of announcementCollections) {
            try {
                const announcementDoc = await db.collection(collectionName).doc(announcementId).get();
                
                if (announcementDoc.exists) {
                    const announcementData = announcementDoc.data() as FirestoreAnnouncementData;
                    
                    // Check if announcement is accessible to students (if field exists)
                    if (announcementData.visibleToStudents === false) {
                        console.log(`[ANNOUNCEMENT DETAIL API] Announcement not visible to students: ${announcementId}`);
                        continue;
                    }
                    
                    // Check if unpublished (if field exists)
                    if (announcementData.published === false) {
                        console.log(`[ANNOUNCEMENT DETAIL API] Announcement not published: ${announcementId}`);
                        continue;
                    }
                    
                    // Check if draft or archived (if field exists)
                    if (announcementData.status === 'draft' || announcementData.status === 'archived') {
                        console.log(`[ANNOUNCEMENT DETAIL API] Announcement is ${announcementData.status}: ${announcementId}`);
                        continue;
                    }
                    
                    // Check if expired (if field exists)
                    if (announcementData.expiresAt) {
                        try {
                            const expiresAt = parseFirestoreTimestamp(announcementData.expiresAt);
                            if (new Date(expiresAt) < new Date()) {
                                console.log(`[ANNOUNCEMENT DETAIL API] Announcement expired: ${announcementId}`);
                                continue;
                            }
                        } catch (expiryError) {
                            console.log(`[ANNOUNCEMENT DETAIL API] Error checking expiry:`, expiryError);
                        }
                    }
                    
                    foundAnnouncement = announcementData;
                    collectionFound = collectionName;
                    console.log(`[ANNOUNCEMENT DETAIL API] Found announcement in ${collectionName}`);
                    
                    // Increment view count if field exists
                    if (typeof foundAnnouncement.views === 'number') {
                        try {
                            await db.collection(collectionName).doc(announcementId).update({
                                views: foundAnnouncement.views + 1,
                                updatedAt: new Date()
                            });
                            console.log(`[ANNOUNCEMENT DETAIL API] Incremented view count to ${foundAnnouncement.views + 1}`);
                        } catch (updateError) {
                            console.log(`[ANNOUNCEMENT DETAIL API] Could not update view count:`, updateError);
                        }
                    }
                    
                    break;
                }
            } catch (error) {
                console.log(`[ANNOUNCEMENT DETAIL API] Collection ${collectionName} error:`, error);
                continue;
            }
        }

        if (!foundAnnouncement) {
            console.log(`[ANNOUNCEMENT DETAIL API] Announcement not found: ${announcementId}`);
            return NextResponse.json(
                { 
                    announcement: null,
                    error: 'Announcement not found or not accessible'
                }, 
                { status: 404 }
            );
        }

        // Get author information
        let authorName = 'University Administration';
        let authorRole = 'Administration';
        let authorEmail = '';
        let authorAvatar = '';
        
        const authorId = foundAnnouncement.authorId || foundAnnouncement.createdBy;
        if (authorId) {
            try {
                const authorDoc = await db.collection('users').doc(authorId).get();
                if (authorDoc.exists) {
                    const authorData = authorDoc.data() as UserDocument;
                    authorName = authorData?.fullName || 'University Staff';
                    authorEmail = authorData?.email || '';
                    authorAvatar = authorData?.profileImage || '';
                    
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
                console.log(`[ANNOUNCEMENT DETAIL API] Error fetching author details:`, error);
            }
        } else if (foundAnnouncement.authorName) {
            authorName = foundAnnouncement.authorName;
            authorRole = foundAnnouncement.authorRole || 'Administration';
            authorEmail = foundAnnouncement.authorEmail || '';
            authorAvatar = foundAnnouncement.authorAvatar || '';
        }

        // Determine category
        let category: "General" | "Academic" | "Events" | "Emergency" | "Campus" = "General";
        if (foundAnnouncement.category) {
            const cat = foundAnnouncement.category.toLowerCase();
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
        if (foundAnnouncement.priority) {
            const pri = foundAnnouncement.priority.toLowerCase();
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

        // Check if student has read this announcement (optional - create collection if needed)
        let isRead = false;
        try {
            const readStatusDoc = await db.collection('announcement_reads')
                .where('announcementId', '==', announcementId)
                .where('studentId', '==', userId)
                .limit(1)
                .get();
            
            if (!readStatusDoc.empty) {
                isRead = true;
                console.log(`[ANNOUNCEMENT DETAIL API] Announcement already marked as read for student ${userId}`);
            } else {
                // Mark as read since they're viewing it
                try {
                    await db.collection('announcement_reads').add({
                        announcementId: announcementId,
                        studentId: userId,
                        readAt: new Date(),
                        createdAt: new Date()
                    });
                    isRead = true;
                    console.log(`[ANNOUNCEMENT DETAIL API] Marked announcement as read for student ${userId}`);
                } catch (markReadError) {
                    console.log(`[ANNOUNCEMENT DETAIL API] Could not mark as read:`, markReadError);
                    // If collection doesn't exist, we'll just continue
                }
            }
        } catch (error) {
            console.log(`[ANNOUNCEMENT DETAIL API] Could not check read status:`, error);
            // This is optional - continue without read tracking if it fails
        }

        // Parse dates
        const date = parseFirestoreTimestamp(
            foundAnnouncement.date || foundAnnouncement.createdAt || foundAnnouncement.timestamp
        );
        
        const publishedDate = parseFirestoreTimestamp(
            foundAnnouncement.publishedAt || foundAnnouncement.date || foundAnnouncement.createdAt
        );
        
        const lastUpdated = parseFirestoreTimestamp(foundAnnouncement.updatedAt);
        const expiresAt = foundAnnouncement.expiresAt ? 
            parseFirestoreTimestamp(foundAnnouncement.expiresAt) : undefined;

        // Process attachments
        const rawAttachments = foundAnnouncement.attachments || foundAnnouncement.files || foundAnnouncement.attachedFiles || [];
        const processedAttachments = rawAttachments.map((attachment, index: number) => {
            if (typeof attachment === 'string') {
                return {
                    name: `attachment-${index + 1}.${attachment.split('.').pop() || 'file'}`,
                    url: attachment,
                    size: 'Unknown size'
                };
            }
            
            if (isAttachmentData(attachment)) {
                const sizeValue = attachment.size || attachment.fileSize || 0;
                const sizeNum = typeof sizeValue === 'string' ? parseInt(sizeValue, 10) : sizeValue;
                
                return {
                    name: attachment.name || attachment.filename || `attachment-${index + 1}`,
                    url: attachment.url || attachment.path || '#',
                    size: typeof sizeNum === 'number' ? formatFileSize(sizeNum) : 'Unknown size'
                };
            }
            
            return {
                name: `attachment-${index + 1}`,
                url: '#',
                size: 'Unknown size'
            };
        });

        // Get related announcements
        let relatedAnnouncements: string[] = [];
        if (foundAnnouncement.relatedAnnouncements && foundAnnouncement.relatedAnnouncements.length > 0) {
            relatedAnnouncements = foundAnnouncement.relatedAnnouncements;
        }

        const announcement: Announcement = {
            id: announcementId,
            title: foundAnnouncement.title || 'No Title',
            content: foundAnnouncement.content || foundAnnouncement.body || foundAnnouncement.message || foundAnnouncement.description || '',
            date: date,
            authorId: authorId || '',
            authorName,
            authorRole,
            authorEmail,
            authorAvatar,
            category,
            priority,
            isRead,
            tags: foundAnnouncement.tags || foundAnnouncement.keywords || [],
            attachments: processedAttachments,
            expiresAt: expiresAt,
            publishedDate: publishedDate,
            lastUpdated: lastUpdated,
            views: (foundAnnouncement.views || 0) + 1, // Increment view for this response
            department: foundAnnouncement.department,
            targetAudience: foundAnnouncement.targetAudience,
            relatedAnnouncements: relatedAnnouncements
        };

        console.log(`[ANNOUNCEMENT DETAIL API] Returning announcement details`);

        return NextResponse.json({
            announcement: announcement,
            timestamp: new Date().toISOString(),
            message: `Retrieved from ${collectionFound}`
        });

    } catch (error: unknown) {
        console.error('[ANNOUNCEMENT DETAIL API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            announcement: null,
            message: 'Failed to retrieve announcement details'
        }, { status: 500 });
    }
}