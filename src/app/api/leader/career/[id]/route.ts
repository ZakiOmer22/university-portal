// app/api/students/career/[id]/route.ts - FIXED VERSION
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface CareerOpportunity {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: "Internship" | "Full-time" | "Part-time" | "Contract" | "Volunteer";
  postedDate: string;
  deadline: string;
  description: string;
  eligibility: string;
  requirements: string[];
  benefits: string[];
  salary?: string;
  applyUrl: string;
  status: "active" | "expired" | "filled";
  category: string[];
  experienceLevel: "Entry" | "Intermediate" | "Senior";
  programId?: string;
  departmentId?: string;
  departments?: string[];
  graduationYears?: string[];
  tags?: string[];
}

// FIX: Next.js 13+ uses different parameter extraction
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }  // Changed from { params } to context
) {
  try {
    // Await the params promise
    const params = await context.params;
    const careerId = params.id;
    
    console.log(`[CAREER DETAIL API] Starting request for career ID: ${careerId}`);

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
      console.log('[CAREER DETAIL API] No token found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token and get user ID
    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
      console.log(`[CAREER DETAIL API] User ID from token: ${userId}`);
    } catch (error) {
      console.error('[CAREER DETAIL API] Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    // Get user document to verify student role
    console.log(`[CAREER DETAIL API] Getting user document: ${userId}`);
    const userDoc = await db.collection('users').doc(userId).get();
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      
      // Check if user has student role
      if (userData?.role !== 'student') {
        console.log(`[CAREER DETAIL API] User role is not student: ${userData?.role}`);
        return NextResponse.json(
          { error: 'User is not a student' },
          { status: 403 }
        );
      }
    }

    // Get career opportunity from database
    console.log(`[CAREER DETAIL API] Fetching career opportunity: ${careerId}`);
    
    try {
      const oppDoc = await db.collection('career_opportunities').doc(careerId).get();
      
      if (!oppDoc.exists) {
        console.log(`[CAREER DETAIL API] Career opportunity not found: ${careerId}`);
        return NextResponse.json(
          { error: 'Career opportunity not found' },
          { status: 404 }
        );
      }

      const oppData = oppDoc.data();
      console.log(`[CAREER DETAIL API] Found career opportunity: ${oppData?.title}`);

      // Determine job type
      let type: "Internship" | "Full-time" | "Part-time" | "Contract" | "Volunteer" = "Full-time";
      if (oppData?.type) {
        const typeStr = oppData.type.toLowerCase();
        if (typeStr.includes('intern')) {
          type = "Internship";
        } else if (typeStr.includes('full') || typeStr.includes('fulltime')) {
          type = "Full-time";
        } else if (typeStr.includes('part') || typeStr.includes('parttime')) {
          type = "Part-time";
        } else if (typeStr.includes('contract') || typeStr.includes('freelance')) {
          type = "Contract";
        } else if (typeStr.includes('volunteer') || typeStr.includes('voluntary')) {
          type = "Volunteer";
        }
      }

      // Determine experience level
      let experienceLevel: "Entry" | "Intermediate" | "Senior" = "Entry";
      if (oppData?.experienceLevel) {
        const levelStr = oppData.experienceLevel.toLowerCase();
        if (levelStr.includes('entry') || levelStr.includes('fresh') || levelStr.includes('graduate')) {
          experienceLevel = "Entry";
        } else if (levelStr.includes('intermediate') || levelStr.includes('mid') || levelStr.includes('experience')) {
          experienceLevel = "Intermediate";
        } else if (levelStr.includes('senior') || levelStr.includes('lead') || levelStr.includes('expert')) {
          experienceLevel = "Senior";
        }
      }

      // Parse categories
      const categories: string[] = [];
      if (oppData?.categories && Array.isArray(oppData.categories)) {
        categories.push(...oppData.categories);
      } else if (oppData?.category) {
        categories.push(oppData.category);
      }
      
      // Add tags if available
      if (oppData?.tags && Array.isArray(oppData.tags)) {
        categories.push(...oppData.tags);
      }
      
      // Add type and experience level as categories
      if (type) {
        categories.push(type);
      }
      if (experienceLevel) {
        categories.push(experienceLevel);
      }

      // Parse requirements and benefits
      const requirements: string[] = oppData?.requirements ? 
        (Array.isArray(oppData.requirements) ? oppData.requirements : [oppData.requirements]) : [];
      
      const benefits: string[] = oppData?.benefits ? 
        (Array.isArray(oppData.benefits) ? oppData.benefits : [oppData.benefits]) : [];

      // Format dates
      let postedDate = new Date().toISOString();
      let deadline = new Date().toISOString();
      
      try {
        if (oppData?.postedDate) {
          postedDate = oppData.postedDate.toDate ? oppData.postedDate.toDate().toISOString() : new Date(oppData.postedDate).toISOString();
        }
        
        if (oppData?.deadline) {
          deadline = oppData.deadline.toDate ? oppData.deadline.toDate().toISOString() : new Date(oppData.deadline).toISOString();
        }
      } catch (dateError) {
        console.log(`[CAREER DETAIL API] Error parsing dates:`, dateError);
      }

      const opportunity: CareerOpportunity = {
        id: careerId,
        title: oppData?.title || 'No Title',
        company: oppData?.company || oppData?.organization || 'Unknown Company',
        companyLogo: oppData?.companyLogo || oppData?.logoUrl || oppData?.logo || '',
        location: oppData?.location || 'Remote',
        type,
        postedDate,
        deadline,
        description: oppData?.description || oppData?.summary || oppData?.details || '',
        eligibility: oppData?.eligibility || oppData?.qualifications || oppData?.requirementsText || 'Open to all qualified candidates',
        requirements,
        benefits,
        salary: oppData?.salary || oppData?.compensation || oppData?.stipend,
        applyUrl: oppData?.applyUrl || oppData?.applicationLink || oppData?.link || '#',
        status: oppData?.status || 'active',
        category: [...new Set(categories)], // Remove duplicates
        experienceLevel,
        programId: oppData?.programId,
        departmentId: oppData?.departmentId,
        departments: oppData?.departments,
        graduationYears: oppData?.graduationYears,
        tags: oppData?.tags
      };

      console.log(`[CAREER DETAIL API] Returning career opportunity: ${opportunity.title}`);

      return NextResponse.json({
        opportunity,
        timestamp: new Date().toISOString(),
        message: 'Career opportunity retrieved successfully'
      });

    } catch (error) {
      console.log('[CAREER DETAIL API] Error fetching career opportunity:', error);
      return NextResponse.json(
        { error: 'Failed to retrieve career opportunity' },
        { status: 500 }
      );
    }

  } catch (error: unknown) {
    console.error('[CAREER DETAIL API] Unhandled error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    
    return NextResponse.json({ 
      error: errorMessage,
      message: 'Failed to retrieve career opportunity'
    }, { status: 500 });
  }
}