
"use client";

import { useState, useRef, useCallback } from "react";
import * as htmlToImage from 'html-to-image';
import { PlaceHolderImages as defaultPlaceHolderImages, type ImagePlaceholder } from "@/lib/placeholder-images";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";
import PosterPreview from "./poster-preview";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Download, Share2, Sparkles, Upload } from "lucide-react";
import { getLayoutSuggestions } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

type LayoutOption = {
  id: string;
  description: string;
};

export default function PosterEditor() {
  const [studentName, setStudentName] = useState("Aisha Fatima");
  const [className, setClassName] = useState("Class 5");
  const [place, setPlace] = useState("Makkah");
  const [photo, setPhoto] = useState<string | null>("https://picsum.photos/seed/student1/400/400");
  const [placeHolderImages, setPlaceHolderImages] = useState<ImagePlaceholder[]>(defaultPlaceHolderImages);
  const [selectedTemplate, setSelectedTemplate] = useState<ImagePlaceholder | null>(placeHolderImages.find(p => p.id === 'new-buds-template') || placeHolderImages[0] || null);
  
  const [layoutSuggestions, setLayoutSuggestions] = useState<string[]>([]);
  const [selectedLayout, setSelectedLayout] = useState<string>("Default");
  const [isGenerating, setIsGenerating] = useState(false);

  const { toast } = useToast();
  const posterRef = useRef<HTMLDivElement>(null);
  const templateUploadRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          title: "File too large",
          description: "Please upload a template image smaller than 2MB.",
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const newTemplate: ImagePlaceholder = {
          id: `custom-${Date.now()}`,
          description: file.name,
          imageUrl: reader.result as string,
          imageHint: 'custom upload'
        };
        setPlaceHolderImages(prev => [newTemplate, ...prev]);
        setSelectedTemplate(newTemplate);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSuggestLayouts = async () => {
    if (!studentName || !className || !place || !photo || !selectedTemplate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select a template and photo before generating layouts.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    setLayoutSuggestions([]);
    setSelectedLayout("Default");

    const result = await getLayoutSuggestions({
      studentName,
      className,
      place,
      photoDataUri: photo,
      selectedTemplate: selectedTemplate.id,
    });

    if (result.success && result.suggestions) {
      setLayoutSuggestions(result.suggestions);
    } else {
      toast({
        title: "Generation Failed",
        description: result.error || "Could not generate layout suggestions.",
        variant: "destructive",
      });
    }

    setIsGenerating(false);
  };
  
  const handleShare = async () => {
    if (!posterRef.current) {
        toast({ title: "Error", description: "Poster element not found.", variant: "destructive" });
        return;
    }

    if (navigator.share) {
        try {
            const dataUrl = await htmlToImage.toPng(posterRef.current, { cacheBust: true, pixelRatio: 1 });
            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], `poster-${studentName.toLowerCase().replace(/ /g, '-')}.png`, { type: 'image/png' });
            
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'Student Poster',
                    text: `Check out this poster for ${studentName}!`,
                });
            } else {
                toast({ title: "Sharing files not supported", description: "Your browser does not support sharing files.", variant: "destructive" });
            }
        } catch (error: any) {
            console.error('Error sharing:', error);
            // Don't show a toast for user-cancelled shares
            if (error.name !== 'AbortError') {
              toast({ title: "Share Failed", description: "Could not share the poster.", variant: "destructive" });
            }
        }
    } else {
        toast({ title: "Share Not Available", description: "Your browser does not support the Web Share API." });
    }
  };

  const onDownload = useCallback((format: 'png' | 'jpeg') => {
    if (posterRef.current === null) {
      return
    }

    const downloader = format === 'png' ? htmlToImage.toPng : htmlToImage.toJpeg;
    const extension = format === 'png' ? 'png' : 'jpg';

    downloader(posterRef.current, { cacheBust: true, pixelRatio: 2 })
      .then((dataUrl) => {
        const link = document.createElement('a')
        link.download = `poster-${studentName.toLowerCase().replace(/ /g, '-')}.${extension}`
        link.href = dataUrl
        link.click()
      })
      .catch((err) => {
        console.error(err)
        toast({
          title: "Download Failed",
          description: "Could not generate the poster image.",
          variant: "destructive",
        })
      })
  }, [posterRef, studentName, toast]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
      {/* Left Column: Editor */}
      <div className="space-y-6">
        <Tabs defaultValue="details">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="layouts">AI Layouts</TabsTrigger>
          </TabsList>
          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Student Details</CardTitle>
                <CardDescription>Enter the information for the poster.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <div className="space-y-2">
                    <Label htmlFor="student-name">Student Name</Label>
                    <Input id="student-name" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="e.g., Abdullah" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="class-name">Class</Label>
                    <Input id="class-name" value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g., Class 3" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="place">Place</Label>
                    <Input id="place" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g., Madinah" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="photo-upload">Student Photo</Label>
                    <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm file:text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:bg-muted file:text-muted-foreground hover:file:bg-primary/20"/>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="templates">
             <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Choose a Template</CardTitle>
                            <CardDescription>Select a design or upload your own.</CardDescription>
                        </div>
                        <Button variant="outline" onClick={() => templateUploadRef.current?.click()}>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload
                        </Button>
                        <Input 
                            type="file" 
                            accept="image/jpeg,image/png" 
                            ref={templateUploadRef} 
                            onChange={handleTemplateUpload}
                            className="hidden" 
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-2">
                    {placeHolderImages.map((template) => (
                        <div 
                        key={template.id} 
                        className={cn(
                            "rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-200",
                            selectedTemplate?.id === template.id ? 'border-primary shadow-lg' : 'border-transparent hover:border-primary/50'
                        )}
                        onClick={() => setSelectedTemplate(template)}
                        >
                        <Image
                            src={template.imageUrl}
                            alt={template.description}
                            width={1080}
                            height={1080}
                            className="aspect-square object-cover"
                            data-ai-hint={template.imageHint}
                        />
                        </div>
                    ))}
                    </div>
                </CardContent>
                </Card>
          </TabsContent>
          <TabsContent value="layouts">
            <Card>
            <CardHeader>
                <CardTitle>AI Layouts</CardTitle>
                <CardDescription>Generate alternative layout ideas.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button onClick={handleSuggestLayouts} disabled={isGenerating} className="w-full">
                <Sparkles className="mr-2 h-4 w-4" />
                {isGenerating ? "Generating..." : "Suggest Layouts"}
                </Button>
                {layoutSuggestions.length > 0 && (
                <RadioGroup value={selectedLayout} onValueChange={setSelectedLayout} className="mt-4 space-y-2">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Default" id="layout-default" />
                        <Label htmlFor="layout-default" className="font-normal">Default</Label>
                    </div>
                    {layoutSuggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-center space-x-2">
                        <RadioGroupItem value={suggestion} id={`layout-${index}`} />
                        <Label htmlFor={`layout-${index}`} className="font-normal">{suggestion}</Label>
                    </div>
                    ))}
                </RadioGroup>
                )}
            </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      </div>

      {/* Right Column: Preview & Actions */}
      <div className="flex flex-col items-center">
        <div className="w-full aspect-square max-w-lg" ref={posterRef}>
          <PosterPreview 
            template={selectedTemplate}
            studentName={studentName}
            className={className}
            place={place}
            photo={photo}
            layout={selectedLayout}
          />
        </div>
        <div className="flex items-center gap-4 mt-6">
          <Button variant="outline" onClick={() => onDownload('jpeg')}><Download className="mr-2 h-4 w-4"/> JPG</Button>
          <Button onClick={() => onDownload('png')}><Download className="mr-2 h-4 w-4"/> PNG</Button>
          <Button variant="secondary" onClick={handleShare}><Share2 className="mr-2 h-4 w-4"/> Share</Button>
        </div>
      </div>
    </div>
  );
}

    
