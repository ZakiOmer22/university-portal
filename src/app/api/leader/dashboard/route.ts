import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';
import { QuerySnapshot, DocumentData, DocumentSnapshot } from 'firebase-admin/firestore';

interface LeaderDashboardData {
  analytics: {
    managedStudents: number;
    coursesSupervised: number;
    pendingAssignments: number;
    leadershipScore: number;
  };
  courses: {
    id: string;
    code: string;
    name: string;
    instructor: string;
    currentGrade: number;
    nextAssignmentDue?: string;
    creditHours: number;
  }[];
  assignments: {
    id: string;
    title: string;
    dueDate: string;
    courseId: string;
    status: "pending" | "completed" | "overdue";
    courseName: string;
  }[];
  announcements: {
    id: string;
    title: string;
    date: string;
    message: string;
    type: "info" | "warning" | "urgent";
  }[];
  attendance?: {
    present: number;
    absent: number;
    late: number;
    total: number;
  };
}

interface LeaderData {
  userId?: string;
  fullName?: string;
  email?: string;
  role?: string;
  leadershipScore?: number;
  position?: string;
  department?: string;
  joinDate?: string;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface StudentDoc {
  id: string;
  data: () => DocumentData;
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  
  return cookieHeader.split(';').reduce((acc, cookie) => {
    const [name, value] = cookie.trim().split('=');
    if (name && value) {
      acc[name] = decodeURIComponent(value);
    }
    return acc;
  }, {} as Record<string, string>);
}

export async function GET() {
  try {
    console.log('[LEADER DASHBOARD API] Starting data fetch...');
    
    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    let token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      const cookieHeader = headersList.get('cookie');
      const cookies = parseCookies(cookieHeader);
      token = cookies['auth-token'];
    }
    
    if (!token) {
      console.log('[LEADER DASHBOARD API] No token found - Unauthorized');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;
    console.log(`[LEADER DASHBOARD API] User ID: ${userId}`);

    // Get user info
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      console.log(`[LEADER DASHBOARD API] User not found for ID: ${userId}`);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    console.log(`[LEADER DASHBOARD API] User found: ${userData?.fullName || 'Unknown'}`);
    console.log(`[LEADER DASHBOARD API] User role: ${userData?.role || 'No role'}`);

    // Check if user is actually a leader
    if (userData?.role !== 'leader') {
      console.log(`[LEADER DASHBOARD API] User role is ${userData?.role}, not leader`);
      // Return empty data but not an error
      const emptyDashboard: LeaderDashboardData = {
        analytics: {
          managedStudents: 0,
          coursesSupervised: 0,
          pendingAssignments: 0,
          leadershipScore: 0
        },
        courses: [],
        assignments: [],
        announcements: [],
        attendance: {
          present: 0,
          absent: 0,
          late: 0,
          total: 0
        }
      };
      
      return NextResponse.json({
        success: true,
        dashboard: emptyDashboard,
        message: 'No leader data found, showing empty dashboard'
      });
    }

    console.log('[LEADER DASHBOARD API] Fetching leader data...');
    
    // Get leader data - create default if doesn't exist
    const leaderRef = db.collection('leaders').doc(userId);
    const leaderDoc = await leaderRef.get();
    
    let leaderData: LeaderData = {};
    if (!leaderDoc.exists) {
      console.log(`[LEADER DASHBOARD API] Creating default leader data for ${userId}`);
      
      // Create default leader data
      const defaultLeaderData: LeaderData = {
        userId: userId,
        fullName: userData.fullName || 'Leader',
        email: userData.email || '',
        role: 'leader',
        leadershipScore: 0,
        position: 'Team Leader',
        department: 'General',
        joinDate: new Date().toISOString().split('T')[0],
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await leaderRef.set(defaultLeaderData);
      leaderData = defaultLeaderData;
      console.log('[LEADER DASHBOARD API] Default leader data created');
    } else {
      leaderData = leaderDoc.data() as LeaderData || {};
      console.log(`[LEADER DASHBOARD API] Leader data found`);
    }

    // 1. FETCH COURSES SUPERVISED BY THIS LEADER
    console.log('[LEADER DASHBOARD API] Fetching supervised courses...');
    const coursesQuery = await db.collection('courses')
      .where('supervisorId', '==', userId)
      .get();

    console.log(`[LEADER DASHBOARD API] Found ${coursesQuery.size} supervised courses`);
    
    const courses = coursesQuery.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        code: data.code || `C${doc.id.slice(0, 4)}`,
        name: data.title || data.name || 'Unnamed Course',
        instructor: data.instructor || 'Not Assigned',
        currentGrade: data.averageGrade || 0,
        nextAssignmentDue: data.nextAssignment || data.dueDate,
        creditHours: data.creditHours || 3
      };
    });

    // 2. FETCH ASSIGNMENTS FROM SUPERVISED COURSES
    console.log('[LEADER DASHBOARD API] Fetching assignments...');
    const assignmentsData: Array<{
      id: string;
      title: string;
      dueDate: string;
      courseId: string;
      status: "pending" | "completed" | "overdue";
      courseName: string;
    }> = [];

    for (const courseDoc of coursesQuery.docs) {
      const courseData = courseDoc.data();
      const assignmentsQuery = await db.collection('assignments')
        .where('courseId', '==', courseDoc.id)
        .where('status', 'in', ['pending', 'overdue'])
        .limit(3)
        .get();

      console.log(`[LEADER DASHBOARD API] Course ${courseDoc.id}: ${assignmentsQuery.size} assignments`);
      
      assignmentsQuery.docs.forEach(doc => {
        const data = doc.data();
        const dueDate = data.dueDate || data.due || new Date().toISOString();
        const now = new Date();
        const due = new Date(dueDate);
        const status: "pending" | "completed" | "overdue" = 
          data.status === 'completed' ? 'completed' :
          due < now ? 'overdue' : 'pending';

        assignmentsData.push({
          id: doc.id,
          title: data.title || 'Untitled Assignment',
          dueDate,
          courseId: courseDoc.id,
          status,
          courseName: courseData.title || courseData.name || 'Unknown Course'
        });
      });
    }

    // 3. FETCH ANNOUNCEMENTS - FALLBACK TO ALL IF NONE FOR LEADERS
    console.log('[LEADER DASHBOARD API] Fetching announcements...');
    let announcementsQuery: QuerySnapshot<DocumentData>;
    
    try {
      announcementsQuery = await db.collection('announcements')
        .where('audience', 'in', ['all', 'leaders'])
        .orderBy('date', 'desc')
        .limit(3)
        .get();
    } catch (error) {
      // If query fails, try without audience filter
      console.log('[LEADER DASHBOARD API] Announcements query failed, trying without audience filter');
      announcementsQuery = await db.collection('announcements')
        .orderBy('date', 'desc')
        .limit(3)
        .get();
    }

    console.log(`[LEADER DASHBOARD API] Found ${announcementsQuery.size} announcements`);

    const announcements = announcementsQuery.docs.map(doc => {
      const data = doc.data();
      const priority = data.priority?.toLowerCase();
      let type: "info" | "warning" | "urgent" = "info";
      
      if (priority === 'high' || data.type === 'urgent') {
        type = "urgent";
      } else if (priority === 'medium' || data.type === 'warning') {
        type = "warning";
      }

      return {
        id: doc.id,
        title: data.title || 'Announcement',
        date: data.date || new Date().toISOString().split('T')[0],
        message: data.message || data.content || '',
        type
      };
    });

    // 4. COUNT STUDENTS UNDER SUPERVISION
    console.log('[LEADER DASHBOARD API] Counting managed students...');
    let managedStudentsCount = 0;
    let studentDocs: StudentDoc[] = [];
    
    try {
      const studentsQuery = await db.collection('students')
        .where('supervisorId', '==', userId)
        .get();
      
      managedStudentsCount = studentsQuery.size;
      studentDocs = studentsQuery.docs.map(doc => ({
        id: doc.id,
        data: doc.data
      }));
      console.log(`[LEADER DASHBOARD API] Found ${managedStudentsCount} managed students`);
    } catch (error) {
      console.log('[LEADER DASHBOARD API] Students query failed, defaulting to 0');
      managedStudentsCount = 0;
      studentDocs = [];
    }

    // 5. CALCULATE ATTENDANCE FROM SUPERVISED STUDENTS
    console.log('[LEADER DASHBOARD API] Calculating attendance...');
    let presentTotal = 0;
    let absentTotal = 0;
    let lateTotal = 0;
    let totalSessions = 0;

    if (managedStudentsCount > 0) {
      for (const studentDoc of studentDocs) {
        try {
          const attendanceQuery = await db.collection('attendance')
            .where('studentId', '==', studentDoc.id)
            .where('date', '>=', new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString())
            .get();

          console.log(`[LEADER DASHBOARD API] Student ${studentDoc.id}: ${attendanceQuery.size} attendance records`);
          
          attendanceQuery.docs.forEach(attDoc => {
            const attData = attDoc.data();
            const status = attData.status?.toLowerCase();
            
            if (status === 'present') presentTotal++;
            else if (status === 'absent') absentTotal++;
            else if (status === 'late') lateTotal++;
            
            totalSessions++;
          });
        } catch (error) {
          console.log(`[LEADER DASHBOARD API] Error fetching attendance for student ${studentDoc.id}:`, error);
        }
      }
    }

    console.log(`[LEADER DASHBOARD API] Attendance: ${presentTotal} present, ${absentTotal} absent, ${lateTotal} late (${totalSessions} total)`);

    // 6. COMPILE DASHBOARD DATA
    const dashboardData: LeaderDashboardData = {
      analytics: {
        managedStudents: managedStudentsCount,
        coursesSupervised: coursesQuery.size,
        pendingAssignments: assignmentsData.filter(a => a.status === 'pending').length,
        leadershipScore: leaderData.leadershipScore || 0
      },
      courses,
      assignments: assignmentsData.slice(0, 5),
      announcements,
      ...(totalSessions > 0 && {
        attendance: {
          present: presentTotal,
          absent: absentTotal,
          late: lateTotal,
          total: totalSessions
        }
      })
    };

    console.log('[LEADER DASHBOARD API] Dashboard data compiled successfully');
    console.log(`[LEADER DASHBOARD API] Final counts:`);
    console.log(`  - Managed Students: ${dashboardData.analytics.managedStudents}`);
    console.log(`  - Supervised Courses: ${dashboardData.analytics.coursesSupervised}`);
    console.log(`  - Pending Assignments: ${dashboardData.analytics.pendingAssignments}`);
    console.log(`  - Courses to display: ${dashboardData.courses.length}`);
    console.log(`  - Assignments to display: ${dashboardData.assignments.length}`);
    console.log(`  - Announcements to display: ${dashboardData.announcements.length}`);
    console.log(`  - Attendance data: ${dashboardData.attendance ? 'Yes' : 'No'}`);

    return NextResponse.json({
      success: true,
      dashboard: dashboardData
    });

  } catch (error) {
    console.error('[LEADER DASHBOARD API] Error:', error);
    
    // Return empty dashboard on error
    const emptyDashboard: LeaderDashboardData = {
      analytics: {
        managedStudents: 0,
        coursesSupervised: 0,
        pendingAssignments: 0,
        leadershipScore: 0
      },
      courses: [],
      assignments: [],
      announcements: [],
      attendance: {
        present: 0,
        absent: 0,
        late: 0,
        total: 0
      }
    };
    
    return NextResponse.json({
      success: true,
      dashboard: emptyDashboard,
      message: 'Error occurred, showing empty dashboard'
    });
  }
}