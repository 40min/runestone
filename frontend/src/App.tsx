import Header from "./components/Header";
import FileUpload from "./components/FileUpload";
import ResultsDisplay from "./components/ResultsDisplay";
import VocabularyView from "./components/VocabularyView";
import RecallView from "./components/RecallView";
import GrammarView from "./components/GrammarView";
import ChatView from "./components/ChatView";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Profile from "./components/auth/Profile";
import useImageProcessing from "./hooks/useImageProcessing";
import { useState, useEffect } from "react";
import { BrainCircuit } from "lucide-react";
import { Box, ThemeProvider } from "@mui/material";
import { useAuth } from "./context/AuthContext";
import { analyzerShellGradients, buildAnalyzerShellSx } from "./components/ui";
import { coastal, coastalTheme } from "./theme/coastalStone";
import type { ViewType } from "./types/navigation";

type AuthView = "login" | "register";

const VIEW_NAMES: Record<ViewType, string> = {
  analyzer: "Analyzer",
  vocabulary: "Vocabulary",
  recall: "Recall",
  grammar: "Grammar",
  chat: "Chat",
  profile: "Profile",
};

const STORAGE_KEY = "runestone_current_view";
const VALID_VIEWS: ViewType[] = [
  "analyzer",
  "vocabulary",
  "recall",
  "grammar",
  "chat",
  "profile",
];

function getInitialView(): ViewType {
  if (typeof window === "undefined") return "analyzer";

  const params = new URLSearchParams(window.location.search);
  const viewFromUrl = params.get("view");
  if (viewFromUrl && VALID_VIEWS.includes(viewFromUrl as ViewType)) {
    return viewFromUrl as ViewType;
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  return stored && VALID_VIEWS.includes(stored as ViewType)
    ? (stored as ViewType)
    : "analyzer";
}

function App() {
  const [currentView, setCurrentView] = useState<ViewType>(getInitialView);
  const [recognizeOnly, setRecognizeOnly] = useState(false);
  const [lastSelectedFile, setLastSelectedFile] = useState<File | null>(null);
  const [authView, setAuthView] = useState<AuthView>("login");
  const { isAuthenticated } = useAuth();

  const {
    processImage,
    analyzeText,
    saveVocabulary,
    onVocabularyUpdated,
    ocrResult,
    analysisResult,
    processingStep,
    error,
    isProcessing,
  } = useImageProcessing();

  const handleFileSelect = async (file: File) => {
    setLastSelectedFile(file);
    await processImage(file, recognizeOnly);
  };

  const handleAnalyzeOcrText = async () => {
    if (ocrResult?.text) {
      await analyzeText(ocrResult.text);
    }
  };

  const isAnalyzeButtonDisabled =
    processingStep === "ANALYZING";
  const hasAnalyzerContent = Boolean(
    ocrResult || analysisResult || error || isProcessing
  );

  // Persist view changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currentView);
  }, [currentView]);

  // Sync view to URL for shareable deep-links (e.g. ?view=grammar&cheatsheet=verbs/imperativ.md)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("view", currentView);
    if (currentView !== "grammar") {
      url.searchParams.delete("cheatsheet");
    }
    window.history.replaceState({}, "", url);
  }, [currentView]);

  // Update title based on current view
  useEffect(() => {
    document.title = `Runestone | ${VIEW_NAMES[currentView]}`;
  }, [currentView]);

  // Update title for auth views
  useEffect(() => {
    if (!isAuthenticated()) {
      document.title = `Runestone | ${authView === "register" ? "Register" : "Login"}`;
    }
  }, [authView, isAuthenticated]);

  // If not authenticated, show auth views
  if (!isAuthenticated()) {
    if (authView === "register") {
      return <Register onSwitchToLogin={() => setAuthView("login")} />;
    }
    return <Login onSwitchToRegister={() => setAuthView("register")} />;
  }

  return (
    <div
      className={`${currentView === "chat" ? "h-dvh overflow-hidden" : "min-h-screen"} bg-[#060b26]`}
      style={
        currentView === "vocabulary" || currentView === "analyzer" || currentView === "recall" || currentView === "grammar" || currentView === "chat" || currentView === "profile"
          ? { backgroundColor: coastal.colors.background }
          : undefined
      }
    >
      <div className="layout-container flex h-full grow flex-col">
        <Header currentView={currentView} onViewChange={setCurrentView} />
        <main className={`flex flex-1 justify-center ${currentView === "chat" ? "min-h-0" : currentView === "vocabulary" ? "pt-5 pb-8 px-2 sm:pt-9 sm:px-6" : "py-4 px-2 sm:py-12 sm:px-6 lg:px-8"}`}>
          <div
            className={`w-full ${currentView === "chat" ? "max-w-screen-2xl h-full" : currentView === "vocabulary" ? "space-y-10" : "max-w-7xl space-y-10"}`}
            style={
              currentView === "vocabulary"
                ? { maxWidth: coastal.layout.contentWidth }
                : currentView === "analyzer" || currentView === "recall" || currentView === "grammar" || currentView === "chat"
                  ? { fontFamily: coastal.fonts.ui, color: coastal.colors.text }
                  : undefined
            }
          >
            {currentView === "analyzer" ? (
              <ThemeProvider theme={coastalTheme}>
                <div className="space-y-3 text-left">
                  <h2
                    className="text-4xl font-bold tracking-tight sm:text-5xl"
                    style={{ fontFamily: coastal.fonts.heading }}
                  >
                    Analyze Your Swedish Textbook Page
                  </h2>
                  <p
                    className="max-w-3xl text-lg leading-8"
                    style={{ color: coastal.colors.secondary }}
                  >
                    Upload an image to get an instant analysis of the text,
                    grammar, and vocabulary.
                  </p>
                </div>

                {!hasAnalyzerContent ? (
                  <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)] xl:gap-7">
                    <FileUpload
                      onFileSelect={handleFileSelect}
                      isProcessing={isProcessing}
                      recognizeOnly={recognizeOnly}
                      onRecognizeOnlyChange={setRecognizeOnly}
                      selectedFileOverride={lastSelectedFile}
                    />
                    <Box
                      sx={{
                        display: { xs: "none", lg: "flex" },
                        minHeight: "420px",
                        alignItems: "center",
                        justifyContent: "center",
                        color: coastal.colors.secondary,
                        textAlign: "center",
                        px: 5,
                        position: "relative",
                        overflow: "hidden",
                        ...buildAnalyzerShellSx(analyzerShellGradients.emptyState),
                      }}
                    >
                      <div className="relative z-10 space-y-4">
                        <div className="text-5xl" style={{ color: coastal.colors.disabled }}>
                          ⌁
                        </div>
                        <h3
                          className="text-4xl font-semibold"
                          style={{ fontFamily: coastal.fonts.heading, color: coastal.colors.text }}
                        >
                          No analysis yet
                        </h3>
                        <p className="mx-auto max-w-md text-lg leading-8">
                          Upload an image of a Swedish textbook page to get
                          started.
                        </p>
                      </div>
                    </Box>
                  </div>
                ) : (
                  <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)] xl:gap-7">
                    <div className="lg:sticky lg:top-24 lg:self-start">
                      <FileUpload
                        onFileSelect={handleFileSelect}
                        isProcessing={isProcessing}
                        recognizeOnly={recognizeOnly}
                        onRecognizeOnlyChange={setRecognizeOnly}
                        selectedFileOverride={lastSelectedFile}
                        compact
                      />
                    </div>
                    <div className="min-w-0">
                      <ResultsDisplay
                        ocrResult={ocrResult}
                        analysisResult={analysisResult}
                        error={error}
                        saveVocabulary={saveVocabulary}
                        onVocabularyUpdated={onVocabularyUpdated}
                        processingStep={processingStep}
                        isProcessing={isProcessing}
                        onAnalyzeOcrText={handleAnalyzeOcrText}
                        showAnalyzeOcrAction={
                          recognizeOnly && Boolean(ocrResult) && !analysisResult
                        }
                        isAnalyzeOcrDisabled={isAnalyzeButtonDisabled}
                        analyzeOcrButtonIcon={<BrainCircuit size={16} />}
                      />
                    </div>
                  </div>
                )}
              </ThemeProvider>
            ) : currentView === "vocabulary" ? (
              <VocabularyView />
            ) : currentView === "recall" ? (
              <RecallView />
            ) : currentView === "grammar" ? (
              <ThemeProvider theme={coastalTheme}>
                <GrammarView />
              </ThemeProvider>
            ) : currentView === "chat" ? (
              <ThemeProvider theme={coastalTheme}>
                <ChatView />
              </ThemeProvider>
            ) : (
              <Profile />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
