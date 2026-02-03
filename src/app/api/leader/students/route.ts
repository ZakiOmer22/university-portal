import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    console.log('[STUDENTS API] Starting students fetch...');

    // Get auth token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;
    
    if (!token) {
      console.log('[STUDENTS API] No auth token found');
      return NextResponse.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, { status: 401 });
    }

    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
      console.log(`[STUDENTS API] User ID: ${userId}`);
    } catch (error) {
      console.error('[STUDENTS API] Token verification failed:', error);
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid or expired token' 
      }, { status: 401 });
    }

    // Check if user has leader role
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (!userDoc.exists) {
      return NextResponse.json({ 
        success: false, 
        error: 'User profile not found' 
      }, { status: 404 });
    }

    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ 
        success: false, 
        error: 'Forbidden - Leader access required' 
      }, { status: 403 });
    }

    // Fetch students
    const studentsSnapshot = await db.collection('users')
      .where('role', 'array-contains', 'student')
      .get();

    if (studentsSnapshot.empty) {
      return NextResponse.json({
        success: true,
        students: [],
        count: 0,
        message: 'No students found'
      });
    }

    const students = studentsSnapshot.docs.map(doc => {
      const data = doc.data();
      const studentId = doc.id;
      
      return {
        id: studentId,
        uid: studentId,
        fullName: data?.fullName || data?.name || data?.displayName || 'Student',
        email: data?.email || '',
        studentId: data?.studentId || data?.studentNumber || data?.enrollmentNumber || 'N/A',
        profilePicture: data?.profilePicture || data?.photoURL || data?.avatar || '',
        photoURL: data?.photoURL || data?.profilePicture || data?.avatar || '',
        skills: Array.isArray(data?.skills) ? data.skills : 
                data?.major ? [data.major] : 
                data?.department ? [data.department] : [],
        major: data?.major || data?.fieldOfStudy || '',
        department: data?.department || data?.faculty || '',
        grade: data?.grade || data?.averageGrade || 0,
        averageGrade: data?.averageGrade || data?.grade || 0,
        attendance: data?.attendance || data?.attendancePercentage || 0,
        attendancePercentage: data?.attendancePercentage || data?.attendance || 0,
        leadershipScore: data?.leadershipScore || 0
      };
    });

    return NextResponse.json({
      success: true,
      students: students,
      count: students.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('[STUDENTS API] Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Internal server error'
    }, { status: 500 });
  }
}