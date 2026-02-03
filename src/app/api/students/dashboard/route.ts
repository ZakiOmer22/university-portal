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
      const cookies = parseCookies(cookieHeader || '');
      token = cookies['auth-token'];
    }
    
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decodedToken = await auth.verifyIdToken(token);
    const authUid = decodedToken.uid; 

    // 1. GET STUDENT DATA (Bridging UID to STU-XXX)
    const studentQuery = await db.collection('students').where('userId', '==', authUid).get();
    
    if (studentQuery.empty) {
      return NextResponse.json({ error: 'Student document not found' }, { status: 404 });
    }

    const studentDoc = studentQuery.docs[0];
    const studentData = studentDoc.data();
    const studentId = studentDoc.id; // e.g., "STU-001"

    // 2. FETCH EVERYTHING
    // Note: We fetch ALL enrollments/assignments for this ID without strict status filters first
    const [
      coursesSnap,
      enrollmentsSnap,
      assignmentsSnap,
      announcementsSnap,
      gradesSnap,
      userDoc
    ] = await Promise.all([
      db.collection('courses').get(),
      db.collection('enrollments').where('studentId', '==', studentId).get(),
      db.collection('assignments').where('studentId', '==', studentId).get(),
      db.collection('announcements').orderBy('date', 'desc').limit(10).get(),
      db.collection('grades').where('studentId', '==', studentId).get(),
      db.collection('users').doc(authUid).get()
    ]);

    // 3. MAP COURSES (The link between Enrollments and Course Details)
    // We check for both 'courseId' and 'courseID' just in case
    const enrolledIds = enrollmentsSnap.docs.map(d => d.data().courseId || d.data().courseID);
    
    const courses = coursesSnap.docs
      .filter(doc => enrolledIds.includes(doc.id))
      .map(doc => ({
        id: doc.id,
        code: doc.data().code || 'N/A',
        name: doc.data().title || doc.data().name || 'N/A',
        instructor: doc.data().instructor || 'TBD'
      }));

    // 4. MAP ASSIGNMENTS
    const assignments = assignmentsSnap.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title || 'Untitled',
        dueDate: data.dueDate || data.due || new Date().toISOString(),
        status: data.status || 'pending'
      };
    });

    // 5. MAP ANNOUNCEMENTS
    const announcements = announcementsSnap.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title || 'No Title',
      date: doc.data().date || new Date().toISOString(),
      message: doc.data().message || doc.data().content || ''
    }));

    return NextResponse.json({
      success: true,
      student: {
        id: studentId,
        fullName: userDoc.data()?.fullName || studentData.fullName,
        studentNumber: studentData.studentNumber,
        gpa: studentData.gpa || 0,
        enrolledCourses: courses.length
      },
      courses,
      assignments,
      announcements
    });

  } catch (error) {
    console.error('CRITICAL DASHBOARD ERROR:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// Define a proper type instead of 'any'
function parseCookies(str: string): Record<string, string> {
  return str.split(';').reduce((acc, c) => {
    const [k, v] = c.trim().split('=');
    if (k && v) acc[k] = decodeURIComponent(v);
    return acc;
  }, {} as Record<string, string>);
}