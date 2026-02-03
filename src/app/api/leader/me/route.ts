import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value || 
                cookieStore.get('session')?.value || 
                cookieStore.get('__session')?.value;

    if (!token) {
      console.log('[LEADERS/ME API] No token found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
      const decodedToken = await auth.verifyIdToken(token);
      const userId = decodedToken.uid;
      
      console.log(`[LEADERS/ME API] User ID: ${userId}`);
      
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        console.log(`[LEADERS/ME API] User not found: ${userId}`);
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      
      const userData = userDoc.data();
      
      // Get leader-specific data
      const leaderDoc = await db.collection('leaders').doc(userId).get();
      const leaderData = leaderDoc.exists ? leaderDoc.data() : {};
      
      // Get team members count
      let managedStudents = 0;
      try {
        const teamMembersSnapshot = await db.collection('students')
          .where('leaderId', '==', userId)
          .get();
        managedStudents = teamMembersSnapshot.size;
      } catch (error) {
        console.log('Could not fetch team members count:', error);
        managedStudents = leaderData?.managedStudents || 12;
      }

      const leaderProfile = {
        id: userId,
        leaderId: leaderData?.leaderId || `LDR-${userId.slice(0, 6)}`,
        fullName: userData?.fullName || userData?.name || 'Leader',
        email: userData?.email || '',
        role: userData?.role || 'leader',
        position: leaderData?.position || 'Team Leader',
        department: leaderData?.department || 'Leadership',
        managedStudents,
        leadershipScore: leaderData?.leadershipScore || 85,
        joinDate: leaderData?.joinDate || userData?.createdAt || new Date().toISOString().split('T')[0],
        status: leaderData?.status || 'active',
        profilePicture: userData?.profilePicture || userData?.photoURL || '',
        // Additional stats
        currentProjects: leaderData?.currentProjects || 3,
        teamPerformance: leaderData?.teamPerformance || 92,
        upcomingEvents: leaderData?.upcomingEvents || 2
      };

      console.log(`[LEADERS/ME API] Returning profile for: ${leaderProfile.fullName}`);

      return NextResponse.json({
        success: true,
        leader: leaderProfile
      });
      
    } catch (error) {
      console.error('[LEADERS/ME API] Token verification error:', error);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  } catch (error) {
    console.error('[LEADERS/ME API] Server error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}