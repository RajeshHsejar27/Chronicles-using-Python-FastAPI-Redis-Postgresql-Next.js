'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from './ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

interface UserProfile {
  username: string;
  bio: string;
  location: string;
  chronicle_count: number;
}

interface ProfileHeaderProps {
  username: string;
}

export function ProfileHeader({ username }: ProfileHeaderProps) {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = session?.user?.name === username;

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${username}`);
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mb-8 pb-8 border-b">
        <div className="space-y-4">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="h-4 w-96 bg-muted animate-pulse rounded" />
          <div className="h-4 w-32 bg-muted animate-pulse rounded" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">
          User not found
        </h1>
        <p className="text-muted-foreground">
          The profile you are looking for does not exist.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-8 pb-8 border-b">
      <div className="flex items-start justify-between">
        <div className="space-y-4">
          <h1 className="text-3xl font-serif font-bold text-foreground">
            {profile.username}
          </h1>
          
          {profile.bio && (
            <blockquote className="text-lg text-muted-foreground italic border-l-4 border-primary pl-4">
              {profile.bio}
            </blockquote>
          )}
          
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            {profile.location && (
              <span>{profile.location}</span>
            )}
            <span>
              {profile.chronicle_count} chronicle{profile.chronicle_count !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        
        {isOwnProfile && (
          <Button asChild>
            <Link href="/create">
              <Plus className="h-4 w-4 mr-2" />
              Add Chronicle
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}