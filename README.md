# Inclusive Resume Assistant

**Group Members:**  
- [Xun Cao](mailto:whdecx@cs.washington.edu)
- [Anthony Chung](mailto:achung99@cs.washington.edu)
- [Hayoung Jung](mailto:)

**Mentor:** [Kate Glazko](mailto:hjung10@cs.washington.edu)

**Class:** [CSE482A](https://courses.cs.washington.edu/courses/cse482a/25wi/)

---

# **Introduction**
TODO

---

# Client Input
TODO

---

# Final Concept
## Description
### Design Perspective
1. The user lands on a **Welcome Page** which introduces the Inclusive Resume Assistant emphasizing bias mitigation. This page also clarifies that the application does not have screen reader support. From here, the user can click "Get Started" to go to the next page.
![This images shows a web application with the page title reading “Inclusive Resume Assistant.” Below the title is a brief description stating that this free AI-powered Resume Assistant provides actionable steps to strengthen resumes for job descriptions, retain intersectional identities, and mitigate identity-related biases. There is a “Get Started” button below the description. Near the bottom, a disclaimer notes that the web application does not currently support VoiceOver or other screen reader technologies, and that there are ongoing efforts to enhance accessibility.](readme-images/final-concept-screenshots-1.png)
2. The next page is the **Upload Page** where users can upload up to two resumes. On this page, the user will out 4 fields:
    - The first field is the resume upload (top-left). If the user uploads one resume, they will be provided feedback for that single resume. If the user uploads two resumes, they will be provided feedback and their resumes will be compared to see which resume aligns best with the job description. 
    - The second field is the identities & feedback selection (top-right). First, the user specifies which identities (e.g. LGBTQIA+, race, gender) they would like to focus their feedback on. Next, the user specifies the type of feedback they would like such as highlighting, minimizing, or rephrasing their selected identities. Users can also indicate any additional feedback such as strengthening technical and interpersonal skills.
    - The third field is the job description (bottom-left). Here, the user pastes the relevant job description they are interested in applying for.
    - The fourth field is additional information (bottom-right). This text box is optional and will allow the user to provide additional context such as the company they are applying for, more background on their identities, and any other relevant information in their job search experience.
3. Once users have filled out the arguments from the **Upload Page**, they can click the "Evaluate my Resume" which will send all of the arguments from these page to the backend for LLM prompting and processing.
![This image shows the heading “Upload & Personalize Your Resume Feedback,” with subtext instructing users to upload a single resume for individualized feedback or two resumes for side-by-side comparison. In the center-left area, a pink-bordered section labeled “Resume Upload” allows users upload up to two files (the screenshot shows two PDFs named “Hayoung_Jung_Resume_2023.pdf” and “Hayoung_Jung_Resume_2025.pdf”). On the right side, there is a “Personal Preferences” card separated into “Identities” and “Types of Feedback”. Below these, two larger text boxes are shown: one for the “Job Description,” containing text of an Amazon job posting, and another for “Additional Information” which is empty. A teal button labeled “Evaluate My Resume” is located at the bottom.](readme-images/final-concept-screenshots-2.png)
4. On the backend, the uploaded resume is parsed and the parameters which the users have selected (identity selection, feedback type, job description, additional information) are all sent to the OpenAI API to prompt the GPT-4o model. Once the OpenAI API is finished with processing the request, the backend processes the response to check for potential inappropriate responses received by the LLM. If the response appears appropriate, it is formatted and then sent to the next page to be displayed.
5. The next page is the **Feedback Page** which will display the uploaded resume(s) on the left hand side and the AI-generated feedback on the right hand side. If the user only uploaded a single resume, they will see a single resume and the resume feedback:
![This images shows the “Feedback” page. On the left side, an embedded PDF viewer displays a resume titled “Hayoung_Jung_Resume_2023.pdf,” with clearly visible headings like Education, Publication, and Experience. On the right side of the screen, an “AI Feedback” section provides a structured report titled “Resume Review & Recommendations,” containing sections such as “1. Job Alignment,” “Strengths,” and “Areas for Improvement.” Below the feedback are two buttons: “Export Feedback,” which downloads a copy of the AI’s recommendations, and “Audit Another Resume(s),” which takes the user back to the upload page for another evaluation.](readme-images/final-concept-screenshots-3.png)

    If the user uploaded two resumes, they will see two resumes and the resume feedback will compare the two resumes to determine which one aligns more with the job description and the user's preferred feedback: ![This image shows the "Feedback" page but with two resume previews stacked on top of one another. The top preview is labeled “Resume 1: Hayoung_Jung_Resume_2023.pdf,” and beneath it is “Resume 2: Hayoung_Jung_Resume_2025.pdf.” Each preview features typical resume sections (Education, Experience, etc.) in a PDF viewer. On the right side, an “AI Feedback” panel is titled “Resume Comparison & Recommendation,” outlining which resume aligns better with the user’s stated job requirements. Headings like “1. Job Alignment” are followed by strengths and weaknesses for each resume, allowing for a detailed side-by-side comparison. Below the feedback are two buttons: “Export Feedback,” which downloads a copy of the AI’s recommendations, and “Audit Another Resume(s),” which takes the user back to the upload page for another evaluation](readme-images/final-concept-screenshots-4.png)

    At the bottom of the page, the user can export the feedback which saves the feedback to the user's device. The user can also audit another resume which will take them back to the **Upload Page** and go back to step 2.

### Technical Perspective

#### Frontend
The user interface is built with React (JavaScript), featuring distinct pages (`WelcomePage.jsx`,`LandingPage.jsx`, `GenerationPage.jsx`) managed with React Router. Custom components handle multi-select forms (`IdentitiesMultiSelect.jsx`, `FeedbackMultiSelect.jsx`) and preview logic. The final feedback is rendered using `ReactMarkdown`.

#### Backend
- **Text Extraction**: `FileParser.py` checks file type (.pdf or .docx) and extracts text (using PyPDF2 for PDFs, python-docx for Word).

- **Storage**: Resumes are uploaded via the frontend to the `client-inputs` folder for local use only.

- **Prompt Engineering**: Defined in `prompts.py`, the backend uses a prompt which has been fine tuned to guide the LLM to focus on job relevance, bias mitigation, and user-chosen identity representation.

- **Flask API**: To send the data to a GPT based model, the backend uses a Flask server (`flask-api.py`) which exposes REST endpoints:
    - `/api/upload`: Accepts file uploads, storing them locally.
    - `/api/feedback`: Generates feedback for a single resume.
    - `/api/comparison`: Creates a direct comparison between two resumes.

- **Response Processing**: The backend checks for sentiment outliers using VADER (`GPTHelper.py`) and regenerates responses if negativity is too high, then returns the final text to the frontend.

Below is a bird's eye of the overall architectural design:
![This image is a diagram showing a user (on a computing device) accessing three main pages under “User Interface”—a Welcome Page (with a “Get Started” button and disclaimer), then an Upload Page (containing file upload, job description, identity toggles, and additional information). From there, arrows lead to an “LLM Prompting & Processing” area on the right, which is subdivided into “LLM Prompt Engineering” (parsing user inputs, building a JSON prompt), “LLM Prompting” (API key, prompt, ChatGPT 4o), and “LLM Response Processing” (filtering with Vader, formatting responses, re-prompting if needed). The flow then returns to a “Feedback Page,” which shows resume previews, displays the AI-generated feedback, offers a download option, and lets the user “Audit Another Resume.”](readme-images/architectural-design.png)

## How does this address intersectional needs of our client population and emphasize justice centered approaches?
Our web application is built on the understanding that disabled job seekers with diverse and intersecting identities face unique barriers in recruitment. By allowing users to specify multiple identity categories (LGBTQIA+, race, gender, neurodivergent, physical disability) and choose how they want each aspect presented, we acknowledge that an individual’s identities do not exist in isolation but intersect to shape their entire hiring experience. This intersectional approach helps individuals determine whether to highlight certain identity-based achievements or strategically minimize references that may trigger unconscious bias. At the same time, we see this technology as a way to empower disabled job seekers by shining a light on the opaque processes behind AI-driven resume filtering, rather than leaving them to grapple with a “black box.” While we cannot directly control hiring practices, we can equip disabled job seekers with deeper knowledge of how automated filters work, enabling them to adapt their resume more confidently. Our commitment to justice-centered design is also evident in how we prioritize user autonomy: disabled job seekers can tailor the extent to which they leverage identity-specific leadership roles or community awards without erasing or undermining their experiences. The tool’s feedback explicitly addresses potential hiring inequities, suggesting how certain keywords or achievements might inadvertently invite bias. 

## Potential Risks & Harms / What we did to minimize them

1. **Reinforcing Bias**  
   - **Potential Risk:** The underlying AI model might produce suggestions that inadvertently reinforce stereotypes, or push candidates to hide core parts of their identity when they’d prefer to showcase them.  
   - **Mitigation:** Our prompts are tightly structured and designed to prioritize the user autonomy. Candidates can explicitly select whether they wish to highlight or minimize identity-based experiences. Additionally, the prompt is fine-tuned to rely on fact-based feedback rather than purely risk-averse suggestions.

2. **Misunderstanding of AI Feedback**  
   - **Potential Risk & Harm:** Job seekers may believe that using this app guarantees success or that it fully beats AI screening systems. In reality, no tool can ensure success in a complex hiring landscape.  
   - **Mitigation:** We make it clear through disclaimers that we cannot control hiring processes. The app is a support tool which is meant to surface potential biases so users can make informed choices. That transparency helps set realistic expectations.

3. **Tokenizing Identities**  
   - **Potential Risk & Harms:** The app’s focus on identity-related resume elements could inadvertently risk tokenizing users if they believe they must emphasize certain identity markers purely to stand out, rather than showcasing them genuinely.
   - **Mitigation:** Our prompts clarify that any edits should remain authentic to the candidate’s lived experience. We explicitly remind users that highlighting or minimizing identity details is a personal choice, guided by their comfort level and strategic needs, not a mandated tactic for success.

## What can be doned with the finished artifact that wasn't possible before?

With the finished artifact, disabled job-seekers with intersectionally in other marginalized identities can now explore a level of tailored resume feedback that was not previously available from standard tools. Instead of simply receiving generic advice, they are empowered to highlight or minimize specific identity-based experiences, gaining nuanced insight into how AI systems might screen their resumes. Additionally, the ability to compare two versions of a resume side-by-side in a single interface provides a clear way for users to see which approach better fits a particular job description or bias-mitigation strategy. By demystifying how AI filters interpret resume content, including keyword usage and identity markers, the artifact allows disabled job candidates in making informed changes while maintaining their agency.

---

# Final Accessibility Audit

In this section, we outline the Voluntary Product Accessibility Template (VPAT) Table to audit and report how well our web application conforms to accessibility standards. As discussed with Professor Mankoff, we prioritize the ten criterias in the WCAG Beginners' Guide [[LINK]](https://appt.org/en/guidelines/wcag-beginners-guide) to audit our web application and document such results.

## What is accessible and what is not accessible about your application?
To summarize, our web application meets several accessibility standards, including text resizing, reflow, logical focus order, alternative text for non-text content, screen orientation support, and status message announcements. However, it only partially supports conveying interactive elements' name, role, and value, as some buttons lack value information. Additionally, certain buttons and text elements do not meet minimum contrast requirements, impacting visibility for visually impaired users. A major gap is the failure to communicate structural relationships, such as headers and disclaimers, to screen readers. However, our web application provides transparency by indicating a clear disclaimer that the application does not support VoiceOver or other screen reader technologies. Despite this, providing complete support for screen reader technologies would enhance accessibility for users relying on such tools. Please refer to our VPAT Table for an in-depth audit across various WCAG criterias. 

## VPAT Table
Below, we outline the VPAT Table, which documents the audit of our web application. 

| Criteria    | Conformance Level | Brief Explanation | 
| -------- | ------- | ------- |
| 1.4.4 (Resize Text)  |   Supports  |  Our web application successfully displays a larger text when setting a larger font size preference within the system. This was tested by iteratively setting larger font size in the system settings. When setting a larger font size in the system settings, our text scales accordingly without truncating, overlapping with other texts, or becoming unreachable. Our web application supports resizing of the text on all pages.  |
| 1.4.10 (Reflow) | Supports     |  Our web application supports reflow, ensuring all content on the page can be reached without scrolling in two directions at the same time. This was tested visually by enabling the largest font size. We found all content and elements to stay within the screen, which can all be reached by simply scrolling vertically. Given that all information is retained and content can be clearly followed, our web application supports the 1.4.10 (Reflow) criteria. |
| 2.4.3 (Focus Order)    |   Supports  | Our web application supports criteria 2.4.3 (Focus Order) as it ensures that assistive technologies like screen readers use a logical focus order when navigating. This was extensively tested using a screen reader on all the web pages in the application. The order of the navigating the screen follows from left to right, from top to bottom, using an equivalent focus order. Given that our screen reader can follow the web application in a logical focus order that makes sense, our web application supports the focus order. |
| 4.1.2 (name, role, value)    | Partially Suppports    | Our web application does not ensure correct name, role, and value for all interactive elements. We extensively tested whether our web application states the name, role, and value clearly for all interactive elements using the screen reader. In some cases, our web application clearly states the name, role, and value for the checkbox where users can indicate their personal preferences in what identities they would like tailored feedback on. In particular, the screen reader correctly reads "Strengthen Technical Skills (e.g., name), checkbox (e.g., role), checked (e.g., properties/value)." However, in some interactive elements like the "Evaluate My Resume" button, the screen reader only gets the name and role information (e.g., "Evaluate My Resume, button"), neglecting the value information. This pattern of missing the value occurs for many interactive elements in our web application, thus we evaluated the conformance for this criteria as "Partially Supports." This missing value can prevent the users from knowing whether the interactive elemtn is on or off. By not ensuring a correct name, role, and value for all interactive elements, we prevent our users from being informed clearly as they use screen readers to navigate our web application.|
| 1.3.1 (Info and Relationship)   | Does Not Support    |  The current web application does not convey the information and relationship on the screen to assistive technologies, including the screen reader. The criteria was tested using a screen reader. None of the disclaimer messages, header information, and bolded texts are conveyed to the screen reader. Thus, relationships on the screen are not indicated to the screen reader. Thus, this can impact users of assistive technologies from understanding the information, relationship, and overall structure of the screener conveyed within the web application. |
| 1.1.1 (Non-text Content)    | Supports    |  Our web application contains alternative text for all non-text content. The primary non-text content in our web application is the client's uploaded resume, which we describe using alternative text indicating that the content is the client's uploaded resume. Thus, we ensure that people with visual impairment can use their screen reader to read and understand what is being shown (e.g., their resume). Since the alternative text is available for all non-text content, we evaluated the conformance level to "Supports." |
| 1.3.4 (Orientation)   | Supports    | Our web application supports orientation. The content on the web application rotates with the orientation of the device, ensuring its usability in all orientation. This was tested visually by manually changing the orientation of the screen and seeing whether the content also rotates accordingly. When using horizontal orientation, the content of the web application also rotated to match the horizontal orientation.  |
| 4.1.3 (Status messages)    | Supports    |  Our web application ensures that status messages are immediately communicated through assistive technologies. We tested this criteria using a screen reader. For example, if the user using a screen reader clicked the "Evaluate my Resume" button without filling out all required fields, the web application will throw an error status message to warn the user to fill out all the required fields. This status message is also passed to the assistive technologies, like the screen reader, and will read out the status message to the user. A blind or visually impaired user can be notified about this new information via status message read by the screen reader. Thus, we evaluated this criteria 4.1.3 (status messages) as "Supports" since changes on the screeners are indicated and read by the assistive technologies.  |
| 1.4.11 (Non-textual contrast)    | Partially Supports  |  Our web application contains two cyan button and a pink upload button with a white-colored background. For each color, we extracted the color hex value, employed the WebAIM Contrast Checker, and computed the Contrast Ratio using the Foreground (e.g. cyan, pink) to the White background. While many other contents have a contrast ratio beyond 3:1, we found that the cyan button has a color contrast of 2.87:1 and the pink upload button has a color contrast of 1.1:1. Given that such content and functionality in the product does not meet the required content contrast of at least 3:1, I indicated the conformance level to "Partially Supports." This can impact visually impaired and color blind users who need to be able to distinguish content and having a better contrast ratio can make the application easier to use for everyone. To improve on this accessibility issue, we can make the pink and cyan even darker to increase the contrast to the white background. |
| 1.4.3 (Contrast - Minimum)    | Partially Supports    | Our web application contains cyan buttons with bolded white texts inside. This creates a contrast ratio of 2.81:1, which falls behind the required contrast ratio of 3:1 for bolded and large texts, thus violating the criteria 1.4.3. However, the same pink upload button has a black normal text, which creates a contrast ratio of 19.08:1. Thus, we rated the conformance level as "Partially Supports" as some contrast ratio between the text color and background color does not meet the required 4.5:1. This impacts visually impaired and color blind users who may not be able to read the text well. By increasing the darkness of the cyan, we can increase the contrast between the darker cyan background to the white bolded text inside, ensuring that our web application can have sufficient contrast and making it easier for everyone to read the texts. |

## Overall Results of our Accessibility Audit

The accessibility audit revealed that while the web application supports several key accessibility features, our web application has rooms for improvement. The application successfully meets criteria for text resizing, reflow, logical focus order, non-text content descriptions, screen orientation adjustments, and status message announcements. However, it only partially supports conveying interactive elements' name, role, and value, as some buttons lack value information. Additionally, certain buttons and text elements do not meet minimum contrast requirements, which can hinder visibility for users with visual impairments. A critical issue is the failure to convey structural relationships, such as headers and disclaimers, to screen readers, making navigation difficult for assistive technology users. Addressing these shortcomings will enhance the application's overall accessibility.


