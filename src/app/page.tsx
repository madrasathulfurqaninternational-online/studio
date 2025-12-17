import AppHeader from "@/components/app-header";
import PosterEditor from "@/components/poster-editor";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <PosterEditor />
      </main>
    </div>
  );
}
