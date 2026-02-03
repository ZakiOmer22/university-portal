'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { clientAuth } from '@/lib/firebaseClient';

interface UserProfile {
  id: string;
  email: string;
  role: string;
  fullName: string;
  profileImage?: string;
  isActive: boolean;
  isApproved: boolean;
}

interface UseAuthReturn {
  user: UserProfile | null;
  loading: boolean;
  firebaseUser: FirebaseUser | null;
  logout: () => Promise<void>;
  refreshToken: () => Promise<string | null>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(clientAuth, async (currentUser) => {
      setFirebaseUser(currentUser);
      
      if (currentUser) {
        try {
          // Get fresh token
          const token = await currentUser.getIdToken(true);
          
          // Fetch user profile from your backend
          const response = await fetch('/api/auth/me', {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            console.error('Failed to fetch user profile');
            setUser(null);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await clientAuth.signOut();
      // Call logout API to clear server-side session
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setFirebaseUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshToken = async (): Promise<string | null> => {
    if (firebaseUser) {
      try {
        const token = await firebaseUser.getIdToken(true);
        return token;
      } catch (error) {
        console.error('Token refresh error:', error);
        return null;
      }
    }
    return null;
  };

  return { user, loading, firebaseUser, logout, refreshToken };
};

// Helper hook for checking permissions
export const usePermission = (requiredRole?: string) => {
  const { user, loading } = useAuth();

  if (loading) return { hasPermission: false, loading: true };
  if (!user) return { hasPermission: false, loading: false };
  if (!requiredRole) return { hasPermission: true, loading: false };
  
  const hasPermission = user.role === requiredRole;
  return { hasPermission, loading: false };
};