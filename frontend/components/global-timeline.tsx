'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';

interface ChronicleTimelineItem {
  id: string;
  title: string;
  author: string;
  year: number;
  month: number;
  created_at: string;
}

interface TimelineGroup {
  year: number;
  months: {
    month: number;
    chronicle: ChronicleTimelineItem;
  }[];
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function GlobalTimeline() {
  const [timelineData, setTimelineData] = useState<TimelineGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/timeline/global`);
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
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-4">
            <div className="h-8 w-20 bg-muted animate-pulse rounded" />
            <div className="space-y-3">
              {[...Array(3)].map((_, j) => (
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
                
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <Link 
                          href={`/chronicle/${monthGroup.chronicle.id}`}
                          className="block group"
                        >
                          <h4 className="text-xl font-serif font-semibold text-foreground group-hover:text-primary transition-colors">
                            {monthGroup.chronicle.title}
                          </h4>
                        </Link>
                        
                        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
                          <Link 
                            href={`/profile/${monthGroup.chronicle.author}`}
                            className="hover:text-foreground transition-colors"
                          >
                            {monthGroup.chronicle.author}
                          </Link>
                          <span>•</span>
                          <span>
                            {monthNames[monthGroup.chronicle.month - 1]} {monthGroup.chronicle.year}
                          </span>
                        </div>
                      </div>
                      
                      <Badge variant="outline" className="ml-4">
                        Chronicle
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      ))}
      
      {timelineData.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg mb-2">No chronicles yet</p>
          <p className="text-sm">Be the first to share your technical journey</p>
        </div>
      )}
    </div>
  );
}