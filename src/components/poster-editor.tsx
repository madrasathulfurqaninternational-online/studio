"use client";

import { useState } from "react";
import { PlaceHolderImages, type ImagePlaceholder } from "@/lib/placeholder-images";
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

type LayoutOption = {
  id: string;
  description: string;
};

export default function PosterEditor() {
  const [studentName, setStudentName] = useState("Aisha Fatima");
  const [className, setClassName] = useState("Class 5");
  const [place, setPlace] = useState("Makkah");
  const [photo, setPhoto] = useState<string | null>("https://picsum.photos/seed/student1/400/400");
  const [selectedTemplate, setSelectedTemplate] = useState<ImagePlaceholder | null>(PlaceHolderImages[0] || null);
  
  const [layoutSuggestions, setLayoutSuggestions] = useState<string[]>([]);
  const [selectedLayout, setSelectedLayout] = useState<string>("Default");
  const [isGenerating, setIsGenerating] = useState(false);

  const { toast } = useToast();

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
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Student Poster',
          text: `Check out this poster for ${studentName}!`,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        toast({ title: "Share Failed", description: "Could not share the poster.", variant: "destructive" });
      }
    } else {
      toast({ title: "Share Not Available", description: "Your browser does not support the Web Share API." });
    }
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
      {/* Left Column: Form & AI */}
      <div className="lg:col-span-3 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Student Details</CardTitle>
            <CardDescription>Enter the information for the poster.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm file:text-sm"/>
            </div>
          </CardContent>
        </Card>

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
      </div>

      {/* Middle Column: Preview & Actions */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <div className="w-full aspect-[4/5] max-w-lg">
          <PosterPreview 
            template={selectedTemplate}
            studentName={studentName}
            className={className}
            place={place}
            photo={photo}
            layout={selectedLayout}
          />
        </div>
        <div className="flex items-center gap-4 mt-4">
          <Button variant="outline"><Download className="mr-2 h-4 w-4"/> JPG</Button>
          <Button><Download className="mr-2 h-4 w-4"/> PNG</Button>
          <Button variant="secondary" onClick={handleShare}><Share2 className="mr-2 h-4 w-4"/> Share</Button>
        </div>
      </div>
      
      {/* Right Column: Templates */}
      <div className="lg:col-span-4">
        <Card>
          <CardHeader>
            <CardTitle>Choose a Template</CardTitle>
            <CardDescription>Select a design for your poster.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto pr-2">
              {PlaceHolderImages.map((template) => (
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
                    width={400}
                    height={500}
                    className="aspect-[4/5] object-cover"
                    data-ai-hint={template.imageHint}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
