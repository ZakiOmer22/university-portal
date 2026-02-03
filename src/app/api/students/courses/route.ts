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
          if (name && value) acc[name] = decodeURIComponent(value);
          return acc;
        }, {} as Record<string, string>);
        token = cookies['auth-token'];
      }
    }
    
    if (!token) return NextResponse.json([]);

    const decodedToken = await auth.verifyIdToken(token);
    const userIdFromAuth = decodedToken.uid;
    console.log(`[ENROLLED API] User ID from auth: ${userIdFromAuth}`);

    // 1. Find the Student ID (STU-001) using the userId
    const studentSnap = await db.collection('students')
      .where('userId', '==', userIdFromAuth)
      .limit(1)
      .get();

    if (studentSnap.empty) {
      console.log('[ENROLLED API] No student document found for userId:', userIdFromAuth);
      return NextResponse.json([]);
    }

    const studentDocId = studentSnap.docs[0].id; // This is "STU-001"
    console.log(`[ENROLLED API] Resolved Student ID: ${studentDocId}`);

    // DEBUG: Get ALL enrollments first to see what we have
    const allEnrollments = await db.collection('enrollments').get();
    console.log(`[ENROLLED API] Total enrollments in entire collection: ${allEnrollments.size}`);
    
    // Look for the specific retake document you mentioned
    const retakeDocId = 'FMMzcRcoY9PGRXJfdWyc';
    try {
      const retakeDoc = await db.collection('enrollments').doc(retakeDocId).get();
      if (retakeDoc.exists) {
        console.log(`[ENROLLED API] Found retake document ${retakeDocId}:`, retakeDoc.data());
      } else {
        console.log(`[ENROLLED API] Retake document ${retakeDocId} NOT FOUND in enrollments collection`);
        
        // Check if it's in a different collection
        const collections = await db.listCollections();
        console.log(`[ENROLLED API] Available collections:`, collections.map(c => c.id));
      }
    } catch (error) {
      console.log(`[ENROLLED API] Error checking retake document:`, error);
    }

    // 2. Load Enrollments for this specific student
    const enrollmentsSnap = await db.collection('enrollments')
      .where('studentId', '==', studentDocId)
      .get();

    console.log(`[ENROLLED API] Enrollments for student ${studentDocId}: ${enrollmentsSnap.size}`);
    enrollmentsSnap.docs.forEach(doc => {
      console.log(`[ENROLLED API] Student enrollment ${doc.id}:`, doc.data());
    });

    // 3. Try a different approach: Look for ANY documents with studentId = N0FaNhPSM2FwdprI5zqm
    // (from your example retake data)
    const retakeStudentId = 'N0FaNhPSM2FwdprI5zqm';
    const retakeStudentEnrollments = await db.collection('enrollments')
      .where('studentId', '==', retakeStudentId)
      .get();
    
    console.log(`[ENROLLED API] Enrollments for retake student ${retakeStudentId}: ${retakeStudentEnrollments.size}`);
    retakeStudentEnrollments.docs.forEach(doc => {
      console.log(`[ENROLLED API] Retake student enrollment ${doc.id}:`, doc.data());
    });

    if (enrollmentsSnap.empty) {
      console.log(`[ENROLLED API] No enrollments found for studentId: ${studentDocId}`);
      return NextResponse.json([]);
    }

    const coursesData: Array<{
      id: string;
      courseId: string;
      code: string;
      name: string;
      instructor: string;
      currentGrade: number;
      creditHours: number;
      semester: string;
      currentProgress: string;
      pendingActions: string[];
      enrollmentType: string;
      enrollmentStatus: string;
      enrollmentDate: string | null;
    }> = [];

    // 4. Populate course details from found enrollments
    for (const enrollmentDoc of enrollmentsSnap.docs) {
      const enrollment = enrollmentDoc.data();
      const sectionId = enrollment.sectionId;

      if (!sectionId) {
        console.log(`[ENROLLED API] Skipping enrollment ${enrollmentDoc.id} - no sectionId`);
        continue;
      }

      // Get Section
      const sectionDoc = await db.collection('sections').doc(sectionId).get();
      if (!sectionDoc.exists) {
        console.log(`[ENROLLED API] Skipping enrollment ${enrollmentDoc.id} - section ${sectionId} not found`);
        continue;
      }
      const section = sectionDoc.data()!;

      // Get Course
      const courseDoc = await db.collection('courses').doc(section.courseId).get();
      if (!courseDoc.exists) {
        console.log(`[ENROLLED API] Skipping enrollment ${enrollmentDoc.id} - course ${section.courseId} not found`);
        continue;
      }
      const course = courseDoc.data()!;

      // Get Teacher
      let instructor = 'Not Assigned';
      if (section.teacherId) {
        const teacherDoc = await db.collection('teachers').doc(section.teacherId).get();
        if (teacherDoc.exists) {
          const t = teacherDoc.data();
          instructor = t?.fullName || t?.name || 'Instructor';
        }
      }

      const courseData = {
        id: enrollmentDoc.id,
        courseId: section.courseId,
        code: course.code || 'N/A',
        name: course.title || course.name || 'Unnamed Course',
        instructor,
        currentGrade: enrollment.grade || 0,
        creditHours: Number(course.creditHours) || 0,
        semester: enrollment.semester || section.semester || 'N/A',
        currentProgress: 'In Progress',
        pendingActions: [],
        enrollmentType: enrollment.type || 'regular',
        enrollmentStatus: enrollment.status || 'enrolled',
        enrollmentDate: enrollment.createdAt || null
      };

      coursesData.push(courseData);
    }

    console.log(`[ENROLLED API] Successfully returning ${coursesData.length} courses`);
    return NextResponse.json(coursesData);

  } catch (error) {
    console.error('[ENROLLED API] Error:', error);
    return NextResponse.json([]);
  }
}