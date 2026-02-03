import { NextRequest, NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

// Helper function
const getValueOrNA = <T>(value: T | undefined | null, fallback: T | 'N/A' = 'N/A'): T | 'N/A' => {
  return value !== undefined && value !== null && value !== '' ? value : fallback;
};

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
    
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch projects from Firestore - ONLY ACTUAL DATA
    const projectsSnapshot = await db.collection('projects')
      .where('leaderId', '==', userId)
      .get();

    if (projectsSnapshot.empty) {
      return NextResponse.json({
        success: true,
        projects: [],
        count: 0,
        message: 'No projects found for this leader'
      });
    }

    const projects = projectsSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: getValueOrNA(data.title),
        description: getValueOrNA(data.description),
        difficulty: data.difficulty || 'intermediate',
        requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills : [],
        maxGroupSize: data.maxGroupSize || 4,
        minGroupSize: data.minGroupSize || 2,
        deadline: getValueOrNA(data.deadline),
        status: data.status || 'active',
        leaderId: data.leaderId || userId,
        createdAt: data.createdAt || data.created || doc.createTime?.toDate?.()?.toISOString(),
        updatedAt: data.updatedAt || data.updated || doc.updateTime?.toDate?.()?.toISOString()
      };
    });

    return NextResponse.json({
      success: true,
      projects: projects,
      count: projects.length
    });

  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch projects' 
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
    
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    
    if (!userData?.role?.includes('leader')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      title, 
      description, 
      difficulty, 
      requiredSkills, 
      maxGroupSize, 
      minGroupSize, 
      deadline, 
      status 
    } = body;

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json({ 
        success: false, 
        error: 'Title and description are required' 
      }, { status: 400 });
    }

    // Create project in Firestore
    const projectData = {
      title,
      description,
      difficulty: difficulty || 'intermediate',
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      maxGroupSize: maxGroupSize || 4,
      minGroupSize: minGroupSize || 2,
      deadline: deadline || null,
      status: status || 'active',
      leaderId: userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const projectRef = await db.collection('projects').add(projectData);

    return NextResponse.json({
      success: true,
      projectId: projectRef.id,
      message: 'Project created successfully'
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to create project' 
    }, { status: 500 });
  }
}