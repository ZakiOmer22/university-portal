import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId?: string }> }
) {
  try {
    const resolvedParams = await params;
    const userId = resolvedParams.userId;

    console.log('[ENROLLMENTS] Request URL:', request.url);
    console.log('[ENROLLMENTS] Resolved params:', resolvedParams);
    console.log('[ENROLLMENTS] userId:', userId);

    if (!userId) {
      console.warn('[ENROLLMENTS] userId missing after await');
      return NextResponse.json(
        { error: 'User ID required in URL path' },
        { status: 400 }
      );
    }

    console.log(`[ENROLLMENTS] Processing userId: ${userId}`);

    const studentsSnap = await db.collection('students')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (studentsSnap.empty) {
      console.log('[ENROLLMENTS] No student found for userId:', userId);
      return NextResponse.json([]);
    }

    const studentId = studentsSnap.docs[0].id;

    const enrollmentsSnap = await db.collection('enrollments')
      .where('studentId', '==', studentId)
      .get();

    console.log(`[ENROLLMENTS] Found ${enrollmentsSnap.size} records`);

    const results = [];

    // THIS LOOP IS THE CAUSE OF THE 50-SECOND DELAY
    // Every await .get() is a separate network call → very slow
    for (const enrollmentDoc of enrollmentsSnap.docs) {
      const enrollment = enrollmentDoc.data();

      if (!enrollment?.sectionId) continue;

      const sectionSnap = await db.collection('sections')
        .doc(enrollment.sectionId)
        .get();

      if (!sectionSnap.exists) continue;

      const section = sectionSnap.data()!;

      if (!section.courseId) continue;

      const courseSnap = await db.collection('courses')
        .doc(section.courseId)
        .get();

      if (!courseSnap.exists) continue;

      const course = courseSnap.data()!;

      let instructor = 'TBA';
      if (section.teacherId) {
        const teacherSnap = await db.collection('teachers')
          .doc(section.teacherId)
          .get();

        if (teacherSnap.exists) {
          const teacherData = teacherSnap.data()!;
          instructor = teacherData.name || teacherData.fullName || 'Instructor';
        }
      }

      results.push({
        enrollmentId: enrollmentDoc.id,
        courseId: section.courseId,
        sectionId: enrollment.sectionId,
        status: enrollment.status || 'enrolled',
        semester: section.semester ? `${section.semester} ${section.year || ''}`.trim() : undefined,
        courseCode: course.code || 'N/A',
        courseName: course.title || course.name || 'Course',
        instructor,
        creditHours: Number(course.creditHours) || 3,
        schedule: section.schedule || 'TBA',
      });
    }

    console.log(`[ENROLLMENTS] Returning ${results.length} items`);
    return NextResponse.json(results);

  } catch (error) {
    console.error('[ENROLLMENTS] Server error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}