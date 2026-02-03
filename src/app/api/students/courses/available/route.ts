import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedSemester = searchParams.get('semester');

    if (!requestedSemester) {
      console.log('[available API] Missing semester parameter');
      return NextResponse.json({ error: 'Missing ?semester= parameter' }, { status: 400 });
    }

    console.log(`[available API] Requested semester: "${requestedSemester}"`);

    const parts = requestedSemester.trim().split(/\s+/);
    if (parts.length !== 2) {
      return NextResponse.json({ error: 'Invalid semester format (e.g. Spring 2026)' }, { status: 400 });
    }

    const [season, yearStr] = parts;
    const targetYear = Number(yearStr);

    if (!['Spring', 'Summer', 'Fall'].includes(season) || isNaN(targetYear)) {
      return NextResponse.json({ error: 'Invalid semester value' }, { status: 400 });
    }

    const sectionsSnap = await db.collection('sections')
      .where('semester', '==', season)
      .where('year', '==', targetYear)
      .get();

    console.log(`[available API] Found ${sectionsSnap.size} sections`);

    if (sectionsSnap.empty) {
      return NextResponse.json([]);
    }

    const coursesData = [];

    for (const sectionDoc of sectionsSnap.docs) {
      const section = sectionDoc.data();
      const sectionId = sectionDoc.id;

      if (!section.courseId) continue;

      const courseDoc = await db.collection('courses')
        .doc(section.courseId)
        .get();

      if (!courseDoc.exists) continue;

      const course = courseDoc.data()!;

      const enrollmentsSnap = await db.collection('enrollments')
        .where('sectionId', '==', sectionId)
        .get();

      const enrolled = enrollmentsSnap.size;
      const capacity = Number(section.capacity) || 40;
      const availableSlots = Math.max(0, capacity - enrolled);

      let instructor = 'Not Assigned';
      if (section.teacherId) {
        const teacherDoc = await db.collection('teachers')
          .doc(section.teacherId)
          .get();

        if (teacherDoc.exists) {
          const t = teacherDoc.data();
          instructor = t?.name || t?.fullName || 'Instructor';
        }
      }

      let department = 'General';
      if (course.departmentId) {
        const deptDoc = await db.collection('departments')
          .doc(course.departmentId)
          .get();

        if (deptDoc.exists) {
          department = deptDoc.data()?.name || 'General';
        }
      }

      coursesData.push({
        id: sectionId,
        courseId: section.courseId,
        code: course.code || 'N/A',
        title: course.title || course.name || 'Unnamed Course',
        name: course.title || course.name || 'Unnamed Course',
        instructor,
        instructorAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(instructor)}&background=4F46E5&color=fff`,
        creditHours: Number(course.creditHours) || 3,
        schedule: section.schedule || 'TBA',
        semester: `${season} ${targetYear}`,
        availableSlots,
        capacity,
        description: course.description || 'No description available',
        prerequisites: course.prerequisites || [],
        department,
      });
    }

    console.log(`[available API] Returning ${coursesData.length} courses`);
    return NextResponse.json(coursesData);

  } catch (error) {
    console.error('[available API] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}