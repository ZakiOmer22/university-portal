import { NextResponse } from 'next/server';
import { auth, db } from '@/lib/firebaseAdmin';
import { headers } from 'next/headers';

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

interface FirestoreTimestamp {
    toDate: () => Date;
    seconds: number;
    nanoseconds: number;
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
    fullName?: string;
    email?: string;
    role?: string;
    isApproved?: boolean;
    isActive?: boolean;
}

interface Params {
    params: Promise<{ id: string }>;
}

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
        console.log(`[TICKET DETAIL API] Error parsing timestamp:`, error);
        return new Date().toISOString();
    }
}

export async function GET(request: Request, { params }: Params) {
    try {
        const { id: ticketId } = await params;
        console.log(`[TICKET DETAIL API] Getting support ticket with ID: ${ticketId}`);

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
            console.log('[TICKET DETAIL API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[TICKET DETAIL API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[TICKET DETAIL API] Token verification failed:', error);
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
            console.log('[TICKET DETAIL API] Could not fetch user info');
        }

        // Try to find the ticket in different collections
        const ticketCollections = [
            'support_tickets',
            'helpdesk_tickets',
            'student_tickets',
            'support_requests'
        ];

        let foundTicket: FirestoreSupportData | null = null;
        let collectionFound = '';

        for (const collectionName of ticketCollections) {
            try {
                const ticketDoc = await db.collection(collectionName).doc(ticketId).get();
                
                if (ticketDoc.exists) {
                    const ticketData = ticketDoc.data() as FirestoreSupportData;
                    
                    // Check if this ticket belongs to the current user
                    const ticketStudentId = ticketData.studentId || ticketData.userId;
                    if (ticketStudentId === userId) {
                        foundTicket = ticketData;
                        collectionFound = collectionName;
                        console.log(`[TICKET DETAIL API] Found ticket in ${collectionName}`);
                        break;
                    } else {
                        console.log(`[TICKET DETAIL API] Ticket found but user mismatch`);
                        return NextResponse.json(
                            { 
                                ticket: null,
                                error: 'You do not have permission to view this ticket'
                            }, 
                            { status: 403 }
                        );
                    }
                }
            } catch (error) {
                console.log(`[TICKET DETAIL API] Collection ${collectionName} error:`, error);
                continue;
            }
        }

        if (!foundTicket) {
            console.log(`[TICKET DETAIL API] Ticket not found: ${ticketId}`);
            return NextResponse.json(
                { 
                    ticket: null,
                    error: 'Ticket not found'
                }, 
                { status: 404 }
            );
        }

        // Determine priority
        let priority: "low" | "medium" | "high" | "urgent" = "medium";
        if (foundTicket.priority) {
            switch (foundTicket.priority.toLowerCase()) {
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
        if (foundTicket.status) {
            const statusStr = foundTicket.status.toLowerCase();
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
            // Get all responses for this ticket
            const responsesQuery = await db.collection('ticket_responses')
                .where('ticketId', '==', ticketId)
                .get();
            
            console.log(`[TICKET DETAIL API] Found ${responsesQuery.size} responses for ticket ${ticketId}`);
            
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
                            console.log(`[TICKET DETAIL API] Could not fetch sender info:`, error);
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
            console.log(`[TICKET DETAIL API] Could not fetch ticket responses:`, error);
        }

        const ticket: SupportTicketWithResponses = {
            id: ticketId,
            studentId: userId,
            category: foundTicket.category || 'General Inquiry',
            subject: foundTicket.subject || 'No Subject',
            message: foundTicket.message || foundTicket.description || '',
            status: status,
            priority: priority,
            createdAt: parseFirestoreTimestamp(foundTicket.createdAt),
            updatedAt: foundTicket.updatedAt ? parseFirestoreTimestamp(foundTicket.updatedAt) : undefined,
            lastReplyAt: lastReplyAt,
            assignedTo: foundTicket.assignedTo,
            attachments: foundTicket.attachments || [],
            responses: responses
        };

        console.log(`[TICKET DETAIL API] Returning ticket details with ${responses.length} responses`);

        return NextResponse.json({
            ticket: ticket,
            timestamp: new Date().toISOString(),
            message: 'Support ticket retrieved successfully'
        });

    } catch (error: unknown) {
        console.error('[TICKET DETAIL API] Unhandled error:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            ticket: null,
            message: 'Failed to retrieve ticket details'
        }, { status: 500 });
    }
}

export async function POST(request: Request, { params }: Params) {
    try {
        const { id: ticketId } = await params;
        console.log(`[TICKET DETAIL API] Adding response to ticket: ${ticketId}`);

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
            console.log('[TICKET DETAIL API] No token found');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify token and get user ID
        let userId: string;
        try {
            const decodedToken = await auth.verifyIdToken(token);
            userId = decodedToken.uid;
            console.log(`[TICKET DETAIL API] User ID from token: ${userId}`);
        } catch (error) {
            console.error('[TICKET DETAIL API] Token verification failed:', error);
            return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
        }

        // Parse request body
        let requestBody;
        try {
            requestBody = await request.json();
        } catch (error) {
            console.error('[TICKET DETAIL API] Invalid JSON in request body:', error);
            return NextResponse.json(
                { error: 'Invalid JSON in request body' },
                { status: 400 }
            );
        }

        const { message } = requestBody;

        // Validate required fields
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
            console.error('[TICKET DETAIL API] Error fetching user info:', error);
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
                            lastActivity: new Date(),
                            status: 'in-progress' // Set to in-progress when student replies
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
                console.log(`[TICKET DETAIL API] Error checking ticket in ${collectionName}:`, error);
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
            ticketId: ticketId,
            senderId: userId,
            senderName: userFullName,
            senderRole: userRole === 'student' ? 'Student' : 'Support Staff',
            message: message.trim(),
            createdAt: new Date(),
            isInternal: false
        };

        // Save response to ticket_responses collection
        const responseRef = await db.collection('ticket_responses').add(responseData);
        console.log(`[TICKET DETAIL API] Created response: ${responseRef.id}`);

        // Create the response object for return
        const newResponse: SupportResponse = {
            id: responseRef.id,
            ticketId: ticketId,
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
                    ticketId: ticketId,
                    studentId: userId,
                    studentName: userFullName,
                    responseId: responseRef.id,
                    createdAt: new Date(),
                    isRead: false,
                    readBy: []
                });
                console.log(`[TICKET DETAIL API] Created notification for ticket response`);
            } catch (error) {
                console.log(`[TICKET DETAIL API] Could not create notification:`, error);
            }
        }

        console.log(`[TICKET DETAIL API] Successfully added response to ticket: ${ticketId}`);

        return NextResponse.json({
            success: true,
            message: 'Response added successfully',
            response: newResponse,
            responseId: responseRef.id,
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('[TICKET DETAIL API] Error adding response:', error);
        
        const errorMessage = error instanceof Error ? error.message : 'Internal server error';
        
        return NextResponse.json({ 
            error: errorMessage,
            success: false,
            message: 'Failed to add response'
        }, { status: 500 });
    }
}