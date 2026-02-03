import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';

// 1. Define strict interfaces to satisfy ESLint and prevent runtime errors
interface Assignment {
  id: string;
  title?: string;
  dueDate?: unknown; 
  status: 'pending' | 'completed' | 'late';
}

interface CourseResponse {
  id: string;
  code: string;
  name: string;
  instructor: string;
  instructorAvatarUrl: string;
  instructorEmail: string;
  creditHours: number;
  currentGrade: number;
  semester: string;
  description: string;
  assignments: Assignment[];
  resources: string[];
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> } // Type as Promise for Next.js 15 compatibility
) {
  try {
    // 2. Await the params (Fixes the 'undefined' 400 error)
    const resolvedParams = await params;
    const enrollmentId = resolvedParams.id;

    if (!enrollmentId || enrollmentId === 'undefined') {
      return NextResponse.json({ error: 'Valid Enrollment ID is required' }, { status: 400 });
    }

    // 3. Get Enrollment
    const enrDoc = await db.collection('enrollments').doc(enrollmentId).get();
    if (!enrDoc.exists) {
      return NextResponse.json({ error: 'Enrollment not found' }, { status: 404 });
    }
    const enrollment = enrDoc.data() || {};
    const sectionId = enrollment.sectionId as string | undefined;

    if (!sectionId) {
      return NextResponse.json({ error: 'No section linked to this enrollment' }, { status: 400 });
    }

    // 4. Get Section
    const sectionDoc = await db.collection('sections').doc(sectionId).get();
    if (!sectionDoc.exists) {
      return NextResponse.json({ error: 'Section record missing' }, { status: 404 });
    }
    const section = sectionDoc.data() || {};

    // 5. Get Course
    const courseId = section.courseId as string | undefined;
    if (!courseId) {
      return NextResponse.json({ error: 'Section has no courseId' }, { status: 400 });
    }

    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      return NextResponse.json({ error: 'Course record missing' }, { status: 404 });
    }
    const course = courseDoc.data() || {};

    // 6. Get Teacher (Optional)
    let instructor = { 
      name: 'Not Assigned', 
      email: '', 
      avatar: `https://ui-avatars.com/api/?name=Unassigned` 
    };

    if (section.teacherId) {
      const teacherDoc = await db.collection('teachers').doc(section.teacherId).get();
      if (teacherDoc.exists) {
        const t = teacherDoc.data() || {};
        const tName = (t.fullName || t.name || 'Unknown Instructor') as string;
        instructor = {
          name: tName,
          email: (t.email || '') as string,
          avatar: (t.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(tName)}`) as string
        };
      }
    }

    // 7. Get Assignments
    let assignments: Assignment[] = [];
    const assignmentsSnap = await db.collection('assignments')
      .where('sectionId', '==', sectionId)
      .get();
    
    assignments = assignmentsSnap.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title as string | undefined,
        dueDate: data.dueDate,
        status: 'pending'
      };
    });

    // 8. Construct final response with fallbacks
    const responseData: CourseResponse = {
      id: enrollmentId,
      code: (course.code || 'N/A') as string,
      name: (course.title || course.name || 'Untitled Course') as string,
      instructor: instructor.name,
      instructorAvatarUrl: instructor.avatar,
      instructorEmail: instructor.email,
      creditHours: (course.creditHours || 0) as number,
      currentGrade: (enrollment.grade || 0) as number,
      semester: (enrollment.semester || section.semester || 'N/A') as string,
      description: (course.description || 'No description available.') as string,
      assignments: assignments,
      resources: (course.resources || []) as string[]
    };

    return NextResponse.json(responseData);

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown Server Error';
    console.error('[SERVER_ERROR]:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}