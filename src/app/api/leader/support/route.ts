import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

// Firestore Timestamp interface
interface FirestoreTimestamp {
    toDate: () => Date;
    seconds: number;
    nanoseconds: number;
}

// Type guard for Firestore Timestamp
function isFirestoreTimestamp(value: unknown): value is FirestoreTimestamp {
    return (
        typeof value === 'object' &&
        value !== null &&
        'toDate' in value &&
        typeof (value as FirestoreTimestamp).toDate === 'function' &&
        'seconds' in value &&
        typeof (value as FirestoreTimestamp).seconds === 'number' &&
        'nanoseconds' in value &&
        typeof (value as FirestoreTimestamp).nanoseconds === 'number'
    );
}

interface SupportTicket {
    id: string;
    studentId: string;
    category: string;
    subject: string;
    message: string;
    status: "open" | "in-progress" | "resolved" | "closed";
    priority: "low" | "medium" | "high" | "urgent";
    createdAt: string;
    updatedAt?: string;
    lastReplyAt?: string;
    assignedTo?: string;
    attachments?: string[];
}

interface SupportTicketWithResponses extends SupportTicket {
    responses: SupportResponse[];
}

interface SupportResponse {
    id: string;
    ticketId: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    message: string;
    createdAt: string;
    isInternal?: boolean;
}

interface NewTicketRequest {
    category: string;
    subject: string;
    message: string;
    priority?: "low" | "medium" | "high";
}

interface NewResponseRequest {
    message: string;
    ticketId: string;
}

interface FirestoreSupportData {
    studentId?: string;
    userId?: string;
    studentName?: string;
    studentEmail?: string;
    category?: string;
    subject?: string;
    message?: string;
    description?: string;
    status?: string;
    priority?: string;
    createdAt?: FirestoreTimestamp | string | Date;
    updatedAt?: FirestoreTimestamp | string | Date;
    lastActivity?: FirestoreTimestamp | string | Date;
    assignedTo?: string;
    attachments?: string[];
}

interface FirestoreResponseData {
    ticketId?: string;
    senderId?: string;
    senderName?: string;
    senderRole?: string;
    message?: string;
    createdAt?: FirestoreTimestamp | string | Date;
    isInternal?: boolean;
}

interface UserDocument {
    uid?: string;
    fullName?: string;
    email?: string;
    role?: string;
    isApproved?: boolean;
    isActive?: boolean;
}

function parseFirestoreTimestamp(timestamp: FirestoreTimestamp | string | Date | undefined): string {
    if (!timestamp) {
        return new Date().toISOString();
    }
    
    try {
        if (isFirestoreTimestamp(timestamp)) {
            return timestamp.toDate().toISOString();
        } else if (typeof timestamp === 'string') {
            return new Date(timestamp).toISOString();
        } else if (timestamp instanceof Date) {
            return timestamp.toISOString();
        } else {
            return new Date().toISOString();
        }
    } catch (error) {
        console.log(`[SUPPORT API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET() {
    try {
        console.log('[SUPPORT API] Starting support tickets request');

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
            console.log('[SUPPORT API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[SUPPORT API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[SUPPORT API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Get user info
        let userFullName = 'Student';
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (userDoc.exists) {
                const userData = userDoc.data() as UserDocument;
                userFullName = userData?.fullName || 'Student';
            }
        } catch (error) {
            console.log('[SUPPORT API] Could not fetch user info');
        }

        // Get tickets from database - use a simple approach to avoid index issues
        const tickets: SupportTicketWithResponses[] = [];
        
        // Try different possible support ticket collections
        const ticketCollections = [
            'support_tickets',
            'helpdesk_tickets',
            'student_tickets',
            'support_requests'
        ];

        for (const collectionName of ticketCollections) {
            try {
                console.log(`[SUPPORT API] Searching in collection: ${collectionName}`);
                
                // Get ALL tickets from this collection and filter client-side
                // This avoids index requirement issues
                let ticketsQuery;
                try {
                    ticketsQuery = await db.collection(collectionName)
                        .limit(100) // Limit to prevent huge data loads
                        .get();
                } catch (error) {
                    console.log(`[SUPPORT API] Could not query collection ${collectionName}:`, error);
                    continue;
                }

                console.log(`[SUPPORT API] Found ${ticketsQuery.size} total tickets in ${collectionName}`);

                if (!ticketsQuery.empty) {
                    // Filter tickets client-side for this user
                    let userTicketCount = 0;
                    
                    for (const ticketDoc of ticketsQuery.docs) {
                        const ticketData = ticketDoc.data() as FirestoreSupportData;
                        const ticketId = ticketDoc.id;

                        // Check if this ticket belongs to the current user
                        const ticketStudentId = ticketData.studentId || ticketData.userId;
                        if (ticketStudentId !== userId) {
                            continue; // Skip tickets not belonging to this user
                        }
                        
                        userTicketCount++;

                        // Determine priority
                        let priority: "low" | "medium" | "high" | "urgent" = "medium";
                        if (ticketData.priority) {
                            switch (ticketData.priority.toLowerCase()) {
                                case 'low':
                                    priority = "low";
                                    break;
                                case 'medium':
                                case 'normal':
                                    priority = "medium";
                                    break;
                                case 'high':
                                    priority = "high";
                                    break;
                                case 'urgent':
                                case 'critical':
                                    priority = "urgent";
                                    break;
                                default:
                                    priority = "medium";
                            }
                        }

                        // Determine status
                        let status: "open" | "in-progress" | "resolved" | "closed" = "open";
                        if (ticketData.status) {
                            const statusStr = ticketData.status.toLowerCase();
                            if (statusStr === 'open' || statusStr === 'new') {
                                status = "open";
                            } else if (statusStr === 'in-progress' || statusStr === 'processing') {
                                status = "in-progress";
                            } else if (statusStr === 'resolved' || statusStr === 'solved') {
                                status = "resolved";
                            } else if (statusStr === 'closed' || statusStr === 'completed') {
                                status = "closed";
                            }
                        }

                        // Get ticket responses
                        const responses: SupportResponse[] = [];
                        let lastReplyAt: string | undefined;
                        
                        try {
                            // Get responses for this ticket
                            const responsesQuery = await db.collection('ticket_responses')
                                .where('ticketId', '==', ticketId)
                                .get();
                            
                            console.log(`[SUPPORT API] Found ${responsesQuery.size} responses for ticket ${ticketId}`);
                            
                            // Sort responses by date client-side
                            const responsesArray: Array<{data: FirestoreResponseData, id: string}> = [];
                            
                            for (const responseDoc of responsesQuery.docs) {
                                const responseData = responseDoc.data() as FirestoreResponseData;
                                responsesArray.push({
                                    data: responseData,
                                    id: responseDoc.id
                                });
                            }
                            
                            // Sort by createdAt date (oldest first)
                            responsesArray.sort((a, b) => {
                                const dateA = parseFirestoreTimestamp(a.data.createdAt);
                                const dateB = parseFirestoreTimestamp(b.data.createdAt);
                                return new Date(dateA).getTime() - new Date(dateB).getTime();
                            });
                            
                            for (const {data: responseData, id} of responsesArray) {
                                // Get sender info
                                let senderName = 'Support Staff';
                                let senderRole = 'Support Staff';
                                const senderId = responseData.senderId;
                                
                                if (senderId) {
                                    if (senderId === userId) {
                                        // This is the student's response
                                        senderName = userFullName;
                                        senderRole = 'Student';
                                    } else {
                                        // This is support staff/admin response
                                        try {
                                            const senderDoc = await db.collection('users').doc(senderId).get();
                                            if (senderDoc.exists) {
                                                const senderData = senderDoc.data() as UserDocument;
                                                senderName = senderData?.fullName || 'Support Staff';
                                                if (senderData?.role === 'admin') {
                                                    senderRole = 'Administrator';
                                                } else if (senderData?.role === 'teacher') {
                                                    senderRole = 'Instructor';
                                                } else if (senderData?.role === 'staff') {
                                                    senderRole = 'Support Staff';
                                                }
                                            }
                                        } catch (error) {
                                            console.log(`[SUPPORT API] Could not fetch sender info:`, error);
                                        }
                                    }
                                }

                                const response: SupportResponse = {
                                    id: id,
                                    ticketId,
                                    senderId: senderId || '',
                                    senderName: responseData.senderName || senderName,
                                    senderRole: responseData.senderRole || senderRole,
                                    message: responseData.message || '',
                                    createdAt: parseFirestoreTimestamp(responseData.createdAt),
                                    isInternal: responseData.isInternal || false
                                };
                                responses.push(response);
                            }
                            
                            // Set last reply time
                            if (responses.length > 0) {
                                lastReplyAt = responses[responses.length - 1].createdAt;
                            }
                        } catch (error) {
                            console.log(`[SUPPORT API] Could not fetch ticket responses:`, error);
                        }

                        const ticket: SupportTicketWithResponses = {
                            id: ticketId,
                            studentId: userId,
                            category: ticketData.category || 'General Inquiry',
                            subject: ticketData.subject || 'No Subject',
                            message: ticketData.message || ticketData.description || '',
                            status: status,
                            priority: priority,
                            createdAt: parseFirestoreTimestamp(ticketData.createdAt),
                            updatedAt: ticketData.updatedAt ? parseFirestoreTimestamp(ticketData.updatedAt) : undefined,
                            lastReplyAt: lastReplyAt,
                            assignedTo: ticketData.assignedTo,
                            attachments: ticketData.attachments || [],
                            responses: responses
                        };

                        tickets.push(ticket);
                    }
                    
                    console.log(`[SUPPORT API] Found ${userTicketCount} tickets for user in ${collectionName}`);
                    
                    if (userTicketCount > 0) {
                        // Sort tickets by date client-side (newest first)
                        tickets.sort((a, b) => {
                            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                        });
                        
                        // Limit to most recent 50 tickets
                        if (tickets.length > 50) {
                            tickets.splice(50);
                        }
                        break; // Break after finding tickets in this collection
                    }
                }
            } catch (error) {
                console.log(`[SUPPORT API] Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // If no tickets found, you might want to create some sample data for testing
        // But since you said no hardcoded data, we'll just return empty
        if (tickets.length === 0) {
            console.log(`[SUPPORT API] No tickets found for user ${userId}`);
        }

        // Calculate counts
        const openCount = tickets.filter(t => t.status === 'open').length;
        const inProgressCount = tickets.filter(t => t.status === 'in-progress').length;
        const resolvedCount = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;

        console.log(`[SUPPORT API] Returning ${tickets.length} tickets with responses`);

        return NextResponse.json({
            tickets: tickets,
            total: tickets.length,
            openCount,
            inProgressCount,
            resolvedCount,
            timestamp: new Date().toISOString(),
            message: tickets.length > 0 ? 'Support tickets retrieved successfully' : 'No support tickets found'
        });

    } catch (error: unknown) {
        console.error('[SUPPORT API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            tickets: [],
            total: 0,
            openCount: 0,
            inProgressCount: 0,
            resolvedCount: 0,
            message: 'Failed to retrieve support tickets'
        }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const url = new URL(request.url);
        const pathname = url.pathname;
        
        // Check if this is a ticket creation or response creation
        if (pathname.includes('/responses')) {
            return await handleCreateResponse(request);
        } else {
            return await handleCreateTicket(request);
        }
    } catch (error: unknown) {
        console.error('[SUPPORT API] Routing error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            success: false,
            message: 'Failed to process request'
        }, { status: 500 });
    }
}

async function handleCreateTicket(request: Request) {
    try {
        console.log('[SUPPORT API] Creating new support ticket');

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
            console.log('[SUPPORT API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[SUPPORT API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[SUPPORT API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Parse request body
        let requestBody: NewTicketRequest;
        try {
            requestBody = await request.json();
        } catch (error) {
            console.error('[SUPPORT API] Invalid JSON in request body:', error);
            return NextResponse.json(
                { error: 'Invalid JSON in request body' },
                { status: 400 }
            );
        }

        const { category, subject, message, priority = 'medium' } = requestBody;

        // Validate required fields
        const validationErrors: string[] = [];
        
        if (!category?.trim()) {
            validationErrors.push('Category is required');
        }
        
        if (!subject?.trim()) {
            validationErrors.push('Subject is required');
        } else if (subject.length < 5 || subject.length > 100) {
            validationErrors.push('Subject must be between 5 and 100 characters');
        }
        
        if (!message?.trim()) {
            validationErrors.push('Message is required');
        } else if (message.length < 20 || message.length > 5000) {
            validationErrors.push('Message must be between 20 and 5000 characters');
        }

        if (validationErrors.length > 0) {
            return NextResponse.json(
                { 
                    error: 'Validation failed',
                    details: validationErrors
                },
                { status: 400 }
            );
        }

        // Validate priority
        const validPriorities = ['low', 'medium', 'high'];
        const normalizedPriority = priority.toLowerCase() as "low" | "medium" | "high";
        if (!validPriorities.includes(normalizedPriority)) {
            return NextResponse.json(
                { error: 'Priority must be low, medium, or high' },
                { status: 400 }
            );
        }

        // Get user info
        let userFullName = 'Student';
        let userEmail = '';
        
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (userDoc.exists) {
                const userData = userDoc.data() as UserDocument;
                userFullName = userData?.fullName || 'Student';
                userEmail = userData?.email || '';
            } else {
                // Try Firebase Auth
                const firebaseUser = await auth.getUser(userId);
                userFullName = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student';
                userEmail = firebaseUser.email || '';
            }
        } catch (error) {
            console.error('[SUPPORT API] Error fetching user info:', error);
        }

        // Create new ticket document
        const ticketData = {
            studentId: userId, // Store Firebase UID
            userId: userId, // Also store userId for compatibility
            studentName: userFullName,
            studentEmail: userEmail,
            category: category.trim(),
            subject: subject.trim(),
            message: message.trim(),
            description: message.trim(), // For compatibility
            status: 'open',
            priority: normalizedPriority,
            createdAt: new Date(),
            updatedAt: new Date(),
            lastActivity: new Date()
        };

        // Save to Firestore - try multiple collections
        const ticketCollections = ['support_tickets', 'helpdesk_tickets', 'student_tickets'];
        let ticketRef;
        
        for (const collectionName of ticketCollections) {
            try {
                ticketRef = await db.collection(collectionName).add(ticketData);
                console.log(`[SUPPORT API] Created ticket in ${collectionName}: ${ticketRef.id}`);
                break;
            } catch (error) {
                console.log(`[SUPPORT API] Failed to create in ${collectionName}:`, error);
            }
        }

        if (!ticketRef) {
            throw new Error('Failed to create ticket in any collection');
        }

        // Create the response object
        const newTicket: SupportTicket = {
            id: ticketRef.id,
            studentId: userId,
            category: category.trim(),
            subject: subject.trim(),
            message: message.trim(),
            status: 'open',
            priority: normalizedPriority,
            createdAt: new Date().toISOString(),
            attachments: []
        };

        // Create notification for support team
        try {
            await db.collection('notifications').add({
                type: 'new_ticket',
                ticketId: ticketRef.id,
                studentId: userId,
                studentName: userFullName,
                category: category.trim(),
                subject: subject.trim(),
                priority: normalizedPriority,
                createdAt: new Date(),
                isRead: false,
                readBy: []
            });
            console.log(`[SUPPORT API] Created notification for new ticket`);
        } catch (error) {
            console.log(`[SUPPORT API] Could not create notification:`, error);
        }

        console.log(`[SUPPORT API] Successfully created ticket: ${ticketRef.id}`);

        return NextResponse.json({
            success: true,
            message: 'Support ticket created successfully',
            ticket: newTicket,
            ticketId: ticketRef.id,
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('[SUPPORT API] Error creating support ticket:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            success: false,
            message: 'Failed to create support ticket'
        }, { status: 500 });
    }
}

async function handleCreateResponse(request: Request) {
    try {
        console.log('[SUPPORT API] Creating new ticket response');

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
            console.log('[SUPPORT API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[SUPPORT API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[SUPPORT API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Parse request body
        let requestBody: NewResponseRequest;
        try {
            requestBody = await request.json();
        } catch (error) {
            console.error('[SUPPORT API] Invalid JSON in request body:', error);
            return NextResponse.json(
                { error: 'Invalid JSON in request body' },
                { status: 400 }
            );
        }

        const { message, ticketId } = requestBody;

        // Validate required fields
        if (!ticketId?.trim()) {
            return NextResponse.json(
                { error: 'Ticket ID is required' },
                { status: 400 }
            );
        }

        if (!message?.trim()) {
            return NextResponse.json(
                { error: 'Message is required' },
                { status: 400 }
            );
        } else if (message.length < 5 || message.length > 5000) {
            return NextResponse.json(
                { error: 'Message must be between 5 and 5000 characters' },
                { status: 400 }
            );
        }

        // Get user info
        let userFullName = 'Student';
        let userRole = 'student';
        
        try {
            const userDoc = await db.collection('users').doc(userId).get();
            if (userDoc.exists) {
                const userData = userDoc.data() as UserDocument;
                userFullName = userData?.fullName || 'Student';
                userRole = userData?.role || 'student';
            }
        } catch (error) {
            console.error('[SUPPORT API] Error fetching user info:', error);
        }

        // Check if ticket exists and belongs to user
        let ticketExists = false;
        const ticketCollections = ['support_tickets', 'helpdesk_tickets', 'student_tickets'];
        
        for (const collectionName of ticketCollections) {
            try {
                const ticketDoc = await db.collection(collectionName).doc(ticketId).get();
                if (ticketDoc.exists) {
                    const ticketData = ticketDoc.data() as FirestoreSupportData;
                    const ticketStudentId = ticketData.studentId || ticketData.userId;
                    
                    if (ticketStudentId === userId) {
                        ticketExists = true;
                        
                        // Update ticket's last activity
                        await db.collection(collectionName).doc(ticketId).update({
                            updatedAt: new Date(),
                            lastActivity: new Date()
                        });
                        break;
                    } else {
                        return NextResponse.json(
                            { error: 'You do not have permission to respond to this ticket' },
                            { status: 403 }
                        );
                    }
                }
            } catch (error) {
                console.log(`[SUPPORT API] Error checking ticket in ${collectionName}:`, error);
            }
        }

        if (!ticketExists) {
            return NextResponse.json(
                { error: 'Ticket not found' },
                { status: 404 }
            );
        }

        // Create response document
        const responseData = {
            ticketId: ticketId.trim(),
            senderId: userId,
            senderName: userFullName,
            senderRole: userRole === 'student' ? 'Student' : 'Support Staff',
            message: message.trim(),
            createdAt: new Date(),
            isInternal: false
        };

        // Save response to ticket_responses collection
        const responseRef = await db.collection('ticket_responses').add(responseData);
        console.log(`[SUPPORT API] Created response: ${responseRef.id}`);

        // Create the response object for return
        const newResponse: SupportResponse = {
            id: responseRef.id,
            ticketId: ticketId.trim(),
            senderId: userId,
            senderName: userFullName,
            senderRole: userRole === 'student' ? 'Student' : 'Support Staff',
            message: message.trim(),
            createdAt: new Date().toISOString(),
            isInternal: false
        };

        // Create notification for support team (if student is responding)
        if (userRole === 'student') {
            try {
                await db.collection('notifications').add({
                    type: 'ticket_response',
                    ticketId: ticketId.trim(),
                    studentId: userId,
                    studentName: userFullName,
                    responseId: responseRef.id,
                    createdAt: new Date(),
                    isRead: false,
                    readBy: []
                });
                console.log(`[SUPPORT API] Created notification for ticket response`);
            } catch (error) {
                console.log(`[SUPPORT API] Could not create notification:`, error);
            }
        }

        console.log(`[SUPPORT API] Successfully created response for ticket: ${ticketId}`);

        return NextResponse.json({
            success: true,
            message: 'Response added successfully',
            response: newResponse,
            responseId: responseRef.id,
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('[SUPPORT API] Error creating ticket response:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            success: false,
            message: 'Failed to add response'
        }, { status: 500 });
    }
}