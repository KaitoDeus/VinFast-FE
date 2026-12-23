import { ThemeProvider, LanguageProvider } from "@/components/providers";
import { UnifiedLandingPage } from "@/components/landing/UnifiedLandingPage";

export default function Home() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <UnifiedLandingPage />
      </LanguageProvider>
    </ThemeProvider>
  );
}
