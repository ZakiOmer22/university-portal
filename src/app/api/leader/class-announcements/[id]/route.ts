import { NextRequest, NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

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
    console.log('Error parsing timestamp:', error);
    return new Date().toISOString();
  }
}

interface RelatedAnnouncement {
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
  isPinned?: boolean;
  views?: number;
  createdAt: string;
  updatedAt: string;
}

// IMPORTANT: Add this for dynamic routes
export const dynamic = 'force-dynamic';

// For Next.js 15, params is a Promise
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // In Next.js 15, params is a Promise, so we need to await it
    const { id: announcementId } = await params;
    
    console.log(`[ANNOUNCEMENT DETAIL API] Fetching announcement: ${announcementId}`);
    
    if (!announcementId || announcementId.trim() === '') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid announcement ID',
        details: `ID received: "${announcementId}"`
      }, { status: 400 });
    }

    // Get token from cookies
    const cookieStore = await cookies();
    let token = cookieStore.get('auth-token')?.value || 
                cookieStore.get('session')?.value || 
                cookieStore.get('__session')?.value;

    // Also check Authorization header
    const authHeader = request.headers.get('authorization');
    if (!token && authHeader) {
      token = authHeader.replace('Bearer ', '');
    }

    if (!token) {
      console.log('[ANNOUNCEMENT DETAIL API] No token found');
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized' 
      }, { status: 401 });
    }

    // Verify token and get user ID
    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
      console.log(`[ANNOUNCEMENT DETAIL API] User ID: ${userId}`);
    } catch (authError) {
      console.error('[ANNOUNCEMENT DETAIL API] Token verification failed:', authError);
      return NextResponse.json({ 
        success: false,
        error: 'Invalid or expired token' 
      }, { status: 401 });
    }

    // Get user info
    let userData;
    try {
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        return NextResponse.json({ 
          success: false,
          error: 'User not found' 
        }, { status: 404 });
      }
      userData = userDoc.data();
    } catch (userError) {
      console.error('[ANNOUNCEMENT DETAIL API] User fetch error:', userError);
      return NextResponse.json({ 
        success: false,
        error: 'Failed to fetch user data' 
      }, { status: 500 });
    }

    const isLeader = userData?.role === 'leader' || userData?.roles?.includes('leader');
    if (!isLeader) {
      return NextResponse.json({ 
        success: false,
        error: 'Access denied. Leader role required.' 
      }, { status: 403 });
    }

    // Get announcement
    let announcementDoc;
    try {
      announcementDoc = await db.collection('announcements').doc(announcementId).get();
    } catch (firestoreError) {
      console.error('[ANNOUNCEMENT DETAIL API] Firestore error:', firestoreError);
      return NextResponse.json({ 
        success: false,
        error: 'Failed to fetch announcement from database',
        details: firestoreError instanceof Error ? firestoreError.message : 'Unknown Firestore error'
      }, { status: 500 });
    }
    
    if (!announcementDoc.exists) {
      console.log(`[ANNOUNCEMENT DETAIL API] Announcement ${announcementId} not found`);
      return NextResponse.json({ 
        success: false,
        error: 'Announcement not found'
      }, { status: 404 });
    }

    const data = announcementDoc.data();
    
    // Check if announcement is for leaders
    const targetAudience = Array.isArray(data?.targetAudience) ? data.targetAudience : [];
    const isForLeaders = targetAudience.includes('leaders') || 
                       targetAudience.includes('all') ||
                       data?.authorId === userId || 
                       targetAudience.length === 0;

    if (!isForLeaders) {
      return NextResponse.json({ 
        success: false,
        error: 'Access denied. This announcement is not for leaders.' 
      }, { status: 403 });
    }

    // Parse dates
    const createdAt = parseFirestoreTimestamp(data?.createdAt);
    const updatedAt = parseFirestoreTimestamp(data?.updatedAt || data?.createdAt);

    // Determine category
    let category: 'General' | 'Academic' | 'Events' | 'Urgent' = 'General';
    const cat = data?.category || '';
    if (cat === 'Academic' || cat === 'Events' || cat === 'Urgent') {
      category = cat;
    }

    // Determine priority
    let priority: 'low' | 'medium' | 'high' = 'medium';
    const pri = data?.priority || '';
    if (pri === 'low' || pri === 'high') {
      priority = pri;
    }

    // Get author info
    let authorName = data?.authorName || data?.author || 'Unknown';
    if (data?.authorId && data.authorId !== userId) {
      try {
        const authorDoc = await db.collection('users').doc(data.authorId).get();
        if (authorDoc.exists) {
          const authorData = authorDoc.data();
          authorName = authorData?.fullName || data?.authorName || data?.author || 'Unknown';
        }
      } catch (error) {
        console.log('Could not fetch author info:', error);
      }
    }

    // Check read status
    let isRead = false;
    try {
      const readStatusDoc = await db.collection('announcement_reads')
        .where('announcementId', '==', announcementId)
        .where('userId', '==', userId)
        .limit(1)
        .get();
      
      if (!readStatusDoc.empty) {
        isRead = true;
      }
    } catch (error) {
      console.log('Could not check read status:', error);
    }

    // Increment view count
    try {
      const currentViews = data?.views || 0;
      await db.collection('announcements').doc(announcementId).update({
        views: currentViews + 1,
        updatedAt: new Date()
      });
    } catch (error) {
      console.log('Could not update view count:', error);
    }

    const announcement = {
      id: announcementId,
      title: data?.title || 'Untitled Announcement',
      content: data?.content || data?.message || '',
      category,
      priority,
      authorId: data?.authorId || userId,
      authorName,
      targetAudience,
      attachments: Array.isArray(data?.attachments) ? data.attachments : [],
      isPublished: data?.isPublished !== false,
      isPinned: data?.isPinned || false,
      views: (data?.views || 0) + 1,
      createdAt,
      updatedAt
    };

    // Get related announcements (same category, limit 3)
    const relatedAnnouncements: RelatedAnnouncement[] = [];
    try {
      const relatedQuery = await db.collection('announcements')
        .where('category', '==', category)
        .where('isPublished', '==', true)
        .limit(5)
        .get();
      
      for (const doc of relatedQuery.docs) {
        if (doc.id === announcementId) continue;
        
        const relatedData = doc.data();
        const relatedTargetAudience = Array.isArray(relatedData.targetAudience) ? relatedData.targetAudience : [];
        const isRelatedForLeaders = relatedTargetAudience.includes('leaders') || 
                                  relatedTargetAudience.includes('all') ||
                                  relatedData.authorId === userId;
        
        if (isRelatedForLeaders && relatedAnnouncements.length < 3) {
          const relatedCreatedAt = parseFirestoreTimestamp(relatedData.createdAt);
          const relatedAuthorName = relatedData.authorName || relatedData.author || 'Unknown';
          
          relatedAnnouncements.push({
            id: doc.id,
            title: relatedData.title || 'Untitled',
            content: relatedData.content || '',
            category: (relatedData.category === 'Academic' || relatedData.category === 'Events' || relatedData.category === 'Urgent') 
              ? relatedData.category 
              : 'General',
            priority: (relatedData.priority === 'low' || relatedData.priority === 'high') 
              ? relatedData.priority 
              : 'medium',
            authorId: relatedData.authorId || '',
            authorName: relatedAuthorName,
            targetAudience: relatedTargetAudience,
            attachments: Array.isArray(relatedData.attachments) ? relatedData.attachments : [],
            isPublished: relatedData.isPublished !== false,
            isPinned: relatedData.isPinned || false,
            views: relatedData.views || 0,
            createdAt: relatedCreatedAt,
            updatedAt: parseFirestoreTimestamp(relatedData.updatedAt || relatedData.createdAt)
          });
        }
      }
    } catch (error) {
      console.log('Could not fetch related announcements:', error);
    }

    return NextResponse.json({
      success: true,
      data: {
        announcement: {
          ...announcement,
          isRead,
          author: authorName,
          date: createdAt
        },
        relatedAnnouncements
      }
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[ANNOUNCEMENT DETAIL API] Error:', errorMessage);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch announcement',
      details: errorMessage
    }, { status: 500 });
  }
}