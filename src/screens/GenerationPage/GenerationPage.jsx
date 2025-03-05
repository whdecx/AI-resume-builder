import React, { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import { useLocation } from 'react-router-dom';

export const GenerationPage = () => {
  const location = useLocation();
  const { userData, feedback } = location.state || {};
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const count = 0;

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch the uploaded resume file URL
        const fileResponse = await fetch(`http://localhost:5001/api/files/${userData.resume_file_name}`);
        if (fileResponse.ok) {
          const fileBlob = await fileResponse.blob();
          const fileUrl = URL.createObjectURL(fileBlob);
          setFileUrl(fileUrl);
        }

        // Fetch the LLM feedback
        const feedbackResponse = await fetch(`http://localhost:5001/api/llm-output/llm-output.txt`);
        if (feedbackResponse.ok) {
          const feedbackText = await feedbackResponse.text();
          setFeedback(feedbackText);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    if (userData?.resume_file_name) {
      fetchData();
    }

    // Cleanup function to revoke object URL
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [userData?.resume_file_name]);

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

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
            {fileUrl && (
              <iframe
                src={fileUrl}
                className="w-full h-[800px]"
                title="Resume PDF"
              />
            )}
          </div>
          <div className="w-1/2 pl-8">
            <h2 className="text-xl font-semibold mb-4">AI Feedback</h2>
            <div className="bg-gray-100 p-6 rounded-lg prose max-w-none">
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
          </div>
        </div>
      </div>
    </div>
  );
};
