import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface RegisterRequest {
  studentId: string;
  sectionId: string;
  semester: string;
}

export async function POST(request: Request) {
  try {
    const body: RegisterRequest = await request.json();
    const { studentId, sectionId, semester } = body;

    if (!studentId || !sectionId || !semester) {
      return NextResponse.json(
        { error: 'Missing required fields: studentId, sectionId, semester' },
        { status: 400 }
      );
    }

    // 1. Authenticate request
    const headersList = headers();
    const authHeader = (await headersList).get('authorization');
    let token = authHeader?.replace('Bearer ', '');

    if (!token) {
      const cookieHeader = (await headersList).get('cookie');
      if (cookieHeader) {
        // Modern & clean way: Object.fromEntries + type safety
        const cookies = Object.fromEntries(
          cookieHeader.split(';').map((part: string) => {
            const [name, value] = part.trim().split('=');
            return [name, value ? decodeURIComponent(value) : ''];
          })
        ) as Record<string, string>;

        token = cookies['auth-token'];
      }
    }

    if (!token) {
      return NextResponse.json({ error: 'No authorization token provided' }, { status: 401 });
    }

    // 2. Verify Firebase token
    const decodedToken = await auth.verifyIdToken(token);

    // 3. Security: only allow registering yourself
    if (decodedToken.uid !== studentId) {
      return NextResponse.json({ error: 'Unauthorized registration attempt' }, { status: 403 });
    }

    // 4. Find student document by userId
    const studentQuery = await db
      .collection('students')
      .where('userId', '==', studentId)
      .limit(1)
      .get();

    if (studentQuery.empty) {
      return NextResponse.json({ error: 'Student record not found' }, { status: 404 });
    }

    const studentDoc = studentQuery.docs[0];
    const studentDbId = studentDoc.id;

    // 5. Prevent duplicate enrollment
    const existing = await db
      .collection('enrollments')
      .where('studentId', '==', studentDbId)
      .where('sectionId', '==', sectionId)
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json({ error: 'Already enrolled in this section' }, { status: 400 });
    }

    // 6. Verify section exists + has capacity
    const sectionDoc = await db.collection('sections').doc(sectionId).get();
    if (!sectionDoc.exists) {
      return NextResponse.json({ error: 'Section not found' }, { status: 404 });
    }

    const sectionData = sectionDoc.data()!;
    const capacity = Number(sectionData.capacity) || 40;

    const currentEnrollments = await db
      .collection('enrollments')
      .where('sectionId', '==', sectionId)
      .get();

    if (currentEnrollments.size >= capacity) {
      return NextResponse.json({ error: 'Section is full' }, { status: 409 });
    }

    // 7. Optional semester consistency check
    if (sectionData.semester && sectionData.semester !== semester.split(' ')[0]) {
      return NextResponse.json({ error: 'Semester mismatch with section' }, { status: 400 });
    }

    // 8. Create the enrollment
    const enrollmentData = {
      studentId: studentDbId,
      sectionId,
      status: 'enrolled',
      enrolledAt: new Date().toISOString(),
      semester,
      // Optional: you might also want to store these for easier queries later
      // courseId: sectionData.courseId,
      // instructorId: sectionData.instructorId,
    };

    const enrollmentRef = await db.collection('enrollments').add(enrollmentData);

    return NextResponse.json({
      success: true,
      message: 'Successfully registered for course',
      enrollmentId: enrollmentRef.id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: `Failed to register: ${message}` }, { status: 500 });
  }
}