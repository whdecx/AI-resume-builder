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
![Welcome Page](readme-images/final-concept-screenshots-1.png)
2. The next page is the **Upload Page** where users can upload up to two resumes. On this page, the user will out 4 fields:
    - The first field is the resume upload (top-left). If the user uploads one resume, they will be provided feedback for that single resume. If the user uploads two resumes, they will be provided feedback and their resumes will be compared to see which resume aligns best with the job description. 
    - The second field is the identities & feedback selection (top-right). First, the user specifies which identities (e.g. LGBTQIA+, race, gender) they would like to focus their feedback on. Next, the user specifies the type of feedback they would like such as highlighting, minimizing, or rephrasing their selected identities. Users can also indicate any additional feedback such as strengthening technical and interpersonal skills.
    - The third field is the job description (bottom-left). Here, the user pastes the relevant job description they are interested in applying for.
    - The fourth field is additional information (bottom-right). This text box is optional and will allow the user to provide additional context such as the company they are applying for, more background on their identities, and any other relevant information in their job search experience.
3. Once users have filled out the arguments from the **Upload Page**, they can click the "Evaluate my Resume" which will send all of the arguments from these page to the backend for LLM prompting and processing.
![Upload Page](readme-images/final-concept-screenshots-2.png)
4. On the backend, the uploaded resume is parsed and the parameters which the users have selected (identity selection, feedback type, job description, additional information) are all sent to the OpenAI API to prompt the GPT-4o model. Once the OpenAI API is finished with processing the request, the backend processes the response to check for potential inappropriate responses received by the LLM. If the response appears appropriate, it is formatted and then sent to the next page to be displayed.
5. The next page is the **Feedback Page** which will display the uploaded resume(s) on the left hand side and the AI-generated feedback on the right hand side. If the user only uploaded a single resume, they will see a single resume and the resume feedback:
![Feedback Page (one resume)](readme-images/final-concept-screenshots-3.png)

    If the user uploaded two resumes, they will see two resumes and the resume feedback will compare the two resumes to determine which one aligns more with the job description and the user's preferred feedback: ![Feedback Page (two resumes)](readme-images/final-concept-screenshots-4.png)

    At the bottom of the page, the user can export the feedback which saves the feedback to the user's device. The user can also audit another resume which will take them back to the **Upload Page** and go back to step 2.

### Technical Perspective
![Architectural Design](readme-images/architectural-design.png)

## How does this address intersectional needs of our client population and emphasize justice centered approaches?

## Potential Risks & Harms / What we did to minimize them

## What is accessible? What is not accessible?

## What can be doned with the finished artifact that wasn't possible before?

---

# Final Accessibility Audit
TODO
