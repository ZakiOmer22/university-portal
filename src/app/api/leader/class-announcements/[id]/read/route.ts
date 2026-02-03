import { NextRequest, NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const announcementId = params.id;
    
    if (!announcementId || announcementId.trim() === '') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid announcement ID'
      }, { status: 400 });
    }

    console.log(`[ANNOUNCEMENT READ API] Marking as read: ${announcementId}`);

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
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized' 
      }, { status: 401 });
    }

    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    } catch (authError) {
      console.error('[ANNOUNCEMENT READ API] Token verification failed:', authError);
      return NextResponse.json({ 
        success: false,
        error: 'Invalid or expired token' 
      }, { status: 401 });
    }

    // Check if already marked as read
    const existingRead = await db.collection('announcement_reads')
      .where('announcementId', '==', announcementId)
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (existingRead.empty) {
      // Mark as read
      await db.collection('announcement_reads').add({
        announcementId,
        userId,
        readAt: new Date()
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Announcement marked as read'
    });

  } catch (error: unknown) {
    console.error('[ANNOUNCEMENT READ API] Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to mark as read',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const announcementId = params.id;
    
    if (!announcementId || announcementId.trim() === '') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid announcement ID'
      }, { status: 400 });
    }

    console.log(`[ANNOUNCEMENT READ API] Marking as unread: ${announcementId}`);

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
      return NextResponse.json({ 
        success: false,
        error: 'Unauthorized' 
      }, { status: 401 });
    }

    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    } catch (authError) {
      console.error('[ANNOUNCEMENT READ API] Token verification failed:', authError);
      return NextResponse.json({ 
        success: false,
        error: 'Invalid or expired token' 
      }, { status: 401 });
    }

    // Find and delete the read record
    const readRecord = await db.collection('announcement_reads')
      .where('announcementId', '==', announcementId)
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (!readRecord.empty) {
      await db.collection('announcement_reads').doc(readRecord.docs[0].id).delete();
    }

    return NextResponse.json({
      success: true,
      message: 'Announcement marked as unread'
    });

  } catch (error: unknown) {
    console.error('[ANNOUNCEMENT READ API] Error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to mark as unread',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}