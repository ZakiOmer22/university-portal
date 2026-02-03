import { NextRequest, NextResponse } from 'next/server';
import { db, storage } from '@/lib/firebaseAdmin';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Leader ID is required' },
        { status: 400 }
      );
    }

    const leaderRef = db.collection('leaders').doc(id);
    const leaderDoc = await leaderRef.get();

    if (!leaderDoc.exists) {
      return NextResponse.json(
        { error: 'Leader not found' },
        { status: 404 }
      );
    }

    const leaderData = leaderDoc.data();
    
    // Check if profile picture exists and convert it
    let profilePictureUrl = leaderData?.profilePicture || undefined;
    
    if (profilePictureUrl && profilePictureUrl.startsWith('gs://')) {
      try {
        console.log('Converting gs:// URL:', profilePictureUrl);
        
        // Get the bucket - use default bucket or specific one
        const bucket = storage.bucket(); // This will use the default bucket from initialization
        // OR explicitly specify:
        // const bucket = storage.bucket('university-portal-fb859.firebasestorage.app');
        
        // Extract the path from gs:// URL
        const path = profilePictureUrl.replace('gs://', '').replace('university-portal-fb859.firebasestorage.app/', '');
        console.log('Extracted path:', path);
        
        // Get the file reference
        const file = bucket.file(path);
        
        // Check if file exists
        const [exists] = await file.exists();
        if (!exists) {
          console.log('File does not exist:', path);
          profilePictureUrl = undefined;
        } else {
          // Get a signed URL that's valid for 1 hour
          const [signedUrl] = await file.getSignedUrl({
            action: 'read',
            expires: Date.now() + 60 * 60 * 1000, // 1 hour
          });
          
          console.log('Generated signed URL:', signedUrl);
          profilePictureUrl = signedUrl;
        }
      } catch (storageError) {
        console.error('Error getting download URL:', storageError);
        console.error('Storage error details:', JSON.stringify(storageError, null, 2));
        profilePictureUrl = undefined;
      }
    }
    
    const responseData = {
      id: leaderDoc.id,
      fullName: leaderData?.fullName || 'Leader',
      role: leaderData?.role || 'leader',
      profilePicture: profilePictureUrl,
      studentsCount: leaderData?.studentsCount || 0,
      coursesCount: leaderData?.coursesCount || 0,
      tasksCount: leaderData?.tasksCount || 0,
      progress: leaderData?.progress || 0
    };
    
    console.log('Sending response:', responseData);
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('Error fetching leader:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return NextResponse.json(
      { error: 'Failed to fetch leader data' },
      { status: 500 }
    );
  }
}