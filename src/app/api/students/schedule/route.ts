// app/api/students/schedule/route.ts
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface ScheduleItem {
  id: string;
  sectionId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  teacherName: string;
  teacherId: string;
  room: string;
  building: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  semester: string;
  academicYear: number;
  type: "lecture" | "lab" | "tutorial" | "seminar";
  credits: number;
  color?: string;
}

interface StudentEnrollment {
  id: string;
  studentId: string;
  sectionId: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  status: "enrolled" | "dropped" | "completed";
  semester: string;
  academicYear: number;
}

interface ScheduleResponse {
  schedule: ScheduleItem[];
  enrollments: StudentEnrollment[];
  currentSemester: string;
  academicYear: number;
}

interface FirebaseError extends Error {
  code?: string;
  errorInfo?: {
    code: string;
    message: string;
  };
}

export async function GET() {
  try {
    console.log('=== Schedule API Called ===');
    
    // Get the auth token from cookies or headers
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
        token = cookies['auth-token'] || cookies['session'] || cookies['__session'];
      }
    }

    if (!token) {
      console.log('❌ No auth token found');
      return NextResponse.json({ 
        schedule: [], 
        enrollments: [], 
        currentSemester: "Spring 2026", 
        academicYear: new Date().getFullYear(),
        error: 'No authentication token provided' 
      }, { status: 401 });
    }

    console.log('✅ Auth token found');

    let userIdFromAuth: string;
    try {
      // Verify the Firebase token
      const decodedToken = await auth.verifyIdToken(token);
      userIdFromAuth = decodedToken.uid;
      console.log('✅ Token verified for user:', userIdFromAuth);
    } catch (tokenError: unknown) {
      const firebaseError = tokenError as FirebaseError;
      console.error('❌ Token verification error:', firebaseError.code || firebaseError.message);
      
      if (firebaseError.code === 'auth/id-token-expired') {
        // Return empty schedule instead of error, frontend will handle it
        console.log('⚠️ Token expired, returning empty schedule');
        return NextResponse.json({ 
          schedule: [], 
          enrollments: [], 
          currentSemester: "Spring 2026", 
          academicYear: new Date().getFullYear()
        }, { status: 200 });
      }
      
      return NextResponse.json({ 
        schedule: [], 
        enrollments: [], 
        currentSemester: "Spring 2026", 
        academicYear: new Date().getFullYear(),
        error: 'Invalid authentication token' 
      }, { status: 401 });
    }

    // Find the student ID
    const studentSnap = await db.collection('students')
      .where('userId', '==', userIdFromAuth)
      .limit(1)
      .get();

    if (studentSnap.empty) {
      console.log('[SCHEDULE API] No student document found');
      return NextResponse.json({ 
        schedule: [], 
        enrollments: [], 
        currentSemester: "Spring 2026", 
        academicYear: new Date().getFullYear() 
      }, { status: 200 });
    }

    const studentDocId = studentSnap.docs[0].id;
    console.log(`[SCHEDULE API] Student ID: ${studentDocId}`);

    // Get current academic year
    const currentYear = new Date().getFullYear();
    
    // Get current semester based on month
    const currentMonth = new Date().getMonth() + 1;
    let currentSemester = "Spring";
    if (currentMonth >= 1 && currentMonth <= 5) {
      currentSemester = "Spring";
    } else if (currentMonth >= 9 && currentMonth <= 12) {
      currentSemester = "Fall";
    } else {
      currentSemester = "Summer";
    }

    // Get enrollments
    const enrollmentsSnap = await db.collection('enrollments')
      .where('studentId', '==', studentDocId)
      .get();

    console.log(`[SCHEDULE API] Found ${enrollmentsSnap.size} total enrollments`);

    const enrollments: StudentEnrollment[] = [];
    const scheduleData: ScheduleItem[] = [];

    // Process each enrollment
    for (const enrollmentDoc of enrollmentsSnap.docs) {
      const enrollment = enrollmentDoc.data();
      const sectionId = enrollment.sectionId;

      if (!sectionId) {
        console.log(`[SCHEDULE API] Skipping enrollment ${enrollmentDoc.id} - no sectionId`);
        continue;
      }

      // Get section
      const sectionDoc = await db.collection('sections').doc(sectionId).get();
      if (!sectionDoc.exists) {
        console.log(`[SCHEDULE API] Section not found: ${sectionId}`);
        
        // Create minimal enrollment record
        let enrollmentStatus: "enrolled" | "dropped" | "completed" = "enrolled";
        if (enrollment.status === 'dropped') {
          enrollmentStatus = "dropped";
        } else if (enrollment.status === 'completed') {
          enrollmentStatus = "completed";
        } else if (enrollment.status === 'active') {
          enrollmentStatus = "enrolled";
        }
        
        const enrollmentRecord: StudentEnrollment = {
          id: enrollmentDoc.id,
          studentId: studentDocId,
          sectionId: sectionId,
          courseId: enrollment.courseId || 'unknown',
          courseCode: 'N/A',
          courseName: 'Course Not Found',
          status: enrollmentStatus,
          semester: enrollment.semester || `${currentSemester} ${currentYear}`,
          academicYear: currentYear
        };
        enrollments.push(enrollmentRecord);
        
        // Try to create minimal schedule if it's an active enrollment
        if (enrollment.status === 'enrolled' || enrollment.status === 'active') {
          interface CourseData {
            code?: string;
            title?: string;
            name?: string;
            creditHours?: number;
          }
          
          let courseData: CourseData = {};
          if (enrollment.courseId) {
            const courseDoc = await db.collection('courses').doc(enrollment.courseId).get();
            if (courseDoc.exists) {
              courseData = courseDoc.data() as CourseData;
            }
          }
          
          // Determine schedule info
          const dayOfWeek = 1; // Default to Monday
          const startTime = '09:00';
          const endTime = '10:30';
          let room = 'TBA';
          let building = 'Main Building';
          const type: "lecture" | "lab" | "tutorial" | "seminar" = 'lecture';
          
          // For retakes, use different time slot
          if (enrollment.type === 'retake') {
            const randomDay = enrollmentDoc.id.length % 5 + 1; // Random day based on ID
            room = 'RET-' + (enrollmentDoc.id.slice(-3));
            building = 'Retake Center';
          }
          
          scheduleData.push({
            id: `${enrollmentDoc.id}-${dayOfWeek}`,
            sectionId: sectionId,
            courseId: enrollment.courseId || 'unknown',
            courseCode: courseData?.code || 'RET' + (enrollmentDoc.id.slice(-3)),
            courseName: courseData?.title || courseData?.name || 'Retake Course',
            teacherName: 'To Be Assigned',
            teacherId: 'TBA',
            room: room,
            building: building,
            dayOfWeek: dayOfWeek,
            startTime: startTime,
            endTime: endTime,
            semester: enrollment.semester || `${currentSemester} ${currentYear}`,
            academicYear: currentYear,
            type: type,
            credits: courseData?.creditHours || 3,
            color: enrollment.type === 'retake' ? 'border-l-amber-500 bg-amber-50' : 'border-l-blue-500 bg-blue-50'
          });
        }
        continue;
      }

      const section = sectionDoc.data() as { 
        courseId?: string; 
        teacherId?: string; 
        semester?: string; 
        year?: number;
        schedule?: string;
        type?: string;
      };
      const courseId = section.courseId || enrollment.courseId;

      if (!courseId) {
        console.log(`[SCHEDULE API] Skipping - no courseId for section ${sectionId}`);
        continue;
      }

      // Get course
      const courseDoc = await db.collection('courses').doc(courseId).get();
      if (!courseDoc.exists) {
        console.log(`[SCHEDULE API] Course not found: ${courseId}`);
        continue;
      }
      
      interface CourseDocument {
        code?: string;
        title?: string;
        name?: string;
        creditHours?: number;
      }
      
      const course = courseDoc.data() as CourseDocument;

      // Get teacher info
      let teacherName = 'Not Assigned';
      let teacherId = '';
      if (section.teacherId) {
        teacherId = section.teacherId;
        const teacherDoc = await db.collection('teachers').doc(section.teacherId).get();
        if (teacherDoc.exists) {
          interface TeacherDocument {
            fullName?: string;
            name?: string;
          }
          const teacher = teacherDoc.data() as TeacherDocument;
          teacherName = teacher.fullName || teacher.name || 'Instructor';
        }
      }

      // Determine enrollment status
      let enrollmentStatus: "enrolled" | "dropped" | "completed" = "enrolled";
      if (enrollment.status === 'dropped') {
        enrollmentStatus = "dropped";
      } else if (enrollment.status === 'completed') {
        enrollmentStatus = "completed";
      } else if (enrollment.status === 'active') {
        enrollmentStatus = "enrolled";
      }

      // Create enrollment record
      const enrollmentRecord: StudentEnrollment = {
        id: enrollmentDoc.id,
        studentId: studentDocId,
        sectionId: sectionId,
        courseId: courseId,
        courseCode: course.code || 'N/A',
        courseName: course.title || course.name || 'Unnamed Course',
        status: enrollmentStatus,
        semester: section.semester || enrollment.semester || `${currentSemester} ${currentYear}`,
        academicYear: section.year || currentYear
      };
      enrollments.push(enrollmentRecord);

      // Only create schedule items for enrolled/active courses
      if (enrollment.status === 'enrolled' || enrollment.status === 'active') {
        // Get schedule info
        interface ScheduleInfo {
          dayOfWeek: number;
          startTime: string;
          endTime: string;
          room: string;
          building: string;
          type: "lecture" | "lab" | "tutorial" | "seminar";
        }

        let scheduleInfo: ScheduleInfo = {
          dayOfWeek: 1,
          startTime: '09:00',
          endTime: '10:30',
          room: 'TBA',
          building: 'Main Building',
          type: 'lecture'
        };

        // Try to find schedule in schedules collection
        const scheduleQuery = await db.collection('schedules')
          .where('sectionId', '==', sectionId)
          .limit(1)
          .get();

        if (!scheduleQuery.empty) {
          const scheduleDoc = scheduleQuery.docs[0].data();
          interface ScheduleDocument {
            dayOfWeek?: number;
            startTime?: string;
            endTime?: string;
            room?: string;
            building?: string;
            type?: string;
          }
          const scheduleData = scheduleDoc as ScheduleDocument;
          
          if (scheduleData) {
            const scheduleType: "lecture" | "lab" | "tutorial" | "seminar" = 
              (scheduleData.type === 'lab' || scheduleData.type === 'tutorial' || scheduleData.type === 'seminar') 
                ? scheduleData.type as "lecture" | "lab" | "tutorial" | "seminar" 
                : 'lecture';
            
            scheduleInfo = {
              dayOfWeek: scheduleData.dayOfWeek || 1,
              startTime: scheduleData.startTime || '09:00',
              endTime: scheduleData.endTime || '10:30',
              room: scheduleData.room || 'TBA',
              building: scheduleData.building || 'Main Building',
              type: scheduleType
            };
          }
        } else if (section.schedule) {
          // Try to parse schedule from section data
          const scheduleMatch = section.schedule.match(/(\w+)\s+(\d{2}:\d{2})-(\d{2}:\d{2})\s+Room\s+(\w+)/i);
          if (scheduleMatch) {
            const dayMap: Record<string, number> = {
              'mon': 1, 'tue': 2, 'wed': 3, 'thu': 4, 'fri': 5,
              'monday': 1, 'tuesday': 2, 'wednesday': 3, 'thursday': 4, 'friday': 5
            };
            
            const sectionType: "lecture" | "lab" | "tutorial" | "seminar" = 
              (section.type === 'lab' || section.type === 'tutorial' || section.type === 'seminar') 
                ? section.type as "lecture" | "lab" | "tutorial" | "seminar" 
                : 'lecture';
            
            scheduleInfo = {
              dayOfWeek: dayMap[scheduleMatch[1].toLowerCase()] || 1,
              startTime: scheduleMatch[2],
              endTime: scheduleMatch[3],
              room: scheduleMatch[4],
              building: 'Main Building',
              type: sectionType
            };
          }
        }

        // For retakes, adjust schedule slightly
        if (enrollment.type === 'retake') {
          scheduleInfo = {
            dayOfWeek: (scheduleInfo.dayOfWeek % 5) + 1, // Ensure weekday
            startTime: scheduleInfo.startTime,
            endTime: scheduleInfo.endTime,
            room: scheduleInfo.room === 'TBA' ? 'RET-' + (sectionId.slice(-3)) : scheduleInfo.room,
            building: scheduleInfo.building === 'Main Building' ? 'Retake Center' : scheduleInfo.building,
            type: scheduleInfo.type
          };
        }

        scheduleData.push({
          id: `${enrollmentDoc.id}-${scheduleInfo.dayOfWeek}`,
          sectionId: sectionId,
          courseId: courseId,
          courseCode: course.code || 'N/A',
          courseName: course.title || course.name || 'Unnamed Course',
          teacherName: teacherName,
          teacherId: teacherId,
          room: scheduleInfo.room,
          building: scheduleInfo.building,
          dayOfWeek: scheduleInfo.dayOfWeek,
          startTime: scheduleInfo.startTime,
          endTime: scheduleInfo.endTime,
          semester: section.semester || enrollment.semester || `${currentSemester} ${currentYear}`,
          academicYear: section.year || currentYear,
          type: scheduleInfo.type,
          credits: course.creditHours || 3,
          color: enrollment.type === 'retake' ? 'border-l-amber-500 bg-amber-50' : undefined
        });
      }
    }

    // Sort schedule by day and time
    scheduleData.sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) {
        return a.dayOfWeek - b.dayOfWeek;
      }
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

    console.log(`[SCHEDULE API] Returning ${scheduleData.length} schedule items and ${enrollments.length} enrollments`);

    const response: ScheduleResponse = {
      schedule: scheduleData,
      enrollments: enrollments,
      currentSemester: `${currentSemester} ${currentYear}`,
      academicYear: currentYear
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('[SCHEDULE API] Error:', error);
    // Return empty schedule instead of error
    return NextResponse.json({ 
      schedule: [], 
      enrollments: [], 
      currentSemester: "Spring 2026", 
      academicYear: new Date().getFullYear() 
    }, { status: 200 });
  }
}

// Helper function
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + (minutes || 0);
}