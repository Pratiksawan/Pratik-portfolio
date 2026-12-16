import AiWorkbench from "@/components/ai/AiWorkbench";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function AiWorkbenchPage() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to workbench
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <AiWorkbench />
      </main>

      <Footer />
    </div>
  );
}
