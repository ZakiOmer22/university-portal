// app/api/students/transcript/route.ts
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface CourseRecord {
    id: string;
    code: string;
    name: string;
    creditHours: number;
    grade: string;
    gradePoint: number;
    semester: number;
    academicYear: string;
    sectionId?: string;
    instructor?: string;
    remarks?: string;
}

interface SemesterRecord {
    semester: number;
    academicYear: string;
    courses: CourseRecord[];
    semesterGPA: number;
    totalCredits: number;
    earnedCredits: number;
    attemptedCredits: number;
}

interface TranscriptData {
    studentId: string;
    studentName: string;
    studentIdNumber: string;
    program: string;
    department: string;
    admissionYear: string;
    expectedGraduation: string;
    semesters: SemesterRecord[];
    cumulativeGPA: number;
    totalCreditsEarned: number;
    totalCreditsAttempted: number;
    academicStanding: string;
    issueDate: string;
    transcriptId: string;
    isOfficial: boolean;
}

interface UserDocument {
    uid: string;
    email: string;
    fullName: string;
    role: string;
    isApproved: boolean;
    isActive: boolean;
    profileImage?: string;
    studentId?: string;
    department?: string;
    program?: string;
    admissionYear?: string;
    graduationYear?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface GradeMap {
    [key: string]: number;
}

const GRADE_POINTS: GradeMap = {
    'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'D-': 0.7,
    'F': 0.0, 'W': 0.0, 'I': 0.0,
    'P': 4.0, 'NP': 0.0
};

const PASSING_GRADES = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'P'];

function calculateAcademicStanding(gpa: number): string {
    if (gpa >= 3.7) return "First Class Honors";
    if (gpa >= 3.3) return "Second Class Upper";
    if (gpa >= 3.0) return "Second Class Lower";
    if (gpa >= 2.0) return "Good Standing";
    if (gpa >= 1.0) return "Academic Probation";
    return "Academic Dismissal";
}

export async function GET() {
    try {
        console.log('[TRANSCRIPT API] Starting transcript request');

        // Get token from headers or cookies
        const headersList = await headers();
        const authHeader = headersList.get('authorization');
        let token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
            // Try to get token from cookies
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
        
        if (!token) {
            console.log('[TRANSCRIPT API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[TRANSCRIPT API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[TRANSCRIPT API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Get user document
        console.log(`[TRANSCRIPT API] Getting user document: ${userId}`);
        const userDoc = await db.collection('users').doc(userId).get();
        
        let userData: UserDocument;
        
        if (userDoc.exists) {
            const docData = userDoc.data();
            if (!docData) {
                throw new Error('User document data is null');
            }
            userData = docData as UserDocument;
            console.log(`[TRANSCRIPT API] Found existing user document`);
        } else {
            // Create user document if it doesn't exist
            console.log(`[TRANSCRIPT API] User document not found, creating one`);
            try {
                const firebaseUser = await auth.getUser(userId);
                userData = {
                    uid: userId,
                    email: firebaseUser.email || '',
                    fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
                    role: 'student',
                    isApproved: true,
                    isActive: true,
                    profileImage: firebaseUser.photoURL || '',
                    studentId: `STU-${Date.now().toString().slice(-6)}`,
                    admissionYear: new Date().getFullYear().toString()
                };
                
                await db.collection('users').doc(userId).set(userData);
                console.log(`[TRANSCRIPT API] Created new user document`);
            } catch (createError) {
                console.error('[TRANSCRIPT API] Failed to create user document:', createError);
                return NextResponse.json({
                    transcript: null,
                    message: "No transcript data found",
                    timestamp: new Date().toISOString()
                });
            }
        }
        
        console.log('[TRANSCRIPT API] User data:', {
            id: userId,
            role: userData?.role,
            name: userData?.fullName,
            email: userData?.email,
            studentId: userData?.studentId
        });
        
        // Check if user is a student
        if (userData?.role !== 'student') {
            console.log(`[TRANSCRIPT API] User role is not student: ${userData?.role}`);
            return NextResponse.json(
                { 
                    transcript: null,
                    message: "User is not a student"
                }, 
                { status: 200 }
            );
        }

        console.log('[TRANSCRIPT API] User is a student, fetching transcript data...');

        // Get student info
        let program = 'Bachelor of Computer Science';
        let department = 'Computer Science';
        let admissionYear = userData.admissionYear || new Date().getFullYear().toString();
        let studentIdNumber = userData.studentId || `STU-${Date.now().toString().slice(-6)}`;
        
        try {
            const studentQuery = await db.collection('students')
                .where('userId', '==', userId)
                .limit(1)
                .get();
            
            if (!studentQuery.empty) {
                const studentDoc = studentQuery.docs[0];
                const studentData = studentDoc.data();
                program = studentData?.program || studentData?.programName || program;
                department = studentData?.department || studentData?.major || department;
                admissionYear = studentData?.admissionYear || studentData?.enrollmentYear || admissionYear;
                studentIdNumber = studentData?.studentId || studentData?.registrationNumber || studentIdNumber;
                
                console.log(`[TRANSCRIPT API] Student document found:`, {
                    program,
                    department,
                    admissionYear,
                    studentIdNumber
                });
            }
        } catch (error) {
            console.log('[TRANSCRIPT API] Could not fetch student document:', error);
        }

        // Try to find grades/transcript data
        console.log('[TRANSCRIPT API] Looking for transcript data...');
        
        const transcriptData: TranscriptData = {
            studentId: userId,
            studentName: userData.fullName,
            studentIdNumber: studentIdNumber,
            program,
            department,
            admissionYear,
            expectedGraduation: '',
            semesters: [],
            cumulativeGPA: 0,
            totalCreditsEarned: 0,
            totalCreditsAttempted: 0,
            academicStanding: '',
            issueDate: new Date().toISOString(),
            transcriptId: `TR-${Date.now().toString().slice(-8)}`,
            isOfficial: false
        };

        // Look for grades in different collections
        const gradeCollections = [
            'grades',
            'student_grades',
            'academic_records',
            'transcripts',
            'enrollment_grades'
        ];

        let foundData = false;
        
        for (const collectionName of gradeCollections) {
            try {
                console.log(`[TRANSCRIPT API] Searching in collection: ${collectionName}`);
                
                const gradesQuery = await db.collection(collectionName)
                    .where('studentId', '==', userId)
                    .get();

                if (!gradesQuery.empty) {
                    console.log(`[TRANSCRIPT API] Found ${gradesQuery.size} grade records in ${collectionName}`);
                    foundData = true;
                    
                    // Process grades
                    const coursesBySemester: Record<string, CourseRecord[]> = {};
                    
                    for (const gradeDoc of gradesQuery.docs) {
                        const gradeData = gradeDoc.data();
                        
                        // Get course details
                        let courseCode = gradeData.courseCode || gradeData.code || '';
                        let courseName = gradeData.courseName || gradeData.title || '';
                        let creditHours = gradeData.creditHours || gradeData.credits || gradeData.credit || 3;
                        const semester = gradeData.semester || gradeData.term || 1;
                        const academicYear = gradeData.academicYear || gradeData.year || '';
                        const grade = gradeData.grade || gradeData.finalGrade || '';
                        const instructor = gradeData.instructor || gradeData.teacher || '';
                        
                        // If courseId is available, get course details
                        if (gradeData.courseId) {
                            try {
                                const courseDoc = await db.collection('courses').doc(gradeData.courseId).get();
                                if (courseDoc.exists) {
                                    const courseInfo = courseDoc.data();
                                    if (courseInfo) {
                                        courseCode = courseInfo.code || courseInfo.courseCode || courseCode;
                                        courseName = courseInfo.title || courseInfo.name || courseName;
                                        creditHours = courseInfo.creditHours || courseInfo.credits || creditHours;
                                    }
                                }
                            } catch (error) {
                                console.log('[TRANSCRIPT API] Could not fetch course details:', error);
                            }
                        }
                        
                        // Calculate grade point
                        const gradePoint = GRADE_POINTS[grade] || 0;
                        
                        const courseRecord: CourseRecord = {
                            id: gradeDoc.id,
                            code: courseCode,
                            name: courseName,
                            creditHours,
                            grade,
                            gradePoint,
                            semester,
                            academicYear,
                            instructor
                        };
                        
                        const key = `${semester}-${academicYear}`;
                        if (!coursesBySemester[key]) {
                            coursesBySemester[key] = [];
                        }
                        coursesBySemester[key].push(courseRecord);
                    }
                    
                    // Create semester records
                    const semesters: SemesterRecord[] = [];
                    
                    Object.entries(coursesBySemester).forEach(([key, courses]) => {
                        // Calculate semester stats
                        let totalQualityPoints = 0;
                        let totalCredits = 0;
                        let earnedCredits = 0;
                        let attemptedCredits = 0;
                        
                        courses.forEach(course => {
                            totalQualityPoints += course.gradePoint * course.creditHours;
                            totalCredits += course.creditHours;
                            attemptedCredits += course.creditHours;
                            
                            if (PASSING_GRADES.includes(course.grade)) {
                                earnedCredits += course.creditHours;
                            }
                        });
                        
                        const semesterGPA = attemptedCredits > 0 ? totalQualityPoints / attemptedCredits : 0;
                        const [semesterNum, academicYear] = key.split('-');
                        
                        semesters.push({
                            semester: parseInt(semesterNum),
                            academicYear,
                            courses,
                            semesterGPA: parseFloat(semesterGPA.toFixed(2)),
                            totalCredits,
                            earnedCredits,
                            attemptedCredits
                        });
                    });
                    
                    // Sort semesters
                    semesters.sort((a, b) => {
                        if (a.academicYear !== b.academicYear) {
                            return a.academicYear.localeCompare(b.academicYear);
                        }
                        return a.semester - b.semester;
                    });
                    
                    // Calculate cumulative stats
                    let cumulativeQualityPoints = 0;
                    let totalCumulativeCreditsAttempted = 0;
                    let totalCumulativeCreditsEarned = 0;
                    
                    semesters.forEach(semester => {
                        semester.courses.forEach(course => {
                            cumulativeQualityPoints += course.gradePoint * course.creditHours;
                            totalCumulativeCreditsAttempted += course.creditHours;
                            
                            if (PASSING_GRADES.includes(course.grade)) {
                                totalCumulativeCreditsEarned += course.creditHours;
                            }
                        });
                    });
                    
                    const cumulativeGPA = totalCumulativeCreditsAttempted > 0 
                        ? cumulativeQualityPoints / totalCumulativeCreditsAttempted 
                        : 0;
                    
                    transcriptData.semesters = semesters;
                    transcriptData.cumulativeGPA = parseFloat(cumulativeGPA.toFixed(2));
                    transcriptData.totalCreditsEarned = totalCumulativeCreditsEarned;
                    transcriptData.totalCreditsAttempted = totalCumulativeCreditsAttempted;
                    transcriptData.academicStanding = calculateAcademicStanding(cumulativeGPA);
                    
                    // Calculate expected graduation
                    if (admissionYear) {
                        const admissionYearNum = parseInt(admissionYear);
                        if (!isNaN(admissionYearNum)) {
                            transcriptData.expectedGraduation = (admissionYearNum + 4).toString();
                        }
                    }
                    
                    console.log(`[TRANSCRIPT API] Processed ${semesters.length} semesters with ${gradesQuery.size} courses`);
                    break; // Exit loop after finding data
                }
            } catch (error) {
                console.log(`[TRANSCRIPT API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        if (!foundData) {
            console.log('[TRANSCRIPT API] No transcript data found');
            return NextResponse.json({
                transcript: null,
                message: "No transcript data found",
                timestamp: new Date().toISOString()
            });
        }

        console.log('[TRANSCRIPT API] Returning transcript data');
        console.log('[TRANSCRIPT API] Statistics:', {
            semesters: transcriptData.semesters.length,
            cumulativeGPA: transcriptData.cumulativeGPA,
            creditsEarned: transcriptData.totalCreditsEarned,
            creditsAttempted: transcriptData.totalCreditsAttempted,
            academicStanding: transcriptData.academicStanding
        });

        return NextResponse.json({
            transcript: transcriptData,
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('[TRANSCRIPT API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            transcript: null,
            message: "Failed to load transcript data"
        }, { status: 500 });
    }
}

export async function POST() {
    try {
        console.log('[TRANSCRIPT API] Starting transcript download request');

        // Get token from headers or cookies
        const headersList = await headers();
        const authHeader = headersList.get('authorization');
        let token = authHeader?.replace('Bearer ', '');
        
        if (!token) {
            // Try to get token from cookies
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
        
        if (!token) {
            console.log('[TRANSCRIPT API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[TRANSCRIPT API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[TRANSCRIPT API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Check if user has transcript data
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (!userDoc.exists) {
                return NextResponse.json(
                    { error: 'User not found' },
                    { status: 404 }
                );
            }

            const userData = userDoc.data() as UserDocument;
            if (userData?.role !== 'student') {
                return NextResponse.json(
                    { error: 'User is not a student' },
                    { status: 403 }
                );
            }
        } catch (error) {
            console.error('[TRANSCRIPT API] Error checking user:', error);
        }

        // Return success response with placeholder for download
        return NextResponse.json({
            success: true,
            message: 'PDF download endpoint',
            downloadUrl: `/api/students/transcript/download?token=${token}`,
            fileName: `transcript-${new Date().toISOString().split('T')[0]}.pdf`
        });

    } catch (error: unknown) {
        console.error('[TRANSCRIPT API] Error in transcript download API:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            success: false
        }, { status: 500 });
    }
}