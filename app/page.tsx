"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { useSite } from "@/components/SiteContext";
import Header from "@/components/Header";
import HeroAmajaying from "@/components/HeroAmajaying";
import WorkShowcase from "@/components/WorkShowcase";
import HowIWorkSection from "@/components/HowIWorkSection";
import AboutCareerSection from "@/components/AboutCareerSection";
import AiWorkbench from "@/components/ai/AiWorkbench";
import Footer from "@/components/Footer";
import ProjectDrawerModal, { type ShowcaseProjectId } from "@/components/ProjectDrawerModal";
import CommandPalette from "@/components/CommandPalette";
import AgentModeView, { PixelDissolveCurtain } from "@/components/AgentModeView";
import IntroSketchOverlay from "@/components/IntroSketchOverlay";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  const router = useRouter();
  const {
    soundEnabled,
    isCommandOpen,
    workspaceOpen,
    agentMode,
    setAgentMode,
    pendingHash,
    clearPendingHash,
  } = useSite();

  const [selectedProject, setSelectedProject] =
    useState<ShowcaseProjectId>(null);
  const [sketchOpen, setSketchOpen] = useState(false);

  const prevAgentModeRef = useRef(agentMode);
  const [curtainTrigger, setCurtainTrigger] = useState(0);

  useEffect(() => {
    if (prevAgentModeRef.current !== agentMode) {
      prevAgentModeRef.current = agentMode;
      setCurtainTrigger((k) => k + 1);
    }
  }, [agentMode]);

  useEffect(() => {
    if (agentMode || !pendingHash) return;
    const rafId = requestAnimationFrame(() => {
      const target = document.querySelector(pendingHash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      clearPendingHash();
    });
    return () => cancelAnimationFrame(rafId);
  }, [agentMode, pendingHash, clearPendingHash]);

  const openResumePdfOrPage = useCallback(() => {
    router.push("/resume");
  }, [router]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  return (
    <>
      <SmoothScroll
        paused={
          Boolean(selectedProject) ||
          isCommandOpen ||
          sketchOpen ||
          workspaceOpen
        }
      />
      <PixelDissolveCurtain triggerKey={curtainTrigger} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <motion.div
        className="reading-progress"
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <Header />

      <main id="main">
        {agentMode ? (
          <AgentModeView
            onExitAgentMode={() => setAgentMode(false)}
            onOpenDossier={openResumePdfOrPage}
            soundEnabled={soundEnabled}
          />
        ) : (
          <>
            <HeroAmajaying />
            <WorkShowcase onSelectProject={setSelectedProject} />
            <HowIWorkSection
              onReplaySketch={() => setSketchOpen(true)}
              onSelectProject={setSelectedProject}
            />
            <AboutCareerSection />
            <AiWorkbench />
          </>
        )}
      </main>

      <Footer />

      <CommandPalette onSelectProject={setSelectedProject} />
      <ProjectDrawerModal
        projectId={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <IntroSketchOverlay
        open={sketchOpen}
        onClose={() => setSketchOpen(false)}
      />
    </>
  );
}
