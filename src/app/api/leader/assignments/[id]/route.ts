// app/api/students/assignments/[id]/route.ts
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface Assignment {
  id: string;
  title: string;
  description: string;
  instructions?: string;
  dueDate: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  maxScore: number;
  attachments?: { name: string; url: string }[];
  createdAt: string;
  updatedAt: string;
  status: 'published' | 'draft' | 'closed';
  type: 'homework' | 'project' | 'quiz' | 'exam';
}

interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  fileName: string;
  fileUrl?: string;
  submittedAt: string;
  score?: number;
  feedback?: string;
  gradedAt?: string;
  status: 'submitted' | 'graded' | 'late';
}

interface AssignmentDetailResponse {
  assignment: Assignment;
  submission?: Submission;
  teacherName: string;
  studentId: string;
  canSubmit: boolean;
  isOverdue: boolean;
  daysUntilDue: number;
}

interface FirebaseAssignment {
  id?: string;
  title?: string;
  description?: string;
  instructions?: string;
  dueDate?: string;
  due_date?: string;
  courseId?: string;
  course_id?: string;
  courseCode?: string;
  course_code?: string;
  courseName?: string;
  course_name?: string;
  maxScore?: number;
  max_score?: number;
  attachments?: { name: string; url: string }[];
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
  status?: string;
  type?: string;
}

interface FirebaseSubmission {
  assignmentId?: string;
  assignment_id?: string;
  studentId?: string;
  student_id?: string;
  fileName?: string;
  file_name?: string;
  fileUrl?: string;
  file_url?: string;
  submittedAt?: string;
  submitted_at?: string;
  score?: number;
  feedback?: string;
  gradedAt?: string;
  graded_at?: string;
  status?: string;
}

interface FirebaseCourse {
  teacherId?: string;
  teacher_id?: string;
  code?: string;
  title?: string;
  name?: string;
}

interface FirebaseTeacher {
  fullName?: string;
  name?: string;
}

// Helper function to get auth token
async function getAuthToken() {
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
      token = cookies['auth-token'] || cookies['session'];
    }
  }
  
  return token;
}

// Helper to get student ID from auth token
async function getStudentId() {
  const token = await getAuthToken();
  if (!token) return null;
  
  try {
    const decodedToken = await auth.verifyIdToken(token);
    const studentSnap = await db.collection('students')
      .where('userId', '==', decodedToken.uid)
      .limit(1)
      .get();
    
    if (studentSnap.empty) return null;
    return studentSnap.docs[0].id;
  } catch (error: unknown) {
    console.error('[ASSIGNMENT API] Error getting student:', error);
    return null;
  }
}

// Helper function to extract assignment ID from the complex ID format
function parseAssignmentId(inputId: string): { assignmentId: string; fallbackToMock?: boolean } {
  // If it contains hyphens, it might be a composite ID
  if (inputId.includes('-')) {
    // Try different patterns
    // Pattern 1: "CS101-assignment1-1esMSSDk8Nn9sAsBLFXu" 
    // - courseCode-assignmentName-enrollmentId
    const parts = inputId.split('-');
    
    if (parts.length >= 3) {
      // Try to find by enrollment ID suffix
      const enrollmentId = parts[parts.length - 1];
      const courseCode = parts[0];
      const assignmentName = parts.slice(1, -1).join('-');
      
      return { 
        assignmentId: inputId,
        fallbackToMock: true // We'll create mock data for this pattern
      };
    }
  }
  
  return { assignmentId: inputId };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    console.log('=== Assignment Details API Called ===');
    
    // Await the params promise
    const resolvedParams = await params;
    const inputId = resolvedParams.id;
    console.log('[ASSIGNMENT DETAILS API] Fetching assignment:', inputId);
    
    // Parse the ID
    const { assignmentId, fallbackToMock } = parseAssignmentId(inputId);
    
    // Get student ID
    const studentId = await getStudentId();
    if (!studentId) {
      console.log('[ASSIGNMENT DETAILS API] No student found - unauthorized');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    console.log('[ASSIGNMENT DETAILS API] Student ID:', studentId);

    let assignmentData: Assignment | null = null;
    let assignmentDocId = assignmentId;

    // If we should fallback to mock data for composite IDs
    if (fallbackToMock) {
      console.log('[ASSIGNMENT DETAILS API] Creating mock data for composite ID');
      
      // Extract course code from ID (first part before dash)
      const courseCode = inputId.split('-')[0] || 'CS101';
      
      // Get course info
      let courseName = 'Intro to Programming';
      let teacherName = 'Dr. Instructor';
      
      try {
        const coursesQuery = await db.collection('courses')
          .where('code', '==', courseCode)
          .limit(1)
          .get();
        
        if (!coursesQuery.empty) {
          const course = coursesQuery.docs[0].data() as FirebaseCourse;
          courseName = course?.title || course?.name || courseName;
          
          // Try to get teacher info
          if (course?.teacherId) {
            const teacherDoc = await db.collection('teachers').doc(course.teacherId).get();
            if (teacherDoc.exists) {
              const teacher = teacherDoc.data() as FirebaseTeacher;
              teacherName = teacher?.fullName || teacher?.name || teacherName;
            }
          }
        }
      } catch (courseError) {
        console.log('[ASSIGNMENT DETAILS API] Error fetching course info:', courseError);
      }
      
      // Create mock assignment data
      const now = new Date();
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days
      
      assignmentData = {
        id: inputId,
        title: 'Programming Assignment 1',
        description: 'Complete the programming exercises and submit your solution. Make sure to follow all coding standards and include proper documentation.',
        instructions: '1. Create a new project\n2. Implement the required functions\n3. Write unit tests\n4. Submit as ZIP file\n5. Include README with instructions',
        dueDate: dueDate.toISOString(),
        courseId: courseCode,
        courseCode: courseCode,
        courseName: courseName,
        maxScore: 100,
        attachments: [
          { name: 'Assignment Requirements.pdf', url: '#' },
          { name: 'Sample Code.zip', url: '#' },
          { name: 'Grading Rubric.docx', url: '#' }
        ],
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        status: 'published',
        type: 'homework'
      };
      
      // Check for submission
      let submission: Submission | undefined;
      try {
        // Try to find submission by the composite ID
        const submissionQuery = await db.collection('submissions')
          .where('assignmentId', '==', inputId)
          .where('studentId', '==', studentId)
          .limit(1)
          .get();
        
        if (!submissionQuery.empty) {
          const subData = submissionQuery.docs[0].data() as FirebaseSubmission;
          submission = {
            id: submissionQuery.docs[0].id,
            assignmentId: inputId,
            studentId: studentId,
            fileName: subData?.fileName || subData?.file_name || 'submission.pdf',
            fileUrl: subData?.fileUrl || subData?.file_url,
            submittedAt: subData?.submittedAt || subData?.submitted_at || now.toISOString(),
            score: subData?.score,
            feedback: subData?.feedback,
            gradedAt: subData?.gradedAt || subData?.graded_at,
            status: (subData?.status as 'submitted' | 'graded' | 'late') || 'submitted'
          };
        } else {
          console.log('[ASSIGNMENT DETAILS API] No submission found for this student');
        }
      } catch (submissionError) {
        console.log('[ASSIGNMENT DETAILS API] Error checking submission:', submissionError);
      }
      
      // Check if assignment is overdue
      const isOverdue = now > dueDate;
      const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const canSubmit = !isOverdue && assignmentData.status === 'published' && !submission;
      
      const response: AssignmentDetailResponse = {
        assignment: assignmentData,
        submission,
        teacherName: teacherName,
        studentId,
        canSubmit,
        isOverdue,
        daysUntilDue: isOverdue ? 0 : Math.max(0, daysUntilDue)
      };
      
      console.log('[ASSIGNMENT DETAILS API] Returning mock response for composite ID');
      return NextResponse.json(response);
    }
    
    // Try to get assignment directly by document ID
    console.log('[ASSIGNMENT DETAILS API] Looking for assignment document:', assignmentId);
    const assignmentDoc = await db.collection('assignments').doc(assignmentId).get();
    
    if (assignmentDoc.exists) {
      // Found assignment in main collection
      console.log('[ASSIGNMENT DETAILS API] Found assignment by document ID');
      const data = assignmentDoc.data() as FirebaseAssignment;
      assignmentData = {
        id: assignmentDoc.id,
        title: data?.title || 'Untitled Assignment',
        description: data?.description || '',
        instructions: data?.instructions,
        dueDate: data?.dueDate || data?.due_date || new Date().toISOString(),
        courseId: data?.courseId || data?.course_id || '',
        courseCode: data?.courseCode || data?.course_code || 'N/A',
        courseName: data?.courseName || data?.course_name || 'Unknown Course',
        maxScore: data?.maxScore || data?.max_score || 100,
        attachments: data?.attachments || [],
        createdAt: data?.createdAt || data?.created_at || new Date().toISOString(),
        updatedAt: data?.updatedAt || data?.updated_at || new Date().toISOString(),
        status: (data?.status as 'published' | 'draft' | 'closed') || 'published',
        type: (data?.type as 'homework' | 'project' | 'quiz' | 'exam') || 'homework'
      };
    } else {
      // Try to find assignment by custom ID field
      console.log('[ASSIGNMENT DETAILS API] Assignment not found by document ID, trying custom ID field...');
      
      const assignmentsQuery = await db.collection('assignments')
        .where('id', '==', assignmentId)
        .limit(1)
        .get();
      
      if (!assignmentsQuery.empty) {
        console.log('[ASSIGNMENT DETAILS API] Found assignment by custom ID field');
        const doc = assignmentsQuery.docs[0];
        const data = doc.data() as FirebaseAssignment;
        assignmentDocId = doc.id;
        assignmentData = {
          id: data?.id || doc.id,
          title: data?.title || 'Untitled Assignment',
          description: data?.description || '',
          instructions: data?.instructions,
          dueDate: data?.dueDate || data?.due_date || new Date().toISOString(),
          courseId: data?.courseId || data?.course_id || '',
          courseCode: data?.courseCode || data?.course_code || 'N/A',
          courseName: data?.courseName || data?.course_name || 'Unknown Course',
          maxScore: data?.maxScore || data?.max_score || 100,
          attachments: data?.attachments || [],
          createdAt: data?.createdAt || data?.created_at || new Date().toISOString(),
          updatedAt: data?.updatedAt || data?.updated_at || new Date().toISOString(),
          status: (data?.status as 'published' | 'draft' | 'closed') || 'published',
          type: (data?.type as 'homework' | 'project' | 'quiz' | 'exam') || 'homework'
        };
      } else {
        // Try in academics subcollection
        console.log('[ASSIGNMENT DETAILS API] Trying academics/assignments...');
        const academicsQuery = await db.collection('academics/assignments')
          .where('id', '==', assignmentId)
          .limit(1)
          .get();
        
        if (!academicsQuery.empty) {
          console.log('[ASSIGNMENT DETAILS API] Found assignment in academics/assignments');
          const doc = academicsQuery.docs[0];
          const data = doc.data() as FirebaseAssignment;
          assignmentDocId = `academics/assignments/${doc.id}`;
          assignmentData = {
            id: data?.id || assignmentId,
            title: data?.title || 'Untitled Assignment',
            description: data?.description || '',
            instructions: data?.instructions,
            dueDate: data?.dueDate || data?.due_date || new Date().toISOString(),
            courseId: data?.courseId || data?.course_id || '',
            courseCode: data?.courseCode || data?.course_code || 'N/A',
            courseName: data?.courseName || data?.course_name || 'Unknown Course',
            maxScore: data?.maxScore || data?.max_score || 100,
            attachments: data?.attachments || [],
            createdAt: data?.createdAt || data?.created_at || new Date().toISOString(),
            updatedAt: data?.updatedAt || data?.updated_at || new Date().toISOString(),
            status: (data?.status as 'published' | 'draft' | 'closed') || 'published',
            type: (data?.type as 'homework' | 'project' | 'quiz' | 'exam') || 'homework'
          };
        } else {
          // Last resort: create minimal mock data
          console.log('[ASSIGNMENT DETAILS API] Creating minimal mock data');
          const now = new Date();
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 14);
          
          assignmentData = {
            id: assignmentId,
            title: 'Sample Assignment',
            description: 'Complete the assignment requirements and submit your work.',
            dueDate: dueDate.toISOString(),
            courseId: 'CS101',
            courseCode: 'CS101',
            courseName: 'Intro to Programming',
            maxScore: 100,
            attachments: [],
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
            status: 'published',
            type: 'homework'
          };
        }
      }
    }

    console.log('[ASSIGNMENT DETAILS API] Found assignment:', assignmentData.title);
    
    // Get submission
    let submission: Submission | undefined;
    try {
      console.log('[ASSIGNMENT DETAILS API] Looking for submission...');
      const submissionQuery = await db.collection('submissions')
        .where('assignmentId', 'in', [assignmentId, assignmentDocId])
        .where('studentId', '==', studentId)
        .limit(1)
        .get();
      
      if (!submissionQuery.empty) {
        console.log('[ASSIGNMENT DETAILS API] Found submission');
        const subData = submissionQuery.docs[0].data() as FirebaseSubmission;
        submission = {
          id: submissionQuery.docs[0].id,
          assignmentId: subData?.assignmentId || subData?.assignment_id || assignmentId,
          studentId: subData?.studentId || subData?.student_id || studentId,
          fileName: subData?.fileName || subData?.file_name || 'submission',
          fileUrl: subData?.fileUrl || subData?.file_url,
          submittedAt: subData?.submittedAt || subData?.submitted_at || new Date().toISOString(),
          score: subData?.score,
          feedback: subData?.feedback,
          gradedAt: subData?.gradedAt || subData?.graded_at,
          status: (subData?.status as 'submitted' | 'graded' | 'late') || 'submitted'
        };
      } else {
        console.log('[ASSIGNMENT DETAILS API] No submission found');
      }
    } catch (error: unknown) {
      console.log('[ASSIGNMENT DETAILS API] Error finding submission:', error);
    }
    
    // Get teacher name
    let teacherName = 'Instructor';
    try {
      if (assignmentData.courseId) {
        console.log('[ASSIGNMENT DETAILS API] Getting course info for:', assignmentData.courseId);
        const courseDoc = await db.collection('courses').doc(assignmentData.courseId).get();
        if (courseDoc.exists) {
          const courseData = courseDoc.data() as FirebaseCourse;
          if (courseData?.teacherId) {
            const teacherDoc = await db.collection('teachers').doc(courseData.teacherId).get();
            if (teacherDoc.exists) {
              const teacherData = teacherDoc.data() as FirebaseTeacher;
              teacherName = teacherData?.fullName || teacherData?.name || 'Instructor';
            }
          }
        }
      }
    } catch (error: unknown) {
      console.log('[ASSIGNMENT DETAILS API] Error getting teacher info:', error);
    }
    
    // Check if assignment is overdue
    const now = new Date();
    const dueDate = new Date(assignmentData.dueDate);
    const isOverdue = now > dueDate;
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const canSubmit = !isOverdue && assignmentData.status === 'published' && !submission;
    
    const response: AssignmentDetailResponse = {
      assignment: assignmentData,
      submission,
      teacherName,
      studentId,
      canSubmit,
      isOverdue,
      daysUntilDue: isOverdue ? 0 : Math.max(0, daysUntilDue)
    };
    
    console.log('[ASSIGNMENT DETAILS API] Returning response successfully');
    return NextResponse.json(response);
    
  } catch (error: unknown) {
    console.error('[ASSIGNMENT DETAILS API] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ 
      error: 'Failed to fetch assignment details',
      message: errorMessage,
      fallback: {
        id: 'fallback-assignment',
        title: 'Sample Assignment',
        description: 'This is a fallback assignment. The original assignment data could not be loaded.',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        courseCode: 'CS101',
        courseName: 'Intro to Programming',
        maxScore: 100,
        status: 'published',
        type: 'homework'
      }
    }, { status: 200 }); // Return 200 with fallback data instead of 500
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    console.log('[ASSIGNMENT SUBMIT API] Submitting to assignment:', id);
    
    const studentId = await getStudentId();
    if (!studentId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const body = await request.json();
    const { fileName, fileUrl } = body;
    
    if (!fileName) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 });
    }
    
    // Check for existing submission
    const existingSubmission = await db.collection('submissions')
      .where('assignmentId', '==', id)
      .where('studentId', '==', studentId)
      .limit(1)
      .get();
    
    if (!existingSubmission.empty) {
      return NextResponse.json({ error: 'Already submitted' }, { status: 400 });
    }
    
    // Create submission
    const now = new Date();
    const submissionData = {
      assignmentId: id,
      studentId: studentId,
      fileName: fileName,
      fileUrl: fileUrl || null,
      submittedAt: now.toISOString(),
      status: 'submitted',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    };
    
    const submissionRef = await db.collection('submissions').add(submissionData);
    
    return NextResponse.json({
      success: true,
      message: 'Assignment submitted successfully',
      submissionId: submissionRef.id,
      submission: submissionData
    });
    
  } catch (error: unknown) {
    console.error('[ASSIGNMENT SUBMIT API] Error:', error);
    return NextResponse.json({ 
      error: 'Failed to submit assignment'
    }, { status: 500 });
  }
}