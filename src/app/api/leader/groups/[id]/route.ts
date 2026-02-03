import { NextRequest, NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const groupId = params.id;
    
    if (!groupId || groupId.trim() === '') {
      return NextResponse.json({ 
        success: false,
        error: 'Invalid group ID'
      }, { status: 400 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Check if user is a leader
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if group exists and belongs to this leader
    const groupDoc = await db.collection('groups').doc(groupId).get();
    
    if (!groupDoc.exists) {
      return NextResponse.json({ 
        success: false,
        error: 'Group not found' 
      }, { status: 404 });
    }

    const groupData = groupDoc.data();
    
    if (groupData?.leaderId !== userId) {
      return NextResponse.json({ 
        success: false,
        error: 'You do not have permission to delete this group' 
      }, { status: 403 });
    }

    // Delete the group
    await db.collection('groups').doc(groupId).delete();

    return NextResponse.json({
      success: true,
      message: 'Group deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting group:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to delete group' 
    }, { status: 500 });
  }
}