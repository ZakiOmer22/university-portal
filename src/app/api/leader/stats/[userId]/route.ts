import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    // Unwrap the params promise
    const { userId } = await params;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    console.log(`Fetching student data for user: ${userId}`);

    // Find user with their complete student data including all relations
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        student: {
          include: {
            department: {
              select: {
                name: true,
                faculty: true
              }
            },
            enrollments: {
              include: {
                course: {
                  select: {
                    name: true,
                    code: true,
                    credits: true
                  }
                }
              },
              where: {
                status: 'enrolled'
              }
            },
            // Get attendance records filtered by current year
            attendance: {
              where: {
                date: {
                  gte: new Date(new Date().getFullYear(), 0, 1),
                  lte: new Date(new Date().getFullYear(), 11, 31)
                }
              }
            },
            grades: true, // Get all grades
            // If you want only current semester grades:
            // grades: {
            //   where: {
            //     semester: 'Fall 2024' // Make this dynamic
            //   }
            // }
          }
        }
      }
    });

    console.log(`User found: ${!!user}, Student exists: ${!!user?.student}`);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // If user doesn't have a student record, return default stats
    if (!user.student) {
      return NextResponse.json({
        enrolledCourses: 0,
        gpa: "0.0",
        gpaLetter: "N/A",
        attendancePercentage: 0,
        semesterProgress: 0,
        department: "Not assigned",
        enrollmentYear: new Date().getFullYear(),
        universityId: "N/A"
      });
    }

    const student = user.student;
    
    // Calculate enrolled courses
    const enrolledCourses = student.enrollments.length;
    
    // Calculate GPA from all grades
    const grades = student.grades;
    const totalGradePoints = grades.reduce((sum, grade) => sum + (grade.grade || 0), 0);
    const averageGPA = grades.length > 0 ? totalGradePoints / grades.length : 0;
    
    // Calculate attendance percentage
    const attendanceRecords = student.attendance;
    const presentCount = attendanceRecords.filter(a => a.status === 'present').length;
    const attendancePercentage = attendanceRecords.length > 0 
      ? Math.round((presentCount / attendanceRecords.length) * 100)
      : 0;
    
    // Format GPA to letter grade
    const formatGPAToLetter = (gpa: number) => {
      if (gpa >= 3.7) return 'A';
      if (gpa >= 3.3) return 'A-';
      if (gpa >= 3.0) return 'B+';
      if (gpa >= 2.7) return 'B';
      if (gpa >= 2.3) return 'B-';
      if (gpa >= 2.0) return 'C+';
      if (gpa >= 1.7) return 'C';
      if (gpa >= 1.3) return 'C-';
      if (gpa >= 1.0) return 'D+';
      return 'F';
    };

    // Calculate semester progress (simplified)
    const today = new Date();
    const semesterStart = new Date(today.getFullYear(), 7, 1); // Aug 1 for Fall
    const semesterEnd = new Date(today.getFullYear() + 1, 0, 15); // Jan 15 for Spring
    
    // Adjust for current time of year
    const currentMonth = today.getMonth();
    let progress = 0;
    
    if (currentMonth >= 0 && currentMonth <= 5) { // Jan-Jun: Spring semester
      const springStart = new Date(today.getFullYear(), 0, 16); // Jan 16
      const springEnd = new Date(today.getFullYear(), 5, 30); // Jun 30
      const totalSpringDays = (springEnd.getTime() - springStart.getTime()) / (1000 * 60 * 60 * 24);
      const springDaysPassed = (today.getTime() - springStart.getTime()) / (1000 * 60 * 60 * 24);
      progress = Math.min(100, Math.max(0, Math.round((springDaysPassed / totalSpringDays) * 100)));
    } else { // Aug-Dec: Fall semester
      const fallStart = new Date(today.getFullYear(), 7, 1); // Aug 1
      const fallEnd = new Date(today.getFullYear() + 1, 0, 15); // Jan 15 next year
      const totalFallDays = (fallEnd.getTime() - fallStart.getTime()) / (1000 * 60 * 60 * 24);
      const fallDaysPassed = (today.getTime() - fallStart.getTime()) / (1000 * 60 * 60 * 24);
      progress = Math.min(100, Math.max(0, Math.round((fallDaysPassed / totalFallDays) * 100)));
    }

    return NextResponse.json({
      enrolledCourses,
      gpa: averageGPA.toFixed(1),
      gpaLetter: formatGPAToLetter(averageGPA),
      attendancePercentage,
      semesterProgress: progress,
      department: student.department?.name || "Not assigned",
      enrollmentYear: student.enrollmentDate.getFullYear(),
      universityId: student.universityId || "N/A",
      // For debugging
      debug: {
        totalGrades: grades.length,
        totalAttendance: attendanceRecords.length,
        presentCount: presentCount
      }
    });

  } catch (error) {
    console.error('Error fetching student stats:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}