// app/api/students/career/route.ts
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
}

export async function GET() {
  try {
    console.log('[CAREER API] Starting career opportunities request');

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
      console.log('[CAREER API] No token found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify token and get user ID
    let userId: string;
    try {
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
      console.log(`[CAREER API] User ID from token: ${userId}`);
    } catch (error) {
      console.error('[CAREER API] Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    // Get user document to get student information
    console.log(`[CAREER API] Getting user document: ${userId}`);
    const userDoc = await db.collection('users').doc(userId).get();
    
    let studentExists = false;
    let studentProgramId = 'CS-BSC'; // Default program ID
    let studentDepartmentId: string | undefined;
    let studentName = 'Student';
    
    if (userDoc.exists) {
      const userData = userDoc.data();
      
      // Check if user has student role
      if (userData?.role !== 'student') {
        console.log(`[CAREER API] User role is not student: ${userData?.role}`);
        return NextResponse.json(
          { 
            opportunities: [],
            total: 0,
            message: 'User is not a student'
          }, 
          { status: 200 }
        );
      }
      
      studentExists = true;
      studentName = userData.fullName || 'Student';
      
      // Get student's program ID from student document
      try {
        const studentQuery = await db.collection('students')
          .where('userId', '==', userId)
          .limit(1)
          .get();
        
        if (!studentQuery.empty) {
          const studentDoc = studentQuery.docs[0];
          const studentData = studentDoc.data();
          
          // Get program ID (CS-BSC or similar)
          if (studentData.programId) {
            studentProgramId = studentData.programId;
          }
          
          // Get department ID if available
          if (studentData.departmentId) {
            studentDepartmentId = studentData.departmentId;
          }
          
          console.log(`[CAREER API] Student program ID: ${studentProgramId}, Department ID: ${studentDepartmentId}`);
        }
      } catch (studentError) {
        console.log('[CAREER API] Error fetching student data:', studentError);
      }
    } else {
      // Create user document if it doesn't exist
      console.log(`[CAREER API] User document not found, creating one`);
      try {
        const firebaseUser = await auth.getUser(userId);
        const newUser = {
          uid: userId,
          email: firebaseUser.email || '',
          fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
          role: 'student',
          isApproved: true,
          isActive: true,
          profileImage: firebaseUser.photoURL || '',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        await db.collection('users').doc(userId).set(newUser);
        console.log(`[CAREER API] Created user document`);
        studentExists = true;
      } catch (createError) {
        console.error('[CAREER API] Failed to create user document:', createError);
        // Continue with default values
      }
    }

    // Get career opportunities from database
    const opportunities: CareerOpportunity[] = [];
    
    console.log(`[CAREER API] Searching for opportunities in career_opportunities collection`);
    
    try {
      // Get ALL documents from career_opportunities collection
      const opportunitiesQuery = await db.collection('career_opportunities').get();
      console.log(`[CAREER API] Found ${opportunitiesQuery.size} total documents in career_opportunities`);

      if (!opportunitiesQuery.empty) {
        const now = new Date();
        
        for (const oppDoc of opportunitiesQuery.docs) {
          const oppData = oppDoc.data();
          const oppId = oppDoc.id;

          console.log(`[CAREER API] Processing opportunity ${oppId}:`, {
            title: oppData.title,
            status: oppData.status,
            programId: oppData.programId,
            studentProgramId
          });

          // Filter client-side for active status
          if (oppData.status !== 'active') {
            console.log(`[CAREER API] Skipping ${oppId} - status is ${oppData.status}, not active`);
            continue;
          }

          // Filter client-side for future deadlines
          try {
            let deadlineDate: Date;
            if (oppData.deadline?.toDate) {
              deadlineDate = oppData.deadline.toDate();
            } else if (oppData.deadline) {
              deadlineDate = new Date(oppData.deadline);
            } else {
              // If no deadline, set a far future date
              deadlineDate = new Date('2099-12-31');
            }
            
            // Check if deadline is in the past
            if (deadlineDate < now) {
              console.log(`[CAREER API] Skipping ${oppId} - deadline ${deadlineDate} is in the past`);
              continue;
            }
          } catch (dateError) {
            console.log(`[CAREER API] Error parsing deadline for ${oppId}:`, dateError);
            continue;
          }

          // Check if opportunity matches student's program
          // Opportunity should have programId OR be for all programs
          if (oppData.programId && oppData.programId !== studentProgramId) {
            console.log(`[CAREER API] Skipping opportunity ${oppId} - program mismatch: ${oppData.programId} vs ${studentProgramId}`);
            continue;
          }
          
          // Check department matching - SIMPLIFIED: If opportunity has departments array, check if student's department is in it
          // Handle both array and string formats
          let departmentsArray: string[] = [];
          
          if (oppData.departments) {
            if (Array.isArray(oppData.departments)) {
              departmentsArray = oppData.departments;
            } else if (typeof oppData.departments === 'string') {
              // If it's a comma-separated string, split it
              departmentsArray = oppData.departments.split(',').map(d => d.trim());
            }
          }
          
          // If departments array exists and has items, check if student's department matches
          if (departmentsArray.length > 0 && studentDepartmentId) {
            // Normalize department names for comparison
            const normalizedStudentDept = studentDepartmentId.toLowerCase().trim();
            const hasMatchingDept = departmentsArray.some(dept => {
              const normalizedDept = dept.toLowerCase().trim();
              // Check for exact match or partial match
              return normalizedDept === normalizedStudentDept || 
                     normalizedDept.includes(normalizedStudentDept) ||
                     normalizedStudentDept.includes(normalizedDept);
            });
            
            if (!hasMatchingDept) {
              console.log(`[CAREER API] Skipping ${oppId} - department mismatch. Student: ${studentDepartmentId}, Opportunity departments: ${departmentsArray.join(', ')}`);
              continue;
            }
          }

          console.log(`[CAREER API] Adding opportunity ${oppId} to results`);

          // Determine job type
          let type: "Internship" | "Full-time" | "Part-time" | "Contract" | "Volunteer" = "Full-time";
          if (oppData.type) {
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
          if (oppData.experienceLevel) {
            const levelStr = oppData.experienceLevel.toLowerCase();
            if (levelStr.includes('entry') || levelStr.includes('fresh') || levelStr.includes('graduate')) {
              experienceLevel = "Entry";
            } else if (levelStr.includes('intermediate') || levelStr.includes('mid') || levelStr.includes('experience')) {
              experienceLevel = "Intermediate";
            } else if (levelStr.includes('senior') || levelStr.includes('lead') || levelStr.includes('expert')) {
              experienceLevel = "Senior";
            }
          }

          // Parse categories - use categories array if available, otherwise create from tags
          const categories: string[] = [];
          if (oppData.categories && Array.isArray(oppData.categories)) {
            categories.push(...oppData.categories);
          }
          
          // Add type to categories
          if (type) {
            categories.push(type);
          }
          
          // Add experience level to categories
          if (experienceLevel) {
            categories.push(experienceLevel);
          }
          
          // Add departments to categories if available
          if (departmentsArray.length > 0) {
            categories.push(...departmentsArray);
          }

          // Parse requirements and benefits
          const requirements: string[] = oppData.requirements ? 
            (Array.isArray(oppData.requirements) ? oppData.requirements : [oppData.requirements]) : [];
          
          const benefits: string[] = oppData.benefits ? 
            (Array.isArray(oppData.benefits) ? oppData.benefits : [oppData.benefits]) : [];

          // Format dates
          let postedDate = new Date().toISOString();
          let deadline = new Date().toISOString();
          
          try {
            if (oppData.postedDate) {
              postedDate = oppData.postedDate.toDate ? oppData.postedDate.toDate().toISOString() : new Date(oppData.postedDate).toISOString();
            }
            
            if (oppData.deadline) {
              deadline = oppData.deadline.toDate ? oppData.deadline.toDate().toISOString() : new Date(oppData.deadline).toISOString();
            }
          } catch (dateError) {
            console.log(`[CAREER API] Error parsing dates:`, dateError);
          }

          const opportunity: CareerOpportunity = {
            id: oppId,
            title: oppData.title || 'No Title',
            company: oppData.company || oppData.organization || 'Unknown Company',
            companyLogo: oppData.companyLogo || oppData.logoUrl || oppData.logo || '',
            location: oppData.location || 'Remote',
            type,
            postedDate,
            deadline,
            description: oppData.description || oppData.summary || oppData.details || '',
            eligibility: oppData.eligibility || oppData.qualifications || oppData.requirementsText || 'Open to all qualified candidates',
            requirements,
            benefits,
            salary: oppData.salary || oppData.compensation || oppData.stipend,
            applyUrl: oppData.applyUrl || oppData.applicationLink || oppData.link || '#',
            status: oppData.status || 'active',
            category: [...new Set(categories)], // Remove duplicates
            experienceLevel,
            programId: oppData.programId,
            departmentId: oppData.departmentId
          };

          opportunities.push(opportunity);
        }
      } else {
        console.log('[CAREER API] Collection is empty');
      }
    } catch (error) {
      console.log('[CAREER API] Error fetching career opportunities:', error);
      // Return empty array instead of error
      return NextResponse.json({
        opportunities: [],
        total: 0,
        activeCount: 0,
        internshipCount: 0,
        fullTimeCount: 0,
        partTimeCount: 0,
        contractCount: 0,
        volunteerCount: 0,
        entryLevelCount: 0,
        timestamp: new Date().toISOString(),
        message: 'No career opportunities available'
      });
    }

    console.log(`[CAREER API] After processing: ${opportunities.length} opportunities found`);

    // If still no opportunities, check what's in the collection
    if (opportunities.length === 0) {
      try {
        const allDocs = await db.collection('career_opportunities').get();
        console.log('[CAREER API] All documents in collection:');
        allDocs.forEach(doc => {
          console.log(`  - ${doc.id}:`, doc.data());
        });
      } catch (err) {
        console.log('[CAREER API] Error listing all documents:', err);
      }
    }

    // Sort by deadline (soonest first) then by posted date (newest first)
    opportunities.sort((a, b) => {
      // First sort by deadline
      const deadlineDiff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      if (deadlineDiff !== 0) return deadlineDiff;
      
      // Then sort by posted date (newest first)
      return new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime();
    });

    console.log(`[CAREER API] Returning ${opportunities.length} opportunities for ${studentName}`);

    // Calculate statistics
    const activeCount = opportunities.length;
    const internshipCount = opportunities.filter(opp => opp.type === "Internship").length;
    const fullTimeCount = opportunities.filter(opp => opp.type === "Full-time").length;
    const partTimeCount = opportunities.filter(opp => opp.type === "Part-time").length;
    const contractCount = opportunities.filter(opp => opp.type === "Contract").length;
    const volunteerCount = opportunities.filter(opp => opp.type === "Volunteer").length;
    const entryLevelCount = opportunities.filter(opp => opp.experienceLevel === "Entry").length;

    return NextResponse.json({
      opportunities: opportunities,
      total: opportunities.length,
      activeCount,
      internshipCount,
      fullTimeCount,
      partTimeCount,
      contractCount,
      volunteerCount,
      entryLevelCount,
      timestamp: new Date().toISOString(),
      message: opportunities.length === 0 ? 'No career opportunities found' : 'Career opportunities retrieved successfully',
      userInfo: {
        programId: studentProgramId,
        departmentId: studentDepartmentId,
        name: studentName
      }
    });

  } catch (error: unknown) {
    console.error('[CAREER API] Unhandled error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    
    return NextResponse.json({ 
      error: errorMessage,
      opportunities: [],
      total: 0,
      activeCount: 0,
      internshipCount: 0,
      fullTimeCount: 0,
      message: 'Failed to retrieve career opportunities'
    }, { status: 500 });
  }
}