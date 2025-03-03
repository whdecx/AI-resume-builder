import "../global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LandingPage } from "./screens/LandingPage";
import { GenerationPage } from "./screens/GenerationPage";

createRoot(document.getElementById("app")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/generation" element={<GenerationPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);