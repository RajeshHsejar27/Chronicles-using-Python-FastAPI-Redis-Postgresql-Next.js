'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Lock, ArrowLeft, Maximize2 } from 'lucide-react';
import { useCalmMode } from './calm-mode-provider';
import ReactMarkdown from 'react-markdown';

interface Chronicle {
  id: string;
  title: string;
  content: string;
  author: string;
  year: number;
  month: number;
  is_public: boolean;
  created_at: string;
}

interface ChronicleViewerProps {
  chronicleId: string;
}

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function ChronicleViewer({ chronicleId }: ChronicleViewerProps) {
  const { data: session } = useSession();
  const { isCalmMode, enterCalmMode } = useCalmMode();
  const [chronicle, setChronicle] = useState<Chronicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChronicle();
  }, [chronicleId]);

  const fetchChronicle = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/chronicles/${chronicleId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Chronicle not found');
        } else if (response.status === 403) {
          setError('This chronicle is private');
        } else {
          setError('Failed to load chronicle');
        }
        return;
      }

      const data = await response.json();
      setChronicle(data);
    } catch (error) {
      setError('Failed to load chronicle');
      console.error('Error fetching chronicle:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <Card>
          <CardHeader className="space-y-4">
            <div className="h-8 w-3/4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="h-4 w-full bg-muted animate-pulse rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !chronicle) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">
          {error || 'Chronicle not found'}
        </h1>
        <p className="text-muted-foreground mb-4">
          The chronicle you are looking for might be private or does not exist.
        </p>
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Timeline
          </Link>
        </Button>
      </div>
    );
  }

  const canView = chronicle.is_public || session?.user?.name === chronicle.author;

  if (!canView) {
    return (
      <div className="text-center py-12">
        <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h1 className="text-2xl font-serif font-bold text-foreground mb-2">
          Private Chronicle
        </h1>
        <p className="text-muted-foreground mb-4">
          This chronicle is only visible to its author.
        </p>
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Timeline
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Navigation - hidden in calm mode */}
      <div className={`mb-6 transition-opacity duration-300 ${isCalmMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="flex items-center justify-between">
          <Button asChild variant="outline" size="sm">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Timeline
            </Link>
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={enterCalmMode}
            className="text-muted-foreground hover:text-foreground"
          >
            <Maximize2 className="h-4 w-4 mr-2" />
            Calm Mode
          </Button>
        </div>
      </div>

      {/* Chronicle content */}
      <div className={`transition-all duration-500 ${isCalmMode ? 'calm-mode' : ''}`}>
        <article className="max-w-none">
          <header className="mb-8 pb-6 border-b">
            <h1 className="text-4xl font-serif font-bold text-foreground mb-4 leading-tight">
              {chronicle.title}
            </h1>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-muted-foreground">
                <Link 
                  href={`/profile/${chronicle.author}`}
                  className="hover:text-foreground transition-colors"
                >
                  {chronicle.author}
                </Link>
                <span>•</span>
                <time>
                  {monthNames[chronicle.month - 1]} {chronicle.year}
                </time>
              </div>
              
              <div className={`flex space-x-2 transition-opacity duration-300 ${isCalmMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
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
          </header>

          <div className="prose prose-lg max-w-none">
            <ReactMarkdown>{chronicle.content}</ReactMarkdown>
          </div>
        </article>
      </div>
    </>
  );
}