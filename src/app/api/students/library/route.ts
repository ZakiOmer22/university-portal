// app/api/students/library/route.ts
import { NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { db } from '@/lib/firebaseAdmin';
import { cookies } from 'next/headers';

interface Book {
    id: string;
    title: string;
    author: string;
    isbn: string;
    category: string;
    subCategory?: string;
    coverUrl: string;
    publisher: string;
    publicationYear: number;
    description: string;
    totalCopies: number;
    availableCopies: number;
    isTakeawayAvailable: boolean;
    location: string;
    language: string;
    pages: number;
    createdAt: string;
    updatedAt: string;
}

interface FirebaseTokenError extends Error {
    code?: string;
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
    createdAt: Date;
    updatedAt: Date;
}

export async function GET() {
    try {
        console.log('=== Library API Called ===');
        
        // Get token from cookies
        const cookieStore = await cookies();
        const token = cookieStore.get('auth-token')?.value;
        
        if (!token) {
            console.log('❌ No auth-token cookie found');
            return NextResponse.json(
                { error: 'No authorization token provided' },
                { status: 401 }
            );
        }

        // Verify the Firebase token
        let uid: string;
        try {
            const auth = getAuth();
            const decodedToken = await auth.verifyIdToken(token);
            uid = decodedToken.uid;
            console.log('✅ Token verified for user:', uid);
        } catch (tokenError: unknown) {
            const error = tokenError as FirebaseTokenError;
            console.error('❌ Token verification error:', error.message);
            
            if (error.code === 'auth/id-token-expired') {
                return NextResponse.json(
                    { error: 'Token expired. Please log in again.' },
                    { status: 401 }
                );
            }
            
            return NextResponse.json(
                { error: 'Invalid authentication token' },
                { status: 401 }
            );
        }

        console.log('📋 Looking for user document...');
        
        // Get user from Firestore
        let userDoc = await db.collection('users').doc(uid).get();
        
        // If user doesn't exist, try to find by email
        if (!userDoc.exists) {
            console.log('⚠️ User not found by UID, trying by email...');
            
            try {
                const auth = getAuth();
                const firebaseUser = await auth.getUser(uid);
                const userEmail = firebaseUser.email;
                
                if (userEmail) {
                    const userQuery = await db.collection('users')
                        .where('email', '==', userEmail)
                        .limit(1)
                        .get();
                    
                    if (!userQuery.empty) {
                        userDoc = userQuery.docs[0];
                        console.log('✅ Found user by email:', userEmail);
                    }
                }
            } catch (error) {
                console.log('⚠️ Could not get user info from Firebase Auth');
            }
        }

        // If user still doesn't exist, CREATE ONE
        let userData: UserDocument;
        if (!userDoc.exists) {
            console.log('⚠️ User document not found, creating one...');
            
            try {
                const auth = getAuth();
                const firebaseUser = await auth.getUser(uid);
                
                const newUser: UserDocument = {
                    uid: uid,
                    email: firebaseUser.email || '',
                    fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
                    role: 'student',
                    isApproved: true,
                    isActive: true,
                    profileImage: firebaseUser.photoURL || '',
                    studentId: `STU-${Date.now().toString().slice(-6)}`,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                
                await db.collection('users').doc(uid).set(newUser);
                userData = newUser;
                
                console.log('✅ Created new user document for:', uid);
            } catch (error) {
                console.error('❌ Failed to create user document:', error);
                return NextResponse.json({
                    books: [],
                    total: 0,
                    availableCount: 0,
                    borrowedCount: 0,
                    message: "No library data found"
                });
            }
        } else {
            userData = userDoc.data() as UserDocument;
            console.log('✅ Found existing user document');
        }
        
        // Check if user is a student
        if (userData?.role !== 'student') {
            console.log('❌ User is not a student. Role:', userData?.role);
            return NextResponse.json(
                { error: 'User is not a student' },
                { status: 403 }
            );
        }

        console.log('🎓 User is a student, fetching library books...');

        const books: Book[] = [];
        
        // Look for books in different collections
        const bookCollections = [
            'books',
            'library_books',
            'library_catalog',
            'resources'
        ];

        let foundBooks = false;
        
        for (const collectionName of bookCollections) {
            try {
                const booksQuery = await db.collection(collectionName)
                    .where('isActive', '==', true)
                    .limit(100)
                    .get();

                if (!booksQuery.empty) {
                    console.log(`✅ Found ${booksQuery.size} books in ${collectionName}`);
                    foundBooks = true;
                    
                    for (const bookDoc of booksQuery.docs) {
                        const bookData = bookDoc.data();
                        
                        // Only include books that are available or have copies
                        const totalCopies = bookData.totalCopies || bookData.copies || 1;
                        const availableCopies = bookData.availableCopies || bookData.available || totalCopies;
                        
                        if (totalCopies > 0) {
                            const book: Book = {
                                id: bookDoc.id,
                                title: bookData.title || 'Untitled Book',
                                author: bookData.author || bookData.authors?.[0] || 'Unknown Author',
                                isbn: bookData.isbn || bookData.ISBN || '',
                                category: bookData.category || bookData.genre || 'General',
                                subCategory: bookData.subCategory || bookData.subGenre,
                                coverUrl: bookData.coverUrl || bookData.imageUrl || bookData.thumbnail || '',
                                publisher: bookData.publisher || 'Unknown Publisher',
                                publicationYear: bookData.publicationYear || bookData.year || new Date().getFullYear(),
                                description: bookData.description || bookData.summary || 'No description available.',
                                totalCopies,
                                availableCopies,
                                isTakeawayAvailable: bookData.isTakeawayAvailable !== false,
                                location: bookData.location || bookData.shelf || 'Main Library',
                                language: bookData.language || 'English',
                                pages: bookData.pages || bookData.pageCount || 0,
                                createdAt: bookData.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
                                updatedAt: bookData.updatedAt?.toDate?.()?.toISOString() || new Date().toISOString()
                            };
                            
                            books.push(book);
                        }
                    }
                    
                    break; // Exit loop after finding books
                }
            } catch (error) {
                console.log(`⚠️ Collection ${collectionName} not found or error:`, error);
                continue;
            }
        }

        // Get user's borrowing status
        const borrowingStatus = {
            canBorrow: true,
            borrowedCount: 0,
            maxBorrowLimit: 5,
            fineAmount: 0,
            isBanned: false
        };

        try {
            // Check for borrowed books
            const borrowedQuery = await db.collection('borrowings')
                .where('studentId', '==', uid)
                .where('status', 'in', ['borrowed', 'overdue'])
                .get();

            borrowingStatus.borrowedCount = borrowedQuery.size;
            
            // Check for fines
            const finesQuery = await db.collection('fines')
                .where('studentId', '==', uid)
                .where('status', '==', 'unpaid')
                .get();

            if (!finesQuery.empty) {
                borrowingStatus.fineAmount = finesQuery.docs.reduce((sum, doc) => {
                    const fineData = doc.data();
                    return sum + (fineData.amount || 0);
                }, 0);
            }

            // Check if user is banned
            if (borrowingStatus.fineAmount > 50 || borrowingStatus.borrowedCount >= borrowingStatus.maxBorrowLimit) {
                borrowingStatus.canBorrow = false;
                borrowingStatus.isBanned = borrowingStatus.fineAmount > 50;
            }
        } catch (error) {
            console.log('⚠️ Could not fetch borrowing status');
        }

        if (!foundBooks) {
            console.log('📭 No library books found');
            return NextResponse.json({
                books: [],
                total: 0,
                availableCount: 0,
                borrowedCount: 0,
                borrowingStatus,
                message: "No library books found"
            });
        }

        // Calculate statistics
        const availableCount = books.filter(book => book.availableCopies > 0).length;
        const borrowedCount = books.reduce((sum, book) => sum + (book.totalCopies - book.availableCopies), 0);

        console.log('✅ Returning library books:', books.length);
        console.log('📊 Statistics:', {
            total: books.length,
            available: availableCount,
            borrowed: borrowedCount
        });

        return NextResponse.json({
            books,
            total: books.length,
            availableCount,
            borrowedCount,
            borrowingStatus,
            timestamp: new Date().toISOString()
        });

    } catch (error: unknown) {
        console.error('❌ Error in library API:', error);
        
        return NextResponse.json(
            { 
                error: 'Internal server error',
                books: [],
                total: 0,
                availableCount: 0,
                borrowedCount: 0
            },
            { status: 500 }
        );
    }
}