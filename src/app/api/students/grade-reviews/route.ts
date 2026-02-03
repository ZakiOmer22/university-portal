// app/api/students/grade-reviews/route.ts
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface GradeReview {
  id: string;
  studentId: string;
  courseId: string;
  message: string;
  attachmentFileName?: string;
  status: 'pending' | 'resolved' | 'rejected';
  createdAt: string;
  responseMessage?: string;
  responseDate?: string;
  responseBy?: string;
}

interface GradeReviewResponse {
  reviews: GradeReview[];
  total: number;
  pending: number;
  resolved: number;
  rejected: number;
}

interface NewReviewRequest {
  courseId: string;
  message: string;
  attachmentFileName?: string;
}

export async function GET() {
  try {
    console.log('[GRADE REVIEWS API] GET request started');
    
    // Get the auth token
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
        token = cookies['auth-token'];
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Verify token
    const decodedToken = await auth.verifyIdToken(token);
    const userIdFromAuth = decodedToken.uid;
    
    console.log('[GRADE REVIEWS API] User ID from auth:', userIdFromAuth);

    // Find the student ID
    const studentSnap = await db.collection('students')
      .where('userId', '==', userIdFromAuth)
      .limit(1)
      .get();

    if (studentSnap.empty) {
      console.log('[GRADE REVIEWS API] No student document found');
      return NextResponse.json(
        { reviews: [], total: 0, pending: 0, resolved: 0, rejected: 0 },
        { status: 200 }
      );
    }

    const studentDocId = studentSnap.docs[0].id;
    console.log('[GRADE REVIEWS API] Student ID:', studentDocId);

    // Try to get grade reviews
    let reviewsQuery;
    
    try {
      reviewsQuery = await db.collection('gradeReviews')
        .where('studentId', '==', studentDocId)
        .orderBy('createdAt', 'desc')
        .get();
    } catch (error) {
      console.log('[GRADE REVIEWS API] gradeReviews collection not found, returning empty');
      return NextResponse.json({
        reviews: [],
        total: 0,
        pending: 0,
        resolved: 0,
        rejected: 0
      });
    }

    const reviews: GradeReview[] = [];
    
    reviewsQuery.forEach(doc => {
      const data = doc.data();
      reviews.push({
        id: doc.id,
        studentId: data.studentId,
        courseId: data.courseId,
        message: data.message,
        attachmentFileName: data.attachmentFileName,
        status: data.status || 'pending',
        createdAt: data.createdAt,
        responseMessage: data.responseMessage,
        responseDate: data.responseDate,
        responseBy: data.responseBy
      });
    });

    // Count by status
    const pending = reviews.filter(r => r.status === 'pending').length;
    const resolved = reviews.filter(r => r.status === 'resolved').length;
    const rejected = reviews.filter(r => r.status === 'rejected').length;

    console.log(`[GRADE REVIEWS API] Returning ${reviews.length} reviews`);
    
    return NextResponse.json({
      reviews,
      total: reviews.length,
      pending,
      resolved,
      rejected
    });

  } catch (error) {
    console.error('[GRADE REVIEWS API] Error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('auth/id-token-expired')) {
        return NextResponse.json(
          { error: 'Session expired. Please log in again.' },
          { status: 401 }
        );
      }
    }
    
    return NextResponse.json({
      reviews: [],
      total: 0,
      pending: 0,
      resolved: 0,
      rejected: 0,
      error: 'Failed to load grade reviews'
    });
  }
}

export async function POST(request: Request) {
  try {
    console.log('[GRADE REVIEWS API] POST request started');
    
    // Get the auth token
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
        token = cookies['auth-token'];
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Verify token
    const decodedToken = await auth.verifyIdToken(token);
    const userIdFromAuth = decodedToken.uid;
    
    console.log('[GRADE REVIEWS API] User ID from auth:', userIdFromAuth);

    // Find the student ID
    const studentSnap = await db.collection('students')
      .where('userId', '==', userIdFromAuth)
      .limit(1)
      .get();

    if (studentSnap.empty) {
      return NextResponse.json(
        { error: 'Student profile not found' },
        { status: 404 }
      );
    }

    const studentDocId = studentSnap.docs[0].id;

    // Parse request body
    const body: NewReviewRequest = await request.json();
    
    console.log('[GRADE REVIEWS API] Request body:', body);

    // Validate required fields
    if (!body.courseId || !body.message) {
      return NextResponse.json(
        { error: 'Course ID and message are required' },
        { status: 400 }
      );
    }

    // Check if course exists
    const courseDoc = await db.collection('courses').doc(body.courseId).get();
    if (!courseDoc.exists) {
      return NextResponse.json(
        { error: 'Course not found' },
        { status: 404 }
      );
    }

    // Check for existing pending review for the same course
    const existingReviewQuery = await db.collection('gradeReviews')
      .where('studentId', '==', studentDocId)
      .where('courseId', '==', body.courseId)
      .where('status', '==', 'pending')
      .limit(1)
      .get();

    if (!existingReviewQuery.empty) {
      return NextResponse.json(
        { error: 'You already have a pending review request for this course' },
        { status: 400 }
      );
    }

    // Create the new grade review
    const newReviewData = {
      studentId: studentDocId,
      courseId: body.courseId,
      message: body.message,
      attachmentFileName: body.attachmentFileName || null,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const reviewRef = await db.collection('gradeReviews').add(newReviewData);

    console.log('[GRADE REVIEWS API] Created review with ID:', reviewRef.id);

    return NextResponse.json({
      message: 'Grade review request submitted successfully',
      reviewId: reviewRef.id
    });

  } catch (error) {
    console.error('[GRADE REVIEWS API] POST Error:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('auth/id-token-expired')) {
        return NextResponse.json(
          { error: 'Session expired. Please log in again.' },
          { status: 401 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to submit grade review request' },
      { status: 500 }
    );
  }
}