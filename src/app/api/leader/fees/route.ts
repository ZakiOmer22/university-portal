// app/api/students/fees/route.ts
import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

interface FeeItem {
    id: string;
    description: string;
    amount: number;
    dueDate: string;
    semester: number;
    academicYear: string;
    status: "paid" | "partial" | "unpaid" | "overdue" | "waived";
    category: "tuition" | "lab" | "library" | "activity" | "technology" | "other";
    paidAmount: number;
    balance: number;
    createdAt: string;
    updatedAt: string;
}

interface PaymentRecord {
    id: string;
    feeId: string;
    paymentDate: string;
    amountPaid: number;
    method: "bank_transfer" | "credit_card" | "cash" | "online";
    referenceNumber: string;
    status: "completed" | "pending" | "failed";
    receiptUrl?: string;
    remarks?: string;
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
    createdAt?: Date;
    updatedAt?: Date;
}

export async function GET() {
    try {
        console.log('[FEES API] Starting fees request');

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
            console.log('[FEES API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[FEES API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[FEES API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Get user document
        console.log(`[FEES API] Getting user document: ${userId}`);
        const userDoc = await db.collection('users').doc(userId).get();
        
        let userData: UserDocument;
        
        if (userDoc.exists) {
            const docData = userDoc.data();
            if (!docData) {
                throw new Error('User document data is null');
            }
            userData = docData as UserDocument;
            console.log(`[FEES API] Found existing user document`);
        } else {
            // Create user document if it doesn't exist
            console.log(`[FEES API] User document not found, creating one`);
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
                    studentId: `STU-${Date.now().toString().slice(-6)}`
                };
                
                await db.collection('users').doc(userId).set(userData);
                console.log(`[FEES API] Created new user document`);
            } catch (createError) {
                console.error('[FEES API] Failed to create user document:', createError);
                return NextResponse.json({
                    fees: [],
                    payments: [],
                    summary: {
                        totalDue: 0,
                        totalPaid: 0,
                        totalBalance: 0,
                        paidFees: 0,
                        unpaidFees: 0,
                        partialFees: 0,
                        overdueFees: 0
                    },
                    message: "No fees data found"
                });
            }
        }
        
        console.log('[FEES API] User data:', {
            id: userId,
            role: userData?.role,
            name: userData?.fullName,
            email: userData?.email,
            studentId: userData?.studentId
        });
        
        // Check if user is a student
        if (userData?.role !== 'student') {
            console.log(`[FEES API] User role is not student: ${userData?.role}`);
            return NextResponse.json(
                { 
                    fees: [],
                    payments: [],
                    summary: {
                        totalDue: 0,
                        totalPaid: 0,
                        totalBalance: 0,
                        paidFees: 0,
                        unpaidFees: 0,
                        partialFees: 0,
                        overdueFees: 0
                    },
                    message: "User is not a student"
                }, 
                { status: 200 }
            );
        }

        console.log('[FEES API] User is a student, fetching fees and payments...');

        const fees: FeeItem[] = [];
        const payments: PaymentRecord[] = [];
        
        // Look for student ID in students collection
        let studentId = userId;
        let studentNumber = userData.studentId || `STU-${Date.now().toString().slice(-6)}`;
        
        try {
            const studentQuery = await db.collection('students')
                .where('userId', '==', userId)
                .limit(1)
                .get();
            
            if (!studentQuery.empty) {
                const studentData = studentQuery.docs[0].data();
                studentId = studentQuery.docs[0].id;
                studentNumber = studentData?.studentId || studentData?.registrationNumber || studentNumber;
                console.log(`[FEES API] Found student document: ${studentId}, Student Number: ${studentNumber}`);
            }
        } catch (error) {
            console.log('[FEES API] Could not fetch student document:', error);
        }

        // Look for fees in different collections
        const feeCollections = [
            'fees',
            'student_fees',
            'tuition_fees',
            'financial_records',
            'fee_structure'
        ];

        let foundFeeData = false;
        
        for (const collectionName of feeCollections) {
            try {
                console.log(`[FEES API] Searching in collection: ${collectionName}`);
                
                // Try querying with studentId first (document ID)
                let feesQuery = await db.collection(collectionName)
                    .where('studentId', '==', studentId)
                    .get();

                if (feesQuery.empty) {
                    // Try with student number
                    feesQuery = await db.collection(collectionName)
                        .where('studentNumber', '==', studentNumber)
                        .get();
                }

                if (!feesQuery.empty) {
                    console.log(`[FEES API] Found ${feesQuery.size} fee records in ${collectionName}`);
                    foundFeeData = true;
                    
                    for (const feeDoc of feesQuery.docs) {
                        const feeData = feeDoc.data();
                        
                        // Determine fee status based on paid amount and due date
                        const amount = feeData.amount || feeData.totalAmount || feeData.feeAmount || 0;
                        const paidAmount = feeData.paidAmount || feeData.amountPaid || feeData.paid || 0;
                        const balance = Math.max(0, amount - paidAmount);
                        
                        let status: FeeItem["status"] = "unpaid";
                        if (feeData.waived === true || feeData.status === 'waived') {
                            status = "waived";
                        } else if (paidAmount >= amount) {
                            status = "paid";
                        } else if (paidAmount > 0) {
                            status = "partial";
                        }
                        
                        // Check if overdue
                        let dueDate = new Date();
                        try {
                            if (feeData.dueDate?.toDate) {
                                dueDate = feeData.dueDate.toDate();
                            } else if (feeData.dueDate) {
                                dueDate = new Date(feeData.dueDate);
                            } else if (feeData.dueDateString) {
                                dueDate = new Date(feeData.dueDateString);
                            }
                        } catch (dateError) {
                            console.log('[FEES API] Error parsing due date:', dateError);
                        }
                        
                        if (status !== "paid" && status !== "waived" && dueDate < new Date()) {
                            status = "overdue";
                        }
                        
                        // Determine category
                        let category: FeeItem["category"] = "other";
                        const description = (feeData.description || feeData.feeType || '').toLowerCase();
                        if (description.includes('tuition') || description.includes('fee')) {
                            category = "tuition";
                        } else if (description.includes('lab') || description.includes('laboratory')) {
                            category = "lab";
                        } else if (description.includes('library') || description.includes('book')) {
                            category = "library";
                        } else if (description.includes('activity') || description.includes('student') || description.includes('sports')) {
                            category = "activity";
                        } else if (description.includes('tech') || description.includes('computer') || description.includes('internet')) {
                            category = "technology";
                        }
                        
                        // Get semester and academic year
                        const semester = feeData.semester || feeData.term || 1;
                        const academicYear = feeData.academicYear || feeData.year || feeData.session || '2024-2025';
                        
                        const fee: FeeItem = {
                            id: feeDoc.id,
                            description: feeData.description || feeData.feeType || feeData.title || 'University Fee',
                            amount,
                            dueDate: dueDate.toISOString(),
                            semester,
                            academicYear,
                            status,
                            category,
                            paidAmount,
                            balance,
                            createdAt: feeData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
                            updatedAt: feeData.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
                        };
                        
                        fees.push(fee);
                    }
                    
                    break; // Exit loop after finding fees
                }
            } catch (error) {
                console.log(`[FEES API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // If no fees found, generate sample fees for demonstration
        if (!foundFeeData) {
            console.log('[FEES API] No fees found, generating sample fees for demonstration');
            
            // Generate sample fees for current and next semester
            const currentYear = new Date().getFullYear();
            const currentMonth = new Date().getMonth();
            const currentSemester = currentMonth < 6 ? 1 : 2; // Jan-Jun = Sem 1, Jul-Dec = Sem 2
            
            const sampleFees = [
                {
                    id: 'fee-tuition-2025-1',
                    description: 'Tuition Fee - Semester 1',
                    amount: 1200,
                    dueDate: new Date(currentYear, currentMonth, 15).toISOString(),
                    semester: currentSemester,
                    academicYear: `${currentYear}-${currentYear + 1}`,
                    status: "unpaid" as const,
                    category: "tuition" as const,
                    paidAmount: 0,
                    balance: 1200,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'fee-lab-2025-1',
                    description: 'Laboratory Fee',
                    amount: 200,
                    dueDate: new Date(currentYear, currentMonth, 15).toISOString(),
                    semester: currentSemester,
                    academicYear: `${currentYear}-${currentYear + 1}`,
                    status: "unpaid" as const,
                    category: "lab" as const,
                    paidAmount: 0,
                    balance: 200,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    id: 'fee-library-2025-1',
                    description: 'Library Fee',
                    amount: 50,
                    dueDate: new Date(currentYear, currentMonth, 15).toISOString(),
                    semester: currentSemester,
                    academicYear: `${currentYear}-${currentYear + 1}`,
                    status: "paid" as const,
                    category: "library" as const,
                    paidAmount: 50,
                    balance: 0,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ];
            
            fees.push(...sampleFees);
            console.log('[FEES API] Generated 3 sample fees for demonstration');
        }

        // Look for payments
        const paymentCollections = [
            'payments',
            'student_payments',
            'transactions',
            'payment_records'
        ];

        let foundPaymentData = false;
        
        for (const collectionName of paymentCollections) {
            try {
                console.log(`[FEES API] Searching for payments in collection: ${collectionName}`);
                
                let paymentsQuery;
                
                // Try multiple query approaches
                try {
                    paymentsQuery = await db.collection(collectionName)
                        .where('studentId', '==', studentId)
                        .where('status', '==', 'completed')
                        .orderBy('paymentDate', 'desc')
                        .limit(20)
                        .get();
                } catch (queryError) {
                    // Try without status filter
                    paymentsQuery = await db.collection(collectionName)
                        .where('studentId', '==', studentId)
                        .orderBy('paymentDate', 'desc')
                        .limit(20)
                        .get();
                }

                if (!paymentsQuery.empty) {
                    console.log(`[FEES API] Found ${paymentsQuery.size} payment records in ${collectionName}`);
                    foundPaymentData = true;
                    
                    for (const paymentDoc of paymentsQuery.docs) {
                        const paymentData = paymentDoc.data();
                        
                        // Skip non-completed payments if we have status field
                        if (paymentData.status && paymentData.status !== 'completed') {
                            continue;
                        }
                        
                        const payment: PaymentRecord = {
                            id: paymentDoc.id,
                            feeId: paymentData.feeId || paymentData.feeReference || '',
                            paymentDate: paymentData.paymentDate?.toDate?.()?.toISOString() || 
                                       paymentData.date?.toDate?.()?.toISOString() || 
                                       new Date().toISOString(),
                            amountPaid: paymentData.amount || paymentData.amountPaid || paymentData.paymentAmount || 0,
                            method: paymentData.method || paymentData.paymentMethod || 'bank_transfer',
                            referenceNumber: paymentData.referenceNumber || paymentData.transactionId || 
                                          paymentData.receiptNumber || `PAY-${Date.now().toString().slice(-8)}`,
                            status: paymentData.status || 'completed',
                            receiptUrl: paymentData.receiptUrl || paymentData.documentUrl,
                            remarks: paymentData.remarks || paymentData.notes || paymentData.comment
                        };
                        
                        payments.push(payment);
                    }
                    
                    break; // Exit loop after finding payments
                }
            } catch (error) {
                console.log(`[FEES API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // Calculate summary statistics
        const totalDue = fees.reduce((sum, fee) => sum + fee.amount, 0);
        const totalPaid = fees.reduce((sum, fee) => sum + fee.paidAmount, 0);
        const totalBalance = fees.reduce((sum, fee) => sum + fee.balance, 0);
        const paidFees = fees.filter(fee => fee.status === 'paid' || fee.status === 'waived').length;
        const unpaidFees = fees.filter(fee => fee.status === 'unpaid').length;
        const partialFees = fees.filter(fee => fee.status === 'partial').length;
        const overdueFees = fees.filter(fee => fee.status === 'overdue').length;

        console.log('[FEES API] Returning fees and payments data');
        console.log('[FEES API] Summary:', {
            fees: fees.length,
            payments: payments.length,
            totalDue,
            totalPaid,
            totalBalance,
            paidFees,
            unpaidFees,
            partialFees,
            overdueFees
        });

        return NextResponse.json({
            fees,
            payments,
            summary: {
                totalDue,
                totalPaid,
                totalBalance,
                paidFees,
                unpaidFees,
                partialFees,
                overdueFees
            },
            timestamp: new Date().toISOString(),
            message: fees.length === 0 ? "No fees data found" : "Fees and payments retrieved successfully"
        });

    } catch (error: unknown) {
        console.error('[FEES API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            fees: [],
            payments: [],
            summary: {
                totalDue: 0,
                totalPaid: 0,
                totalBalance: 0,
                paidFees: 0,
                unpaidFees: 0,
                partialFees: 0,
                overdueFees: 0
            },
            message: "Failed to load fees and payments data"
        }, { status: 500 });
    }
}