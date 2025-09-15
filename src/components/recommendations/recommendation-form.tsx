'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect, useRef, useState } from 'react';
import {
  quickRecsAction,
  personalizedRecsAction,
  bookClubRecsAction,
} from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, X, PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import RecommendationResults from './recommendation-results';

type RecommendationFormProps = {
  mode: 'quick' | 'personalized' | 'bookClub';
  clubId?: string;
  clubName?: string;
};

const vibeTags = ['Summer Read', 'Classic', 'Adventure', 'Mystery', 'Sci-Fi', 'Fantasy', 'Thriller'];
const bookLengths = ['Short (<200 pages)', 'Medium (200-400)', 'Long (>400)'];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Get Recommendations
    </Button>
  );
}

export default function RecommendationForm({
  mode,
  clubId,
  clubName,
}: RecommendationFormProps) {
  const action =
    mode === 'quick'
      ? quickRecsAction
      : mode === 'personalized'
      ? personalizedRecsAction
      : bookClubRecsAction;

  const [state, formAction] = useActionState(action, {});
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [titles, setTitles] = useState<string[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [yearRange, setYearRange] = useState([1950, new Date().getFullYear()]);
  const [length, setLength] = useState([1]);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Oops!',
        description: state.error,
      });
    }
  }, [state, toast]);
  
  const handleAddTitle = () => {
    if (newTitle.trim() && !titles.includes(newTitle.trim())) {
      setTitles([...titles, newTitle.trim()]);
      setNewTitle('');
    }
  };
  
  const handleRemoveTitle = (titleToRemove: string) => {
    setTitles(titles.filter(title => title !== titleToRemove));
  };
  
  const toggleVibe = (vibe: string) => {
    setSelectedVibes(prev => 
      prev.includes(vibe) ? prev.filter(v => v !== vibe) : [...prev, vibe]
    );
  };

  const getHeading = () => {
    switch (mode) {
      case 'quick':
        return 'Quick Recommendations';
      case 'personalized':
        return 'Personalized For You';
      case 'bookClub':
        return `For ${clubName || 'Your Book Club'}`;
    }
  };

  const getDescription = () => {
    switch (mode) {
      case 'quick':
        return 'Tell us a few books you love, and we’ll find your next read.';
      case 'personalized':
        return 'Fine-tune your recommendations based on your bookshelf.';
      case 'bookClub':
        return 'Discover books the whole club will enjoy.';
    }
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4 md:px-6">
       <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-headline">
          {getHeading()}
        </h1>
        <p className="max-w-[700px] mx-auto text-muted-foreground md:text-xl mt-4">
          {getDescription()}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              Refine Your Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form ref={formRef} action={formAction} className="space-y-8">
              {mode === 'quick' && (
                <div className="space-y-4">
                  <Label htmlFor="book-title" className="text-lg font-semibold">Books You Like</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="book-title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g., The Great Gatsby"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTitle();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={handleAddTitle}>
                      <PlusCircle className="size-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {titles.map(title => (
                        <Badge key={title} variant="secondary" className="text-sm">
                            {title}
                            <button type="button" onClick={() => handleRemoveTitle(title)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                                <X className="size-3" />
                            </button>
                        </Badge>
                    ))}
                  </div>
                   {titles.map(title => (
                      <input key={title} type="hidden" name="titles[]" value={title} />
                    ))}
                </div>
              )}

              <div className="space-y-4">
                <Label className="text-lg font-semibold">Vibe</Label>
                <div className="flex flex-wrap gap-2">
                  {vibeTags.map(vibe => (
                    <button key={vibe} type="button" onClick={() => toggleVibe(vibe)}>
                      <Badge variant={selectedVibes.includes(vibe) ? "default" : "outline"} className="text-sm cursor-pointer hover:bg-secondary">
                        {vibe}
                      </Badge>
                    </button>
                  ))}
                </div>
                {selectedVibes.map(vibe => (
                  <input key={vibe} type="hidden" name="vibeTags[]" value={vibe} />
                ))}
                <input type="hidden" name="vibe" value={selectedVibes.join(', ')} />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <Label htmlFor="year-slider" className="text-lg font-semibold">Publication Year Range</Label>
                  <span className="font-medium text-primary">{`${yearRange[0]} - ${yearRange[1]}`}</span>
                </div>
                <Slider
                  id="year-slider"
                  min={1000}
                  max={new Date().getFullYear()}
                  step={1}
                  value={yearRange}
                  onValueChange={setYearRange}
                />
                 <input type="hidden" name="publicationYearStart" value={yearRange[0]} />
                 <input type="hidden" name="publicationYearEnd" value={yearRange[1]} />
              </div>

              <div className="space-y-4">
                <Label htmlFor="length-slider" className="text-lg font-semibold">Book Length</Label>
                <Slider
                  id="length-slider"
                  min={0}
                  max={2}
                  step={1}
                  value={length}
                  onValueChange={setLength}
                />
                <input type="hidden" name="bookLength" value={bookLengths[length[0]]} />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Short</span>
                  <span>Medium</span>
                  <span>Long</span>
                </div>
              </div>
              
              {clubId && <input type="hidden" name="clubId" value={clubId} />}
              
              <SubmitButton />
            </form>
          </CardContent>
        </Card>

        <RecommendationResults state={state} />

      </div>
    </div>
  );
}
