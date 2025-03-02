import { UploadIcon } from "lucide-react";
import React, { useState } from "react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { IdentitiesMultiSelect } from "./IdentitiesMultiSelect";

export const LandingPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      console.log("File selected:", file.name);
    }
  };

  const handleUploadClick = () => {
    document.getElementById("resumeUploadInput")?.click();
  };

  return (
    <div className="bg-white flex flex-row justify-center w-full">
      <div className="bg-white w-full max-w-[1280px] py-9 px-4 relative">
        <header className="text-center mb-16">
          <h1 className="font-bold text-[32px] leading-8 mb-6 [font-family:'Inter',Helvetica]">
            Inclusive Resume Assistant
          </h1>
          <h2 className="font-bold text-[25px] leading-[25px] mb-4">
            Get AI feedback on your resume, instantly.
          </h2>
          <p className="text-xl leading-5 max-w-[975px] mx-auto">
            Our free AI-powered Resume Assistant provides actionable steps to
            strengthen resume for job descriptions, retain their intersectional
            identities, and mitigate identity-related biases to stand out.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left side: Resume Upload and Job Description */}
          <div className="space-y-6">
            {/* Resume Upload Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl tracking-[-0.48px]">
                  Resume test
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[150px] bg-[#faf2f2] border border-dashed border-black flex flex-col items-center justify-center">
                  <UploadIcon className="w-12 h-12 mb-2" />
                  <p className="font-heading text-center mb-2">
                    Upload your resume file here
                  </p>
                  <p className="text-[15px] font-semibold mb-2">
                    English resumes in PDF and Word Docs. Max 2MB file in size.
                  </p>

                  <input
                    id="resumeUploadInput"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <Button variant="outline" onClick={handleUploadClick}>
                    Choose File
                  </Button>
                </div>

                {selectedFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    Selected file: {selectedFile.name}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-2xl tracking-[-0.48px]">
                  Job Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  className="min-h-[150px]"
                  placeholder="Copy-and-paste the job description here."
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <h3 className="text-2xl font-semibold tracking-[-0.48px]">
              Personal Preferences
            </h3>
            <p className="text-gray-600">
              Share anything you wish with us to make feedbacks more personal.
            </p>

            <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Identities</CardTitle>
                <CardDescription>
                  Indicate any types of identities that you want us to focus on.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Instead of <Select>, we use our new multi-select */}
                <IdentitiesMultiSelect />
              </CardContent>
            </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Types of Feedbacks</CardTitle>
                  <CardDescription>
                    Pick any types of feedbacks that you wish to hear about.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="option">Choose</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  className="min-h-[100px]"
                  placeholder="Anything specific that you would like us to know, including but not limited to certain identities, tailoring to specific company, and evaluating for a specific identity biases."
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-center mt-12">
          <Button className="bg-[#5ba4a4] hover:bg-[#4a9393] text-white font-bold text-xl px-8 py-4">
            Evaluate My Resume
          </Button>
        </div>
      </div>
    </div>
  );
};
