'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Camera, Sparkles, Loader2, BookCheck } from 'lucide-react';
import { scanBookshelfAction } from '@/app/actions';
import { Badge } from '../ui/badge';
import { useToast } from '@/hooks/use-toast';

function ScanButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Camera className="mr-2 h-4 w-4" />
      )}
      Scan Books
    </Button>
  );
}

export default function BookshelfScanner() {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useFormState(scanBookshelfAction, {});
  const { toast } = useToast();

  if (state.titles) {
    toast({
        title: "Scan Complete!",
        description: `${state.titles.length} books found and added to your shelf.`,
    });
    // Ideally we would trigger a re-fetch of the bookshelf data here.
    // For now, we just close the dialog.
    state.titles = undefined; // Clear state to prevent re-toast
    if (open) setOpen(false);
  } else if (state.error) {
     toast({
        variant: 'destructive',
        title: "Scan Failed",
        description: state.error,
    });
    state.error = undefined;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Sparkles className="mr-2 h-4 w-4" />
          Scan Your Bookshelf (Pro)
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form action={formAction}>
          <DialogHeader>
            <DialogTitle className="font-headline">Bookshelf Scanner</DialogTitle>
            <DialogDescription>
              Upload a clear picture of your bookshelf spines, and we&apos;ll add them to your collection.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="bookshelfImage">Bookshelf Picture</Label>
              <Input id="bookshelfImage" name="bookshelfImage" type="file" accept="image/*" required />
            </div>
            {state?.titles && (
                <div className="p-4 bg-secondary rounded-md">
                    <h4 className="font-semibold flex items-center mb-2"><BookCheck className="mr-2 text-primary" /> Books Found:</h4>
                    <div className="flex flex-wrap gap-2">
                        {state.titles.map((title, i) => <Badge key={i}>{title}</Badge>)}
                    </div>
                </div>
            )}
          </div>
          <DialogFooter>
            <ScanButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
