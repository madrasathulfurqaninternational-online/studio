import { BookOpenCheck } from "lucide-react";

export default function AppHeader() {
  return (
    <header className="bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <BookOpenCheck className="h-7 w-7" />
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            Furqan Posters
          </h1>
        </div>
      </div>
    </header>
  );
}
