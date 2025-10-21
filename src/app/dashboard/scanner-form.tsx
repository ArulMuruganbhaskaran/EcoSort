'use client';

import { useState, useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Camera, Loader2, Paperclip, Recycle, Trash2, Leaf, AlertCircle } from 'lucide-react';
import { suggestWasteDisposalTips, SuggestWasteDisposalTipsOutput } from '@/ai/flows/suggest-waste-disposal-tips';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type FormState = {
  data: SuggestWasteDisposalTipsOutput | null;
  error: string | null;
};

const initialState: FormState = {
  data: null,
  error: null,
};

async function handleScanAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const itemDescription = formData.get('itemDescription') as string;
  const imageFile = formData.get('image') as File;

  if (!itemDescription && (!imageFile || imageFile.size === 0)) {
    return { data: null, error: "Please provide an item description or an image." };
  }

  let imageUri: string | undefined = undefined;
  if (imageFile && imageFile.size > 0) {
    try {
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      imageUri = `data:${imageFile.type};base64,${buffer.toString('base64')}`;
    } catch (e) {
      return { data: null, error: "There was an error processing the image. Please try again." };
    }
  }

  try {
    const result = await suggestWasteDisposalTips({
      itemDescription,
      imageUri,
    });
    return { data: result, error: null };
  } catch (e: any) {
    console.error(e);
    return { data: null, error: e.message || "An unknown error occurred." };
  }
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full md:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        'Scan Item'
      )}
    </Button>
  );
}

function DisposalTip({ tip }: { tip: string }) {
    const lowerTip = tip.toLowerCase();
    let Icon = AlertCircle;
    let colorClass = 'text-foreground';
  
    if (lowerTip.includes('recycl') || lowerTip.includes('blue bin')) {
      Icon = Recycle;
      colorClass = 'text-blue-500';
    } else if (lowerTip.includes('organic') || lowerTip.includes('compost') || lowerTip.includes('green bin')) {
      Icon = Leaf;
      colorClass = 'text-green-600';
    } else if (lowerTip.includes('non-recyclable') || lowerTip.includes('trash') || lowerTip.includes('red bin') || lowerTip.includes('black bin')) {
      Icon = Trash2;
      colorClass = 'text-red-500';
    }
  
    return (
      <li className={`flex items-start gap-3 p-3 rounded-md bg-muted/50`}>
        <Icon className={`h-6 w-6 mt-1 flex-shrink-0 ${colorClass}`} />
        <span className="flex-grow">{tip}</span>
      </li>
    );
  }

export default function ScannerForm() {
  const [state, formAction] = useActionState(handleScanAction, initialState);
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: state.error,
      });
    }
  }, [state.error, toast]);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
        setImagePreview(null);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="font-headline">Analyze Your Item</CardTitle>
          <CardDescription>
            Describe your item or upload a picture. Our AI will tell you how to
            dispose of it correctly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="itemDescription">Item Description or Barcode</Label>
              <Textarea
                id="itemDescription"
                name="itemDescription"
                placeholder="e.g., 'plastic water bottle', '978-0321765723'"
              />
            </div>

            <div className="text-center text-sm text-muted-foreground my-2">OR</div>

            <div className="space-y-2">
                <Label htmlFor="image-upload">Upload an Image</Label>
                <div className="relative">
                    <Input id="image-upload" name="image" type="file" accept="image/*" className="pl-10" onChange={handleImageChange} />
                    <Paperclip className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
            </div>

            {imagePreview && (
                <div className="mt-4">
                    <img src={imagePreview} alt="Image preview" className="rounded-lg max-h-48 w-auto mx-auto" />
                </div>
            )}

            <SubmitButton />
          </form>
        </CardContent>
      </Card>
      
      <div className="h-full">
        {state.data ? (
          <Card className="bg-secondary/50 h-full">
            <CardHeader>
              <CardTitle className="font-headline">Disposal Guidance</CardTitle>
              <CardDescription>Here are the suggested disposal methods for your item.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {state.data.suggestedDisposalMethods.map((tip, index) => (
                  <DisposalTip key={index} tip={tip} />
                ))}
              </ul>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full bg-card">
            <Camera className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Scan an item to see results</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Your results will appear here once the analysis is complete.
            </p>
          </div>
        )}
        {state.error && !state.data && (
            <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
            </Alert>
        )}
      </div>
    </div>
  );
}
