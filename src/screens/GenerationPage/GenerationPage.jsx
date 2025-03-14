import React, { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import { Button } from "../../components/ui/button";
import { useLocation, useNavigate } from 'react-router-dom';
import mammoth from 'mammoth';

export const GenerationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {userData, feedback, selectedFile, selectedFile2 } = location.state || {};
  const [fileUrl, setFileUrl] = useState(null);
  const [fileUrl2, setFileUrl2] = useState(null);
  const [docContent, setDocContent] = useState(null);
  const [docContent2, setDocContent2] = useState(null);

    // Debug logging to verify what's coming through
    useEffect(() => {
      console.log("Location state:", location.state);
    }, [location.state]);

  useEffect(() => {
    if (!selectedFile) return;
    
    const fileType = selectedFile.name.split('.').pop().toLowerCase();
    
    const displayFile = async () => {
      if (fileType === 'pdf') {
        const url = URL.createObjectURL(selectedFile);
        setFileUrl(url);
      } else if (['docx', 'doc'].includes(fileType)) {
        try {
          const arrayBuffer = await selectedFile.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          setDocContent(result.value);
        } catch (error) {
          console.error("Error converting document:", error);
        }
      }
    };
  
    displayFile();
  
    // Cleanup function only runs when component unmounts or selectedFile changes
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
        setFileUrl(null); // Reset the state when cleaning up
      }
    };
  }, [selectedFile]);

  // Process second file
  useEffect(() => {
    if (!selectedFile2) return;
    
    const fileType = selectedFile2.name.split('.').pop().toLowerCase();
    
    const displayFile = async () => {
      if (fileType === 'pdf') {
        const url = URL.createObjectURL(selectedFile2);
        setFileUrl2(url);
      } else if (['docx', 'doc'].includes(fileType)) {
        try {
          const arrayBuffer = await selectedFile2.arrayBuffer();
          const result = await mammoth.convertToHtml({ arrayBuffer });
          setDocContent2(result.value);
        } catch (error) {
          console.error("Error converting document:", error);
        }
      }
    };
  
    displayFile();
  
    // Cleanup function only runs when component unmounts or selectedFile2 changes
    return () => {
      if (fileUrl2) {
        URL.revokeObjectURL(fileUrl2);
        setFileUrl2(null); // Reset the state when cleaning up
      }
    };
  }, [selectedFile2]);

  const handleDownload = () => {
    const element = document.createElement("a");
    const fileBlob = new Blob([feedback || ""], { type: "text/plain" });
    element.href = URL.createObjectURL(fileBlob);
    element.download = "feedback.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="bg-white flex flex-row justify-center w-full">
      <div className="bg-white w-full max-w-[1800px] py-9 px-4 relative">
        <header className="text-center mb-16">
          <h1 className="font-bold text-[32px] leading-8 mb-6 [font-family:'Inter',Helvetica]">
            Resume Feedback
          </h1>
        </header>
        
        <div className="flex">
          <div className="w-1/2 flex flex-col">
            {userData?.resume_file_name_2 ? (
              <div className="mb-2">
                <h2 className="text-xl font-semibold mb-1">Resume 1: {userData.resume_file_name}</h2>
              </div>
            ) : (
              <h2 className="text-xl font-semibold mb-2">File: {userData?.resume_file_name}</h2>
            )}
            
            <div className={selectedFile2 ? "h-[calc(50vh-135px)] mb-2" : "h-[calc(100vh-230px)]"}>
              {fileUrl && (
                <iframe
                  src={fileUrl}
                  className="w-full h-full rounded-lg border border-black"
                  title="Resume PDF"
                />
              )}
              {docContent && (
                <div 
                  className="w-full h-full overflow-auto border rounded p-4"
                  dangerouslySetInnerHTML={{ __html: docContent }}
                />
              )}
            </div>

            {/* Display second file if exists */}
            {selectedFile2 && (
              <div className="h-[calc(50vh-140px)]">
                <h2 className="text-xl font-semibold mb-1">Resume 2: {userData?.resume_file_name_2}</h2>
                {fileUrl2 && (
                  <iframe
                    src={fileUrl2}
                    className="w-full h-full rounded-lg border border-black"
                    title="Second Resume PDF"
                  />
                )}
                {docContent2 && (
                  <div 
                    className="w-full h-full overflow-auto border rounded p-4"
                    dangerouslySetInnerHTML={{ __html: docContent2 }}
                  />
                )}
              </div>
            )}
          </div>
          <div className="w-1/2 pl-8">
            <h2 className="text-xl font-semibold mb-2">AI Feedback</h2>
            <div className="bg-gray-100 p-6 rounded-lg prose max-w-none h-[calc(100vh-230px)] max-h-[1070px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
              <ReactMarkdown 
                components={{
                  h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-4 mt-4" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-xl font-bold mb-4 mt-4" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-lg font-bold mb-4 mt-4" {...props} />,
                  h4: ({node, ...props}) => <h4 className="text-base font-bold mb-4 mt-4" {...props} />,
                  h5: ({node, ...props}) => <h5 className="text-sm font-bold mb-4 mt-4" {...props} />,
                  h6: ({node, ...props}) => <h6 className="text-xs font-bold mb-4 mt-4" {...props} />,
                }}
              >
                {feedback}
              </ReactMarkdown>
            </div>

            <div className="flex justify-between mt-4">
              <Button variant="outline" onClick={handleDownload}>
                Export Feedback
              </Button>
              <Button variant="outline" onClick={() => navigate("/upload", { 
              })}>
                Audit Another Resume(s) 
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
