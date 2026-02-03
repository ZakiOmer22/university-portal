import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface FirestoreTimestamp {
    toDate: () => Date;
    seconds: number;
    nanoseconds: number;
}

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

interface AnnouncementData {
    id: string;
    title: string;
    content: string;
    category: 'General' | 'Academic' | 'Events' | 'Urgent';
    priority: 'low' | 'medium' | 'high';
    authorId: string;
    authorName: string;
    targetAudience: string[];
    attachments: string[];
    isPublished: boolean;
    createdAt: string;
    updatedAt: string;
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
        console.log(`Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET() {
    try {
        console.log('[LEADER ANNOUNCEMENTS] Starting request');

        // Get token from headers or cookies
        const headersList = await headers();
        const authHeader = headersList.get('authorization');
        let token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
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
            console.log('[LEADER ANNOUNCEMENTS] No token found');
            return NextResponse.json({ 
                announcements: [],
                statistics: {
                    total: 0,
                    unread: 0,
                    urgent: 0,
                    thisMonth: 0,
                    leaderName: 'Leader'
                }
            });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[LEADER ANNOUNCEMENTS] User ID: ${userId}`);
        } catch (error) {
            console.error('[LEADER ANNOUNCEMENTS] Token verification failed:', error);
            return NextResponse.json({ 
                announcements: [],
                statistics: {
                    total: 0,
                    unread: 0,
                    urgent: 0,
                    thisMonth: 0,
                    leaderName: 'Leader'
                }
            });
        }

        // Get user info
        console.log(`[LEADER ANNOUNCEMENTS] Getting user info`);
        let userRole = 'leader';
        let leaderName = 'Leader';
        
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (userDoc.exists) {
                const userData = userDoc.data();
                userRole = userData?.role || 'leader';
                leaderName = userData?.fullName || 'Leader';
                console.log(`[LEADER ANNOUNCEMENTS] User role: ${userRole}, Name: ${leaderName}`);
                
                // Check if user is actually a leader
                const isLeader = userRole === 'leader' || userData?.roles?.includes('leader');
                if (!isLeader) {
                    console.log(`[LEADER ANNOUNCEMENTS] User is not a leader, role: ${userRole}`);
                    return NextResponse.json({ 
                        announcements: [],
                        statistics: {
                            total: 0,
                            unread: 0,
                            urgent: 0,
                            thisMonth: 0,
                            leaderName
                        }
                    });
                }
            } else {
                console.log(`[LEADER ANNOUNCEMENTS] User document not found`);
                return NextResponse.json({ 
                    announcements: [],
                    statistics: {
                        total: 0,
                        unread: 0,
                        urgent: 0,
                        thisMonth: 0,
                        leaderName
                    }
                });
            }
        } catch (userError) {
            console.error('[LEADER ANNOUNCEMENTS] Error checking user document:', userError);
            return NextResponse.json({ 
                announcements: [],
                statistics: {
                    total: 0,
                    unread: 0,
                    urgent: 0,
                    thisMonth: 0,
                    leaderName
                }
            });
        }

        console.log('[LEADER ANNOUNCEMENTS] Fetching announcements...');

        const announcements: AnnouncementData[] = [];
        
        try {
            // Try to fetch announcements from the announcements collection
            let announcementsQuery;
            
            try {
                // First, try to get announcements for leaders
                announcementsQuery = await db.collection('announcements')
                    .where('isPublished', '==', true)
                    .orderBy('createdAt', 'desc')
                    .limit(100)
                    .get();
                    
                console.log(`[LEADER ANNOUNCEMENTS] Found ${announcementsQuery.size} total announcements`);
            } catch (orderError) {
                console.log('[LEADER ANNOUNCEMENTS] Could not order by createdAt, trying without order');
                // Try without ordering
                announcementsQuery = await db.collection('announcements')
                    .where('isPublished', '==', true)
                    .limit(100)
                    .get();
            }

            if (announcementsQuery && !announcementsQuery.empty) {
                const now = new Date();
                const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                
                for (const announcementDoc of announcementsQuery.docs) {
                    const data = announcementDoc.data();
                    const announcementId = announcementDoc.id;

                    // Check target audience
                    const targetAudience = Array.isArray(data.targetAudience) ? data.targetAudience : [];
                    const isForLeaders = targetAudience.includes('leaders') || 
                                       targetAudience.includes('all') ||
                                       data.authorId === userId || 
                                       targetAudience.length === 0; // If no audience specified, show to all
                    
                    if (!isForLeaders) {
                        continue;
                    }

                    // Check if published
                    if (data.isPublished === false) {
                        continue;
                    }

                    // Parse dates
                    const createdAt = parseFirestoreTimestamp(data.createdAt);
                    const updatedAt = parseFirestoreTimestamp(data.updatedAt || data.createdAt);
                    const createdDate = new Date(createdAt);

                    // Determine category
                    let category: 'General' | 'Academic' | 'Events' | 'Urgent' = 'General';
                    const cat = data.category || '';
                    if (cat === 'Academic' || cat === 'Events' || cat === 'Urgent') {
                        category = cat;
                    }

                    // Determine priority
                    let priority: 'low' | 'medium' | 'high' = 'medium';
                    const pri = data.priority || '';
                    if (pri === 'low' || pri === 'high') {
                        priority = pri;
                    }

                    // Get author name
                    let authorName = data.authorName || data.author || 'Unknown';
                    
                    // If authorId exists and is not the current user, try to get author info
                    if (data.authorId && data.authorId !== userId) {
                        try {
                            const authorDoc = await db.collection('users').doc(data.authorId).get();
                            if (authorDoc.exists) {
                                const authorData = authorDoc.data();
                                authorName = authorData?.fullName || data.authorName || data.author || 'Unknown';
                            }
                        } catch (error) {
                            // Use existing name if can't fetch
                        }
                    }

                    announcements.push({
                        id: announcementId,
                        title: data.title || 'Untitled Announcement',
                        content: data.content || data.message || '',
                        category,
                        priority,
                        authorId: data.authorId || userId,
                        authorName,
                        targetAudience,
                        attachments: Array.isArray(data.attachments) ? data.attachments : [],
                        isPublished: data.isPublished !== false,
                        createdAt,
                        updatedAt,
                    });
                }
            } else {
                console.log('[LEADER ANNOUNCEMENTS] No announcements found in collection');
            }
        } catch (error) {
            console.error('[LEADER ANNOUNCEMENTS] Error fetching announcements:', error);
            // Continue with empty announcements array
        }

        console.log(`[LEADER ANNOUNCEMENTS] Processed ${announcements.length} announcements`);

        // Get read status for announcements
        const readStatus = new Map<string, boolean>();
        try {
            const readStatusSnapshot = await db.collection('announcement_reads')
                .where('userId', '==', userId)
                .limit(100)
                .get();
            
            readStatusSnapshot.docs.forEach(doc => {
                const data = doc.data();
                if (data.announcementId) {
                    readStatus.set(data.announcementId, true);
                }
            });
            console.log(`[LEADER ANNOUNCEMENTS] Found ${readStatus.size} read announcements`);
        } catch (error) {
            console.log('[LEADER ANNOUNCEMENTS] Could not fetch read status:', error);
        }

        // Calculate statistics
        const total = announcements.length;
        const unread = announcements.filter(a => !readStatus.has(a.id)).length;
        const urgent = announcements.filter(a => a.priority === 'high').length;
        const thisMonth = announcements.filter(a => {
            const created = new Date(a.createdAt);
            const oneMonthAgo = new Date(new Date().getTime() - 30 * 24 * 60 * 60 * 1000);
            return created >= oneMonthAgo;
        }).length;

        // Format response
        const responseAnnouncements = announcements.map(ann => ({
            id: ann.id,
            title: ann.title,
            content: ann.content,
            category: ann.category,
            priority: ann.priority,
            author: ann.authorName,
            authorId: ann.authorId,
            authorName: ann.authorName,
            date: ann.createdAt,
            createdAt: ann.createdAt,
            updatedAt: ann.updatedAt,
            attachments: ann.attachments.length,
            isRead: readStatus.has(ann.id)
        }));

        console.log(`[LEADER ANNOUNCEMENTS] Returning ${total} announcements (${unread} unread)`);

        return NextResponse.json({
            success: true,
            data: {
                announcements: responseAnnouncements,
                statistics: {
                    total,
                    unread,
                    urgent,
                    thisMonth,
                    leaderName
                }
            },
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('[LEADER ANNOUNCEMENTS] Unhandled error:', error);
        
        return NextResponse.json({
            success: true,
            data: {
                announcements: [],
                statistics: {
                    total: 0,
                    unread: 0,
                    urgent: 0,
                    thisMonth: 0,
                    leaderName: 'Leader'
                }
            },
            timestamp: new Date().toISOString()
        });
    }
}

export async function POST(request: Request) {
    try {
        console.log('[LEADER ANNOUNCEMENTS] Creating announcement');

        // Get token
        const headersList = await headers();
        const authHeader = request.headers.get('authorization');
        let token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
            const cookieHeader = request.headers.get('cookie');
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
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token
        const decodedToken = await auth.verifyIdToken(token);
        const userId = decodedToken.uid;

        // Get user info
        const userDoc = await db.collection('users').doc(userId).get();
        if (!userDoc.exists) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const userData = userDoc.data();
        const isLeader = userData?.role === 'leader' || userData?.roles?.includes('leader');
        if (!isLeader) {
            return NextResponse.json({ error: 'Access denied' }, { status: 403 });
        }

        // Parse request body
        const body = await request.json();
        const { 
            title, 
            content, 
            category = 'General', 
            priority = 'medium', 
            targetAudience = ['leaders', 'students'],
            attachments = [] 
        } = body;

        if (!title?.trim() || !content?.trim()) {
            return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
        }

        const leaderName = userData?.fullName || 'Leader';

        // Validate and prepare announcement data
        const announcementData = {
            title: title.trim(),
            content: content.trim(),
            category: ['General', 'Academic', 'Events', 'Urgent'].includes(category) ? category : 'General',
            priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
            authorId: userId,
            authorName: leaderName,
            targetAudience: Array.isArray(targetAudience) ? targetAudience : ['leaders', 'students'],
            attachments: Array.isArray(attachments) ? attachments : [],
            isPublished: true,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        // Create announcement in Firestore
        const announcementRef = await db.collection('announcements').add(announcementData);
        
        console.log(`[LEADER ANNOUNCEMENTS] Announcement created: ${announcementRef.id}`);

        return NextResponse.json({
            success: true,
            data: {
                id: announcementRef.id,
                ...announcementData,
                createdAt: announcementData.createdAt.toISOString(),
                updatedAt: announcementData.updatedAt.toISOString()
            }
        });

    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('[LEADER ANNOUNCEMENTS] Create error:', errorMessage);
        
        return NextResponse.json({ 
            success: false,
            error: 'Failed to create announcement' 
        }, { status: 500 });
    }
}