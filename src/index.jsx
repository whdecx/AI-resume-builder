import "../global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WelcomePage  } from "./screens/WelcomePage";
import { LandingPage } from "./screens/LandingPage";
import { GenerationPage } from "./screens/GenerationPage";

createRoot(document.getElementById("app")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/upload" element={<LandingPage />} />
        <Route path="/feedback" element={<GenerationPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);