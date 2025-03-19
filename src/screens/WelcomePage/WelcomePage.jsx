import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";

export function WelcomePage() {
  const navigate = useNavigate();

  const handleContinue = () => {
    navigate("/upload");
  };

  return (
    <div className="bg-white min-h-screen flex flex-col items-center justify-center text-center px-4">
          <header className="text-center mb-6">
          <h1 className="font-bold text-[32px] leading-8 mb-4 [font-family:'Inter',Helvetica]">
            Inclusive Resume Assistant
          </h1>

          <p className="text-xl leading-5 max-w-[975px] mx-auto">
            Our free AI-powered Resume Assistant provides actionable steps to
            strengthen resume for job descriptions, retain their intersectional
            identities, and mitigate identity-related biases to stand out.
          </p>
        </header>
      <Button
        className="bg-[#5ba4a4] hover:bg-[#4a9393] text-white font-bold text-xl px-8 py-4"
        onClick={handleContinue}
      >
        Get Started
      </Button>
      <p className="mt-4 text-sm text-gray-500 max-w-[800px] px-4">
        <strong>Disclaimer:</strong> Our application is a supportive tool only and does not guarantee job placement, interview invitations, or success in navigating AI screening systems. Hiring processes are complex, influenced by many factors beyond resume content. Users should treat the suggestions as guidance rather than definitive solutions, combining them with their own judgment and additional resources.<br /><br />
        <strong>Accessibility Notice:</strong> Our application currently does not support VoiceOver or other screen reader technologies. We are actively working to improve accessibility and welcome feedback on how we can enhance the user experience.
      </p>
    </div>
  );
}
