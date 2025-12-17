
"use client";

import { type ImagePlaceholder } from "@/lib/placeholder-images";
import Image from "next/image";
import { GraduationCap } from "lucide-react";

type PosterPreviewProps = {
  template: ImagePlaceholder | null;
  studentName: string;
  className: string;
  place: string;
  photo: string | null;
  layout: string;
};

// A simplified mapping of layout descriptions to CSS classes.
// In a real app, this would be more sophisticated.
const getLayoutStyles = (layoutDesc: string) => {
  if (layoutDesc.includes("Centered name")) {
    return {
      container: "flex flex-col items-center justify-center text-center",
      photo: "relative w-1/2 aspect-square rounded-full shadow-lg mx-auto mb-4 border-4 border-white",
      name: "text-5xl font-bold mt-4 order-2",
      class: "text-2xl order-3",
      place: "text-2xl order-4",
    };
  }
  if (layoutDesc.includes("Name and class at the top")) {
    return {
      container: "p-8 text-center",
      photo: "relative w-2/3 aspect-square rounded-lg shadow-lg mx-auto my-8 border-4 border-white",
      name: "text-6xl font-bold",
      class: "text-3xl",
      place: "text-2xl mt-8",
    };
  }
  if (layoutDesc.includes("Photo as background")) {
    return {
      container: "flex flex-col justify-between p-8 text-center",
      photo: "hidden", // Photo is used as background instead
      name: "text-7xl font-bold text-white [text-shadow:_2px_2px_4px_rgb(0_0_0_/_50%)]",
      class: "text-4xl text-white [text-shadow:_2px_2px_4px_rgb(0_0_0_/_50%)]",
      place: "text-3xl text-white self-end [text-shadow:_2px_2px_4px_rgb(0_0_0_/_50%)]",
    };
  }
  // Default layout
  return {
    container: "pt-20 px-10 flex flex-col items-center justify-start text-center",
    photo: "relative w-1/4 mx-auto aspect-square rounded-full shadow-lg border-4 border-white overflow-hidden",
    name: "text-6xl font-bold mt-6",
    class: "text-3xl mt-2",
    place: "text-2xl mt-2",
  };
};

export default function PosterPreview({
  template,
  studentName,
  className,
  place,
  photo,
  layout,
}: PosterPreviewProps) {
  const styles = getLayoutStyles(layout);
  const usePhotoAsBg = layout.includes("Photo as background");

  return (
    <div className="w-full h-full rounded-lg shadow-2xl bg-card overflow-hidden">
      <div className="relative w-full h-full font-headline">
        {/* Background Layer */}
        {template && (
          <Image
            src={usePhotoAsBg && photo ? photo : template.imageUrl}
            alt={template.description}
            fill
            className="object-cover"
            priority
          />
        )}
        {!template && (
            <div className="w-full h-full bg-muted flex items-center justify-center">
                <p className="text-muted-foreground">Select a template</p>
            </div>
        )}

        {/* Content Layer */}
        <div className={`absolute inset-0 bg-black/20 ${styles.container}`}>
          {photo && !usePhotoAsBg && (
            <div className={styles.photo}>
              <Image src={photo} alt={studentName} fill className="object-cover" data-ai-hint="student portrait"/>
            </div>
          )}
          {photo && usePhotoAsBg && <div className="hidden" data-ai-hint="student portrait"></div>}


          <h2 className={styles.name}>{studentName}</h2>
          <p className={styles.class}>{className}</p>
          <p className={styles.place}>{place}</p>
        </div>

        {/* Optional Branding */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2 text-white/70 text-xs bg-black/30 p-2 rounded-md">
            <GraduationCap className="h-4 w-4" />
            <span>Madrasathul Furqan</span>
        </div>
      </div>
    </div>
  );
}
