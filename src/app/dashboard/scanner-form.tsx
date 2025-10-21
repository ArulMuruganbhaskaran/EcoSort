'use client';

import { useState, useActionState, useEffect, useRef } from 'react';
import { Camera, Paperclip, Recycle, Trash2, Leaf, AlertCircle, Video, X, Image as ImageIcon } from 'lucide-react';
import { BrowserMultiFormatReader } from '@zxing/library';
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
  let imageFile = formData.get('image') as File;

  // Handle image captured from camera
  const capturedImage = formData.get('capturedImage') as string;
  if (capturedImage) {
    const res = await fetch(capturedImage);
    const blob = await res.blob();
    imageFile = new File([blob], "capture.png", { type: "image/png" });
  }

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
    } else if (lowerTip.includes('non-recyclable') || lowerTip.includes('trash') || lowerTip.includes('landfill') || lowerTip.includes('garbage') || lowerTip.includes('black bin')) {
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
  const [description, setDescription] = useState('');
  
  const [showCamera, setShowCamera] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const codeReader = useRef<BrowserMultiFormatReader | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const capturedImageInputRef = useRef<HTMLInputElement>(null);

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
        setCapturedImage(null); // Clear captured image if a file is uploaded
      };
      reader.readAsDataURL(file);
    } else {
        setImagePreview(null);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        const localCodeReader = new BrowserMultiFormatReader();
        codeReader.current = localCodeReader;

        let lastScannedResult: string | null = null;

        localCodeReader.decodeFromStream(stream, videoRef.current, (result, err) => {
          if (videoRef.current?.srcObject) {
            if (result && result.getText() !== lastScannedResult) {
              lastScannedResult = result.getText();
              setDescription(lastScannedResult);
              stopCamera();
              toast({
                title: "Barcode Scanned!",
                description: `The barcode has been entered into the description field.`
              });
            }
            if (err && err.name !== 'NotFoundException' && err.name !== 'NotAllowedError') {
              console.error("Barcode scanning error:", err);
            }
          }
        });
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      setShowCamera(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings.',
      });
    }
  };

  const stopCamera = () => {
    if (codeReader.current) {
      codeReader.current.reset();
      codeReader.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
  };

  const handleScanWithCamera = () => {
    setShowCamera(true);
    setCapturedImage(null);
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
    startCamera();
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
            
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }
            if (codeReader.current) {
                codeReader.current.reset();
                codeReader.current = null;
            }
        }
    }
  };

  const recaptureImage = () => {
    setCapturedImage(null);
    setImagePreview(null);
    startCamera();
  };

  const useImageAndSubmit = () => {
    if (formRef.current) {
        if(capturedImageInputRef.current) {
           capturedImageInputRef.current.value = capturedImage || '';
        }
        formRef.current.requestSubmit();
    }
    stopCamera();
    setShowCamera(false);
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
            <form action={formAction} ref={formRef} className="space-y-4">
              <input type="hidden" name="capturedImage" value={capturedImage || ''} />
              {showCamera ? (
                <div className="relative">
                  {!capturedImage && (
                    <video ref={videoRef} className="w-full aspect-video rounded-md bg-black" autoPlay muted playsInline />
                  )}
                  {capturedImage && (
                      <div>
                        <img src={capturedImage} alt="Captured preview" className="rounded-lg w-full" />
                      </div>
                  )}
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 rounded-full bg-black/50 hover:bg-black/75 text-white z-10" onClick={stopCamera}>
                      <X className="h-5 w-5" />
                  </Button>
                  <div className="flex gap-2 mt-2 justify-center">
                    {!capturedImage ? (
                      <Button type="button" onClick={captureImage}>
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Capture Image
                      </Button>
                    ) : (
                      <>
                        <Button type="button" variant="outline" onClick={recaptureImage}>
                          Recapture
                        </Button>
                        <Button type="button" onClick={useImageAndSubmit}>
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
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="itemDescription">Item Description or Barcode</Label>
                    <Textarea
                      id="itemDescription"
                      name="itemDescription"
                      placeholder="e.g., 'plastic water bottle', '978-0321765723'"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
    
                  <div className="text-center text-sm text-muted-foreground my-2">OR</div>
    
                  <div className="space-y-2">
                      <Label htmlFor="image-upload">Upload an Image</Label>
                      <div className="relative">
                          <Input id="image-upload" name="image" type="file" accept="image/*" className="pl-10" onChange={handleImageChange} ref={fileInputRef} />
                          <Paperclip className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      </div>
                  </div>
    
                  {imagePreview && !showCamera && (
                      <div className="mt-4">
                          <img src={imagePreview} alt="Image preview" className="rounded-lg max-h-48 w-auto mx-auto" />
                      </div>
                  )}
                  
                  <div className="flex flex-col md:flex-row gap-2 pt-2">
                    <Button type="submit" className="w-full md:w-auto">Scan Item</Button>
                    <Button type="button" variant="outline" onClick={handleScanWithCamera} className="w-full md:w-auto">
                        <Video className="mr-2 h-4 w-4" />
                        Scan with Camera
                    </Button>
                  </div>
                </>
              )}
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

    