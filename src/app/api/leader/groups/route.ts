import { NextRequest, NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

interface StudentData {
  id: string;
  fullName?: string;
  name?: string;
  email?: string;
  studentId?: string;
  studentNumber?: string;
  profilePicture?: string;
  photoURL?: string;
  skills?: string[];
  grade?: number;
  averageGrade?: number;
  attendance?: number;
  attendancePercentage?: number;
}

interface GroupData {
  id: string;
  name: string;
  projectId: string;
  projectTitle: string;
  studentIds: string[];
  status: string;
  created: string;
  notes?: string;
  performanceScore?: number;
}

export async function GET(request: NextRequest) {
  try {
    // Authentication
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Check if user is a leader
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch groups from Firestore
    const groupsSnapshot = await db.collection('groups')
      .where('leaderId', '==', userId)
      .get();

    // Fetch student data for each group
    const groups = await Promise.all(groupsSnapshot.docs.map(async (doc) => {
      const data = doc.data() as GroupData;
      
      // Fetch students for this group
      const studentPromises = (data.studentIds || []).map(async (studentId: string) => {
        try {
          const studentDoc = await db.collection('users').doc(studentId).get();
          const studentData = studentDoc.data() as StudentData;
          
          return {
            id: studentId,
            fullName: studentData?.fullName || studentData?.name || 'Unknown',
            email: studentData?.email || '',
            studentId: studentData?.studentId || studentData?.studentNumber || '',
            profilePicture: studentData?.profilePicture || studentData?.photoURL || '',
            skills: Array.isArray(studentData?.skills) ? studentData.skills : [],
            grade: studentData?.grade || studentData?.averageGrade || 0,
            attendance: studentData?.attendance || studentData?.attendancePercentage || 0
          };
        } catch (error) {
          console.error(`Error fetching student ${studentId}:`, error);
          return {
            id: studentId,
            fullName: 'Unknown Student',
            email: '',
            studentId: '',
            profilePicture: '',
            skills: [],
            grade: 0,
            attendance: 0
          };
        }
      });

      const students = await Promise.all(studentPromises);

      return {
        id: doc.id,
        name: data.name || '',
        projectId: data.projectId || '',
        projectTitle: data.projectTitle || '',
        students: students,
        status: data.status || 'draft',
        created: data.created || new Date().toISOString(),
        notes: data.notes || '',
        performanceScore: data.performanceScore || 0
      };
    }));

    return NextResponse.json({
      success: true,
      groups: groups
    });

  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch groups' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Check if user is a leader
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, projectId, projectTitle, studentIds, status, notes } = body;

    // Validate required fields
    if (!name || !projectId || !projectTitle || !studentIds || !Array.isArray(studentIds)) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required fields: name, projectId, projectTitle, or studentIds' 
      }, { status: 400 });
    }

    // Create group in Firestore
    const groupRef = await db.collection('groups').add({
      name,
      projectId,
      projectTitle,
      studentIds,
      status: status || 'draft',
      notes: notes || '',
      leaderId: userId,
      created: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      groupId: groupRef.id,
      message: 'Group created successfully'
    });

  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to create group' 
    }, { status: 500 });
  }
}