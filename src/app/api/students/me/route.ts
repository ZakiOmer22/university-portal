import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

export async function GET() {
  try {
    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    let token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      const cookieHeader = headersList.get('cookie');
      if (cookieHeader) {
        const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
          const [name, value] = cookie.trim().split('=');
          acc[name] = decodeURIComponent(value);
          return acc;
        }, {} as Record<string, string>);
        token = cookies['auth-token'];
      }
    }
    
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    try {
      const decodedToken = await auth.verifyIdToken(token);
      const userId = decodedToken.uid;
      
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) return NextResponse.json({ error: 'User not found' }, { status: 404 });
      
      const userData = userDoc.data();
      const studentDoc = await db.collection('academics').doc('students')
        .collection(userId).doc(userId).get();
      
      const studentData = studentDoc.exists ? studentDoc.data() : {};

      const studentProfile = {
        id: userId,
        studentNumber: studentData?.studentNumber || "UOH-2025-001",
        universityId: studentData?.universityId || userId.slice(0, 8).toUpperCase(),
        fullName: userData?.fullName || userData?.name || 'Student',
        email: userData?.email || '',
        role: userData?.role || 'student',
        department: studentData?.department || 'General Science',
        enrolledCourses: studentData?.enrolledCourses || 0,
        gpa: studentData?.gpa || '0.00',
        gpaLetter: studentData?.gpaLetter || 'N/A',
        attendancePercentage: studentData?.attendancePercentage || 0,
        semesterProgress: studentData?.semesterProgress || 0,
        enrollmentYear: studentData?.enrollmentYear || new Date().getFullYear(),
        currentSemester: studentData?.currentSemester || 'Not Set',
        standing: studentData?.standing || 'Good Standing'
      };

      return NextResponse.json({
        success: true,
        student: studentProfile
      });
      
    } catch (e) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}