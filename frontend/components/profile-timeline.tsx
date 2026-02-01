'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Lock } from 'lucide-react';

interface Chronicle {
  id: string;
  title: string;
  year: number;
  month: number;
  is_public: boolean;
  created_at: string;
}

interface TimelineGroup {
  year: number;
  months: {
    month: number;
    chronicles: Chronicle[];
  }[];
}

interface ProfileTimelineProps {
  username: string;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function ProfileTimeline({ username }: ProfileTimelineProps) {
  const { data: session } = useSession();
  const [timelineData, setTimelineData] = useState<TimelineGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = session?.user?.name === username;

  useEffect(() => {
    fetchTimeline();
  }, [username]);

  const fetchTimeline = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/timeline/user/${username}`);
      const data = await response.json();
      setTimelineData(data);
    } catch (error) {
      console.error('Failed to fetch timeline:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="space-y-4">
            <div className="h-8 w-20 bg-muted animate-pulse rounded" />
            <div className="space-y-3">
              {[...Array(2)].map((_, j) => (
                <Card key={j}>
                  <CardContent className="p-6">
                    <div className="space-y-2">
                      <div className="h-6 w-3/4 bg-muted animate-pulse rounded" />
                      <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {timelineData.map((yearGroup) => (
        <div key={yearGroup.year} className="space-y-6">
          <h2 className="text-3xl font-serif font-bold text-foreground border-b pb-2">
            {yearGroup.year}
          </h2>
          
          <div className="space-y-6">
            {yearGroup.months.map((monthGroup) => (
              <div key={`${yearGroup.year}-${monthGroup.month}`} className="space-y-3">
                <h3 className="text-lg font-medium text-muted-foreground">
                  {monthNames[monthGroup.month - 1]}
                </h3>
                
                <div className="space-y-3">
                  {monthGroup.chronicles.map((chronicle) => (
                    <Card key={chronicle.id} className={`hover:shadow-md transition-shadow ${!chronicle.is_public ? 'bg-muted/30' : ''}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            {chronicle.is_public || isOwnProfile ? (
                              <Link 
                                href={`/chronicle/${chronicle.id}`}
                                className="block group"
                              >
                                <h4 className="text-xl font-serif font-semibold text-foreground group-hover:text-primary transition-colors flex items-center">
                                  {chronicle.title}
                                  {!chronicle.is_public && (
                                    <Lock className="h-4 w-4 ml-2 text-muted-foreground" />
                                  )}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="text-xl font-serif font-semibold text-muted-foreground flex items-center">
                                Private Chronicle
                                <Lock className="h-4 w-4 ml-2" />
                              </h4>
                            )}
                            
                            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                              <span>
                                {monthNames[chronicle.month - 1]} {chronicle.year}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex space-x-2 ml-4">
                            <Badge variant="outline">
                              Chronicle
                            </Badge>
                            {!chronicle.is_public && (
                              <Badge variant="secondary">
                                Private
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      
      {timelineData.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg mb-2">No chronicles yet</p>
          {isOwnProfile ? (
            <p className="text-sm">Start documenting your technical journey</p>
          ) : (
            <p className="text-sm">This user has not shared any chronicles</p>
          )}
        </div>
      )}
    </div>
  );
}