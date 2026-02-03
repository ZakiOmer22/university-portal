import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

// Define explicit types to help TS
interface CourseData { 
    code: string; 
    name: string; 
    title?: string;
    creditHours: number; 
}
interface SectionData { 
    courseId: string; 
    teacherId?: string;
    teacherName?: string;
    schedule?: string; 
    semester?: string;
}
interface EnrollmentData { 
    studentId: string; 
    sectionId: string; 
    courseId?: string;
    grade: number; 
    status: string; 
    type?: string;
    enrolledAt?: string;
}

async function getAuthenticatedStudentId() {
    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    let token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
        const cookieHeader = headersList.get('cookie');
        if (cookieHeader) {
            const cookies = Object.fromEntries(
                cookieHeader.split(';').map(cookie => {
                    const [name, value] = cookie.trim().split('=');
                    return [name, decodeURIComponent(value)];
                })
            );
            token = cookies['auth-token'] || cookies['session'] || cookies['__session'];
        }
    }
    
    if (!token) return null;
    
    try {
        const decodedToken = await auth.verifyIdToken(token);
        console.log('[RETAKES API] User ID from token:', decodedToken.uid);
        
        // Find student document using userId field
        const studentSnap = await db.collection('students')
            .where('userId', '==', decodedToken.uid)
            .limit(1)
            .get();
            
        if (studentSnap.empty) {
            console.log('[RETAKES API] No student found for userId:', decodedToken.uid);
            return null;
        }
        
        const studentId = studentSnap.docs[0].id;
        console.log('[RETAKES API] Found student ID:', studentId);
        return studentId;
        
    } catch (error) {
        console.error('[RETAKES API] Auth error:', error);
        return null;
    }
}

export async function GET() {
    try {
        console.log('[RETAKES API] GET request started');
        
        const studentId = await getAuthenticatedStudentId();
        console.log('[RETAKES API] Student ID:', studentId);
        
        if (!studentId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // 1. Get completed courses with low grades
        const enrollmentsQuery = await db.collection('enrollments')
            .where('studentId', '==', studentId)
            .where('status', '==', 'completed')
            .get();

        console.log(`[RETAKES API] Found ${enrollmentsQuery.size} completed enrollments`);

        // 2. Get active retake records to know what to disable
        const activeRetakesQuery = await db.collection('enrollments')
            .where('studentId', '==', studentId)
            .where('status', '==', 'active')
            .get(); // Changed to just check status, not type

        const activeRetakeCourseIds: string[] = [];
        for (const doc of activeRetakesQuery.docs) {
            const data = doc.data() as EnrollmentData;
            console.log('[RETAKES API] Active enrollment:', {
                id: doc.id,
                courseId: data.courseId,
                type: data.type,
                sectionId: data.sectionId
            });
            
            // Check if it's a retake (either has type='retake' or is active status)
            if (data.type === 'retake' || data.status === 'active') {
                // Try to get courseId from various sources
                let courseId = data.courseId;
                
                if (!courseId && data.sectionId) {
                    // Try to get courseId from section
                    const sectionDoc = await db.collection('sections').doc(data.sectionId).get();
                    if (sectionDoc.exists) {
                        const sectionData = sectionDoc.data() as SectionData;
                        courseId = sectionData.courseId;
                    }
                }
                
                if (courseId) {
                    activeRetakeCourseIds.push(courseId);
                }
            }
        }

        console.log(`[RETAKES API] Active retake course IDs:`, activeRetakeCourseIds);

        const retakeCourses = [];

        for (const enrollDoc of enrollmentsQuery.docs) {
            const enrollment = enrollDoc.data() as EnrollmentData;
            console.log(`[RETAKES API] Processing enrollment ${enrollDoc.id}:`, {
                grade: enrollment.grade,
                sectionId: enrollment.sectionId,
                courseId: enrollment.courseId
            });

            // Filter for low grades (adjust threshold as needed)
            if (enrollment.grade >= 60) continue; // Changed to 60 for testing

            // Get section data
            if (!enrollment.sectionId) {
                console.log(`[RETAKES API] Skipping - no sectionId`);
                continue;
            }

            const sectionDoc = await db.collection('sections').doc(enrollment.sectionId).get();
            if (!sectionDoc.exists) {
                console.log(`[RETAKES API] Section not found: ${enrollment.sectionId}`);
                continue;
            }

            const sectionData = sectionDoc.data() as SectionData;
            const courseId = sectionData.courseId || enrollment.courseId;
            
            if (!courseId) {
                console.log(`[RETAKES API] Skipping - no courseId found`);
                continue;
            }

            // Get course data
            const courseDoc = await db.collection('courses').doc(courseId).get();
            if (!courseDoc.exists) {
                console.log(`[RETAKES API] Course not found: ${courseId}`);
                continue;
            }

            const courseData = courseDoc.data() as CourseData;
            
            // Get teacher name
            let teacherName = "Instructor TBA";
            if (sectionData.teacherId) {
                const teacherDoc = await db.collection('teachers').doc(sectionData.teacherId).get();
                if (teacherDoc.exists) {
                    const teacherData = teacherDoc.data();
                    teacherName = teacherData?.fullName || teacherData?.name || "Instructor TBA";
                }
            } else if (sectionData.teacherName) {
                teacherName = sectionData.teacherName;
            }

            // Check if already registered for retake
            const isRegistered = activeRetakeCourseIds.includes(courseId);

            retakeCourses.push({
                id: `${courseId}-${enrollment.sectionId}-${enrollDoc.id}`,
                code: courseData.code || 'N/A',
                name: courseData.title || courseData.name || 'Unnamed Course',
                creditHours: Number(courseData.creditHours) || 0,
                originalGrade: enrollment.grade,
                canRetake: !isRegistered,
                isRegistered: isRegistered,
                retakeTeacher: teacherName,
                retakeSchedule: sectionData.schedule || "Schedule TBA",
                semester: sectionData.semester || "N/A",
                courseId: courseId,
                sectionId: enrollment.sectionId,
                enrollmentId: enrollDoc.id
            });
            
            console.log(`[RETAKES API] Added retake course: ${courseData.code}`);
        }

        console.log(`[RETAKES API] Returning ${retakeCourses.length} retake courses`);
        return NextResponse.json(retakeCourses);
        
    } catch (error: unknown) {
        console.error('[RETAKES API] Error:', error);
        const msg = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        console.log('[RETAKES API] POST request started');
        
        const studentId = await getAuthenticatedStudentId();
        if (!studentId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        console.log('[RETAKES API] Request body:', body);
        
        const { courseId, sectionId } = body;

        if (!courseId || !sectionId) {
            return NextResponse.json({ error: "Missing courseId or sectionId" }, { status: 400 });
        }

        // Prevent duplicate registrations for the same course retake
        const existing = await db.collection('enrollments')
            .where('studentId', '==', studentId)
            .where('status', '==', 'active')
            .get();

        for (const doc of existing.docs) {
            const data = doc.data() as EnrollmentData;
            let existingCourseId = data.courseId;
            
            // If no courseId in enrollment, check the section
            if (!existingCourseId && data.sectionId) {
                const sectionDoc = await db.collection('sections').doc(data.sectionId).get();
                if (sectionDoc.exists) {
                    const sectionData = sectionDoc.data() as SectionData;
                    existingCourseId = sectionData.courseId;
                }
            }
            
            if (existingCourseId === courseId) {
                return NextResponse.json({ 
                    error: "You are already registered for a retake of this course" 
                }, { status: 400 });
            }
        }

        // Create the retake enrollment
        const newEnrollment = {
            studentId, 
            courseId,
            sectionId,
            status: 'active',
            type: 'retake',
            createdAt: new Date().toISOString(),
            grade: 0,
            semester: body.semester || "Retake Semester"
        };

        console.log('[RETAKES API] Creating new retake enrollment:', newEnrollment);
        
        const docRef = await db.collection('enrollments').add(newEnrollment);

        return NextResponse.json({ 
            message: "Retake registration successful!",
            enrollmentId: docRef.id 
        });
        
    } catch (error: unknown) {
        console.error('[RETAKES API] POST error:', error);
        const msg = error instanceof Error ? error.message : 'Registration failed';
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}