import { UploadIcon } from "lucide-react";
import { Loader2 } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "../../components/ui/card";
import { Textarea } from "../../components/ui/textarea";
import { IdentitiesMultiSelect } from "./IdentitiesMultiSelect";
import { FeedbackMultiSelect } from "./FeedbackMultiSelect";
import { useLocation, useNavigate } from 'react-router-dom';



export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData} = location.state || {} || {};

  // Various state variables
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFile2, setSelectedFile2] = useState(null);
  const [selectedIdentities, setSelectedIdentities] = useState([]);
  const [selectedFeedbackTypes, setSelectedFeedbackTypes] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false); // New state for loading indicator

  const [isToggled, setIsToggled] = useState(false);
  const [uploadAttempted, setUploadAttempted] = useState(false);

  const handleToggle = () => {
    setIsToggled(!isToggled);
  };
  

  useEffect(() => {
    if (userData) {
      console.log("User data received:", userData);
      setSelectedIdentities(userData.identity_preference || []);
      setSelectedFeedbackTypes(userData.feedback_type_preference || []);
      setJobDescription(userData.job_description || '');
      setAdditionalInfo(userData.additional_information || '');

      if (file) {
        setSelectedFile(file);
      }

      if (file2) {
        setSelectedFile2(file2);
      }
    }
    console.log("Current state:", selectedFeedbackTypes, selectedIdentities, jobDescription, additionalInfo);
  }, [userData]);

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files);

    console.log("Files selected:", files);

    if (files.length > 2) {
      alert("You can only upload up to 2 resumes.");
      return;
    }
    setSelectedFile2(null);
    const file = files[0];
    setSelectedFile(file);
    console.log("File selected:", file);

    try {
      const formData = new FormData();
      formData.append('file', file);
  
      const uploadResponse = await fetch('http://localhost:5001/api/upload', {
        method: 'POST',
        body: formData,
      });
  
      if (!uploadResponse.ok) {
        throw new Error('File upload failed');
      }
      console.log("File uploaded successfully:", file.name);
    } catch (error) {
      console.error('Error during file upload:', error);
      // You might want to add error handling UI here
    }

    if (files.length == 2) {
      const file2 = files[1];
      setSelectedFile2(file2);
      console.log("File 2 selected:", file2);

      try {
        const formData = new FormData();
        formData.append('file', file2);
    
        const uploadResponse = await fetch('http://localhost:5001/api/upload', {
          method: 'POST',
          body: formData,
        });
    
        if (!uploadResponse.ok) {
          throw new Error('File upload failed');
        }
        console.log("File uploaded successfully:", file2.name);
      } catch (error) {
        console.error('Error during file upload:', error);
        // You might want to add error handling UI here
      }
    }
  };

  // Simplify handleUploadClick to just trigger file selection
  const handleUploadClick = () => {
    setUploadAttempted(true);
    document.getElementById("resumeUploadInput")?.click();
  };

  const handleEvaluateClick = async () => {
    console.log("Current Eval State:", selectedFeedbackTypes, selectedIdentities, jobDescription, additionalInfo);

    try {
      if (
        !selectedFile ||
        selectedIdentities.length === 0 ||
        selectedFeedbackTypes.length === 0 ||
        !jobDescription.trim()
      ) {
        alert("Please fill out all required fields.");
        return;
      }

      // Add resume count validation based on toggle state
      if (isToggled) {
        // Compare mode - needs exactly 2 files
        if (!selectedFile || !selectedFile2) {
          alert("Compare mode requires two resume files. Please upload both resumes.");
          return;
        }
      } else {
        // Individual mode - needs exactly 1 file
        if (!selectedFile) {
          alert("Please upload a resume file.");
          return;
        }
        if (selectedFile2) {
          alert("Individual mode requires only one resume file. Please toggle to Compare mode if you want to evaluate two resumes.");
          return;
        }
      }

      // Set loading state to true before starting the process
      setIsLoading(true);

      // // First, upload the file if it hasn't been uploaded yet
      // if (selectedFile) {
      //   const formData = new FormData();
      //   formData.append('file', selectedFile);
        
      //   const uploadResponse = await fetch('http://localhost:5001/api/upload', {
      //     method: 'POST',
      //     body: formData,
      //   });

      //   if (!uploadResponse.ok) {
      //     throw new Error('File upload failed');
      //   }
      // }

      // if (selectedFile2) {
      //   const formData = new FormData();
      //   formData.append('file', selectedFile2);
        
      //   const uploadResponse = await fetch('http://localhost:5001/api/upload', {
      //     method: 'POST',
      //     body: formData,
      //   });

      //   if (!uploadResponse.ok) {
      //     throw new Error('File upload failed');
      //   }
      // }

      // Then send data to the feedback API
      const identityMap = {
        'lgbtqia': 'LGBTQIA+',
        'race': 'Race',
        'gender': 'Gender',
        'neurodivergent': 'Neurodivergent',
        'physical-disability': 'Physical Disability'
      };

      const feedbackMap = {
        'strengthen': 'Strengthen Identities',
        'hide': 'Hide Identities',
        'rephrase': 'Rephrase Identities',
        'technical': 'Strengthen Technical Skills',
        'interpersonal': 'Strengthen Interpersonal Skills'
      };

      console.log("Data to send:", {
        resume_file_name: selectedFile.name,
        resume_file_name_2: selectedFile2?.name || null,
        job_description: jobDescription,
        identity_preference: selectedIdentities.map(value => identityMap[value]),
        feedback_type_preference: selectedFeedbackTypes.map(value => feedbackMap[value]),
        additional_information: additionalInfo
      });

      let response = null

      if (selectedFile2) {
        response = await fetch('http://localhost:5001/api/comparison', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            resume_file_name: selectedFile.name,
            resume_file_name_2: selectedFile2.name,
            job_description: jobDescription,
            identity_preference: selectedIdentities.map(value => identityMap[value]),
            feedback_type_preference: selectedFeedbackTypes.map(value => feedbackMap[value]),
            additional_information: additionalInfo
          })
        });

        
      } else {
        response = await fetch('http://localhost:5001/api/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            resume_file_name: selectedFile.name,
            job_description: jobDescription,
            identity_preference: selectedIdentities.map(value => identityMap[value]),
            feedback_type_preference: selectedFeedbackTypes.map(value => feedbackMap[value]),
            additional_information: additionalInfo
          })
        });
      }
      if (!response.ok) {
        throw new Error('Failed to get feedback');
      }

      const feedbackData = await response.json();

      console.log("File1: ", selectedFile);
      console.log("File2: ", selectedFile2);
      
      // Navigate to generation page with both user data and feedback
      navigate('/feedback', { 
        state: { 
          userData: {
            resume_file_name: selectedFile.name,
            resume_file_name_2: selectedFile2?.name || null,
            job_description: jobDescription,
            identity_preference: selectedIdentities,
            feedback_type_preference: selectedFeedbackTypes,
            additional_information: additionalInfo
          },
          feedback: feedbackData.feedback,
          selectedFile: selectedFile,
          selectedFile2: selectedFile2 || null
        }
      });
    } catch (error) {
      console.error('Error:', error);
      // Add error handling UI here
    } finally {
      // Reset loading state regardless of success or failure
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white flex flex-row justify-center w-full">
      <div className="bg-white w-full max-w-[1280px] py-9 px-4 relative">
        <header className="text-center mb-16">
          <h1 className="font-bold text-[32px] leading-8 mb-6 [font-family:'Inter',Helvetica]">
            Upload & Personalize Your Resume Feedback
          </h1>
          <p className="text-xl leading-5 max-w-[975px] mx-auto">
            Upload a <u><b>one</b></u> resume to get invidualized AI feedback or upload <u><b>two</b></u> resumes to compare the feedback side by side.
          </p>
        </header>

        <p><span className="text-red-500">*</span> <em><b>Required field</b></em></p>
        <div className="grid grid-cols-1 md:grid-cols-2 grid-rows-2 gap-8 items-stretch">
          <Card className="flex flex-col h-full relative">

            {/* Toggle button with fixed dimensions and positioning */}
            <div className="absolute top-4 right-4 flex flex-col items-center z-10">
              <div className="w-11 h-6 relative">
                <button
                  onClick={() => setIsToggled(!isToggled)}
                  className="absolute inset-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
                  style={{ backgroundColor: isToggled ? "#2563eb" : "#e5e7eb" }}
                >
                  <span
                    className="absolute top-0.5 left-0.5 h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out"
                    style={{ transform: isToggled ? "translateX(20px)" : "translateX(0)" }}
                  />
                </button>
              </div>
              {/* Fixed-width container for the label */}
              <div className="w-36 text-center mt-1">
                <span className="text-sm">
                  Toggle to
                  <span className="font-bold">{isToggled ? " Individual" : " Compare"}</span>
                </span>
              </div>
            </div>

            <CardHeader>
            <CardTitle className="text-2xl tracking-[-0.48px]">
              Resume Upload <span className="text-red-500">*</span>
            </CardTitle>
            <CardDescription className="text-sm text-gray-600">
            {isToggled ? " For Comparing Two Resumes" : "For Invidualized AI feedback"}
            </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[210px] bg-[#faf2f2] border border-dashed border-black flex flex-col items-center justify-center">
                <UploadIcon className="w-12 h-12 mb-2" />
                <p className="font-heading text-center mb-2">
                  {isToggled ? "Upload your resume files here" : "Upload your resume file here"}
                </p>
                <p className="text-[15px] font-semibold mb-2">
                  English resumes in PDF and Word Docs (max upload of 2MB)
                </p>

                <input
                  id="resumeUploadInput"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  multiple
                  onChange={handleFileChange}
                />

                <Button variant="outline" onClick={handleUploadClick}>
                {isToggled ? "Choose Two Files" : "Choose File"}
                </Button>
              </div>

              {uploadAttempted && (
                <div className="mt-2 text-sm text-red-500">
                  {isToggled ? (
                    !selectedFile || !selectedFile2 
                      ? "Please upload two resumes for comparison" 
                      : null
                  ) : (
                    selectedFile2 
                      ? "Individual mode only supports one resume. Toggle to Compare mode for two resumes." 
                      : !selectedFile 
                        ? "Please upload a resume" 
                        : null
                  )}
                </div>
              )}

              {selectedFile2 ? (
                <p className="mt-2 text-sm text-gray-600">
                  Selected files: {selectedFile.name}, {selectedFile2.name}
                </p>
              ) : selectedFile ? (
                <p className="mt-2 text-sm text-gray-600">
                  Selected file: {selectedFile.name}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="flex flex-col h-full">
            <CardHeader>
              <CardTitle className="text-2xl tracking-[-0.48px]">
                Personal Preferences <span className="text-red-500">*</span>
              </CardTitle>
              <CardDescription>
              Share anything you wish with us to make feedbacks more personal.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Identities</CardTitle>
                    <CardDescription>
                      Indicate any identities for focused feedback.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <IdentitiesMultiSelect 
                      onChange={setSelectedIdentities}
                      initialValues={userData?.identity_preference || []}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Types of Feedback</CardTitle>
                    <CardDescription>
                    Pick any types of feedbacks that you wish to hear about. 
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FeedbackMultiSelect 
                      onChange={setSelectedFeedbackTypes}
                      initialValues={userData?.feedback_type_preference || []}
                    />
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <div>
            <Card className="flex flex-col h-full">
              <CardHeader>
                <CardTitle className="text-2xl tracking-[-0.48px]">
                  Job Description <span className="text-red-500">*</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  className="min-h-[150px]"
                  placeholder="Copy-and-paste the job description here."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </CardContent>
            </Card>

          </div>

          <Card className="flex flex-col h-full">
            <CardHeader>
              <CardTitle className="text-2xl tracking-[-0.48px]">
                Additional Information
              </CardTitle>
            </CardHeader>
            <CardContent>
            <Textarea
              className="min-h-[150px]"
              placeholder="Anything specific that you would like us to know, including but not limited to certain identities, tailoring to specific company, and evaluating for a specific identity biases."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
            />
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center mt-12">
          <Button 
            className="bg-[#5ba4a4] hover:bg-[#4a9393] text-white font-bold text-xl px-8 py-4" 
            onClick={handleEvaluateClick}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              "Evaluate My Resume"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};