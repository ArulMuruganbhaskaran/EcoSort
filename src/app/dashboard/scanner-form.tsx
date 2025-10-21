
'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Camera, Paperclip, Recycle, Trash2, Leaf, AlertCircle, Video, X, Image as ImageIcon, Loader2, Mic } from 'lucide-react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { suggestWasteDisposalTips, SuggestWasteDisposalTipsOutput } from '@/ai/flows/suggest-waste-disposal-tips';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

type FormState = {
  data: SuggestWasteDisposalTipsOutput | null;
  error: string | null;
};

const initialState: FormState = {
  data: null,
  error: null,
};

// Extend window to include SpeechRecognition for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

function DisposalTip({ tip }: { tip: string }) {
    const lowerTip = tip.toLowerCase();
    let Icon = AlertCircle;
    let iconColorClass = 'text-slate-600 dark:text-slate-300';
    let bgColorClass = 'bg-slate-100 dark:bg-slate-800';
  
    if (lowerTip.includes('recycl') || lowerTip.includes('blue bin')) {
      Icon = Recycle;
      iconColorClass = 'text-blue-600 dark:text-blue-300';
      bgColorClass = 'bg-blue-100 dark:bg-blue-900/50';
    } else if (lowerTip.includes('organic') || lowerTip.includes('compost') || lowerTip.includes('green bin')) {
      Icon = Leaf;
      iconColorClass = 'text-green-600 dark:text-green-300';
      bgColorClass = 'bg-green-100 dark:bg-green-900/50';
    } else if (lowerTip.includes('non-recyclable') || lowerTip.includes('trash') || lowerTip.includes('landfill') || lowerTip.includes('garbage') || lowerTip.includes('black bin')) {
      Icon = Trash2;
      iconColorClass = 'text-red-600 dark:text-red-300';
      bgColorClass = 'bg-red-100 dark:bg-red-900/50';
    }
  
    return (
      <li className={cn(`flex items-start gap-3 p-3 rounded-lg`, bgColorClass)}>
        <Icon className={cn(`h-6 w-6 mt-1 flex-shrink-0`, iconColorClass)} />
        <span className="flex-grow">{tip}</span>
      </li>
    );
}

function AnalysisPlaceholder() {
  return (
    <Card className="bg-transparent border-0 shadow-none h-full">
      <CardHeader>
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
            <Skeleton className="h-6 w-6 mt-1 rounded-full" />
            <div className="flex-grow space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
            <Skeleton className="h-6 w-6 mt-1 rounded-full" />
            <div className="flex-grow space-y-2">
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ScanButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" className="w-full md:flex-1" disabled={pending}>
            {pending ? (
                <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                </>
            ) : "Scan Item"}
        </Button>
    )
}

export default function ScannerForm() {
  const { toast } = useToast();
  const [state, setState] = useState<FormState>(initialState);
  const [isPending, startTransition] = useTransition();

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const codeReader = useRef(new BrowserMultiFormatReader());
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Scan Failed',
        description: state.error,
      });
    }
  }, [state, toast]);

  const handleAction = (formData: FormData) => {
    startTransition(async () => {
      const itemDescription = formData.get('itemDescription') as string;
      const imageFile = formData.get('image') as File | null;
      const capturedImage = formData.get('capturedImage') as string | null;

      let imageUri: string | undefined = undefined;

      if (capturedImage) {
        imageUri = capturedImage;
      } else if (imageFile && imageFile.size > 0) {
        try {
          const bytes = await imageFile.arrayBuffer();
          const buffer = Buffer.from(bytes);
          imageUri = `data:${imageFile.type};base64,${buffer.toString('base64')}`;
        } catch (e) {
          console.error("Image processing error:", e);
          setState({ data: null, error: "There was an error processing the uploaded image." });
          return;
        }
      }

      if (!itemDescription && !imageUri) {
        setState({ data: null, error: "Please provide an item description, an image, or scan a barcode." });
        return;
      }

      try {
        const result = await suggestWasteDisposalTips({
          itemDescription: itemDescription || '',
          imageUri,
        });
        setState({ data: result, error: null });
        // Clear inputs on success
        setDescription('');
        setImagePreview(null);
        setCapturedImage(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }

      } catch (e: any) {
        console.error("AI flow error:", e);
        setState({ data: null, error: e.message || "An unknown error occurred during analysis." });
      }
    });
  }
  
  const stopCamera = () => {
    codeReader.current.reset();
    setShowCamera(false);
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      const recognition = recognitionRef.current;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setDescription(prev => prev + finalTranscript + interimTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        let errorMsg = 'An error occurred during speech recognition.';
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          errorMsg = 'Microphone access denied. Please enable it in your browser settings.';
        }
        toast({
          variant: 'destructive',
          title: 'Voice Recognition Error',
          description: errorMsg,
        });
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };
    }
  }, [toast]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({
        variant: 'destructive',
        title: 'Not Supported',
        description: 'Your browser does not support voice recognition.',
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
    setIsListening(!isListening);
  };


  useEffect(() => {
    if (!showCamera || capturedImage) return;

    let isCancelled = false;

    const startScan = async () => {
      try {
        // Use decodeFromVideoDevice for more reliable stream handling
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (isCancelled) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          
          codeReader.current.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
            if (result) {
              setDescription(result.getText());
              stopCamera();
              toast({
                title: "Barcode Scanned!",
                description: `The barcode has been entered into the description field.`
              });
            }
            if (err && !(err instanceof NotFoundException)) {
              console.error("Barcode scanning error:", err);
            }
          });
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          setShowCamera(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings.',
          });
        }
      }
    };

    startScan();

    return () => {
      isCancelled = true;
      codeReader.current.reset();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCamera, capturedImage]);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setCapturedImage(null);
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

  const handleScanWithCamera = () => {
    setShowCamera(true);
    setCapturedImage(null);
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            setCapturedImage(dataUrl);
            setImagePreview(dataUrl);
            // Stop the scanner but keep camera view open
            codeReader.current.reset();
            setShowCamera(true);
        }
    }
  };

  const recaptureImage = () => {
    setCapturedImage(null);
    setImagePreview(null);
  };

  const useImageAndSubmit = () => {
    if (formRef.current && capturedImage) {
        const formData = new FormData(formRef.current);
        formData.set('capturedImage', capturedImage);
        formData.delete('image');
        handleAction(formData);
    }
    setShowCamera(false); // Close the camera view
  };


  return (
    <div className="w-full max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="font-headline">Analyze Your Item</CardTitle>
          <CardDescription>
            Describe your item, upload a picture, or scan a barcode. Our AI will tell you how to
            dispose of it correctly.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <form action={handleAction} ref={formRef} className="space-y-4">
              <input type="hidden" name="capturedImage" value={capturedImage || ''} />
              {!showCamera && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="itemDescription">Item Description or Barcode</Label>
                    <div className="relative">
                      <Textarea
                        id="itemDescription"
                        name="itemDescription"
                        placeholder="e.g., 'plastic water bottle', '978-0321765723'"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={isPending}
                        className="pr-10"
                      />
                       <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn("absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8", isListening && "text-red-500")}
                        onClick={toggleListening}
                        disabled={isPending}
                      >
                        <Mic className="h-5 w-5" />
                        <span className="sr-only">Use voice recognition</span>
                      </Button>
                    </div>
                  </div>
    
                  <div className="text-center text-sm text-muted-foreground my-2">OR</div>
    
                  <div className="space-y-2">
                      <Label htmlFor="image-upload">Upload an Image</Label>
                      <div className="relative">
                          <Input id="image-upload" name="image" type="file" accept="image/*" className="pl-10" onChange={handleImageChange} ref={fileInputRef} disabled={isPending} />
                          <Paperclip className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      </div>
                  </div>
    
                  {imagePreview && !capturedImage && (
                      <div className="mt-4">
                          <img src={imagePreview} alt="Image preview" className="rounded-lg max-h-48 w-auto mx-auto" />
                      </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row gap-2 pt-2">
                    <ScanButton />
                    <Button type="button" variant="outline" onClick={handleScanWithCamera} className="w-full md:flex-1" disabled={isPending}>
                        <Video className="mr-2 h-4 w-4" />
                        Scan with Camera
                    </Button>
                  </div>
                </>
              )}

              {showCamera && (
                <div className="relative">
                  {capturedImage ? (
                     <div>
                        <img src={capturedImage} alt="Captured preview" className="rounded-lg w-full" />
                      </div>
                  ) : (
                    <video ref={videoRef} className="w-full aspect-video rounded-md bg-black" />
                  )}
                  
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 rounded-full bg-black/50 hover:bg-black/75 text-white z-10" onClick={stopCamera}>
                      <X className="h-5 w-5" />
                  </Button>

                  <div className="flex gap-2 mt-2 justify-center">
                    {!capturedImage ? (
                      <Button type="button" onClick={captureImage} disabled={isPending}>
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Capture Image
                      </Button>
                    ) : (
                      <>
                        <Button type="button" variant="outline" onClick={recaptureImage} disabled={isPending}>
                          Recapture
                        </Button>
                        <Button type="button" onClick={useImageAndSubmit} disabled={isPending}>
                          Use Image &amp; Scan
                        </Button>
                      </>
                    )}
                  </div>
                  {hasCameraPermission === false && (
                      <Alert variant="destructive" className="mt-4">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Camera Access Denied</AlertTitle>
                          <AlertDescription>Please enable camera permissions to use this feature.</AlertDescription>
                      </Alert>
                  )}
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              )}
          </form>
        </CardContent>
      </Card>
      
      <div className="h-full">
        {isPending ? (
            <AnalysisPlaceholder />
        ) : state.data ? (
          <Card className="bg-transparent border-0 shadow-none h-full">
            <CardHeader>
              <CardTitle className="font-headline">Disposal Guidance</CardTitle>
              <CardDescription>Here are the suggested disposal methods for your item.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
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
      </div>
    </div>
  );
}
