import React, { useState } from "react";


export const GenerationPage = () => {
  const [annotations, setAnnotations] = useState([
    {
      id: 1,
      text: "Consider using more inclusive language here",
      location: "Experience section, bullet point 1"
    },
    {
      id: 2, 
      text: "This achievement could be stated more clearly",
      location: "Projects section"
    }
  ]);

  return (
    <div className="bg-white flex flex-row justify-center w-full">
      <div className="bg-white w-full max-w-[1280px] py-9 px-4 relative">
        <header className="text-center mb-16">
          <h1 className="font-bold text-[32px] leading-8 mb-6 [font-family:'Inter',Helvetica]">
            Inclusive Resume Assistant
          </h1>
        </header>
        
        <div className="flex">
          <div className="w-1/2">
            <iframe
              src="../../../sample-resumes/Hayoung_Jung_Resume_2025.pdf"
              className="w-full h-[800px]"
              title="Resume PDF"
            />
          </div>
          <div className="w-1/2 pl-8">
            <h2 className="text-xl font-semibold mb-4">Annotations</h2>
            <div className="space-y-4">
              {annotations.map(annotation => (
                <div key={annotation.id} className="bg-gray-100 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">{annotation.location}</p>
                  <p className="text-gray-800">{annotation.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
