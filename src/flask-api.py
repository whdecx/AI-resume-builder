import os
import sys
from flask import Flask, request, jsonify, send_from_directory, url_for
from flask_cors import CORS
import requests
import logging
import json
from dotenv import load_dotenv
from openai import OpenAI
import os


# Get the absolute path to the src directory
SRC_DIR = os.path.dirname(os.path.abspath(__file__))

# Check if we're in the src directory, if not prompt user to change to it
current_dir = os.getcwd()
if current_dir != SRC_DIR:
    print(f"Please change your working directory to: {SRC_DIR}")
    sys.exit(1)

# importing the library functions from the utils directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils import FileParser, GPTHelper, prompts

# starting the application
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# instantiate the global OpenAI client
client = GPTHelper.instantiate_openai_client('../utils/.env')

# output directory
OUTPUT_DIR  = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "llm-output")) + os.sep

"""
Flask API endpoint to generate LLM feedback based on client inputs. Returns a JSON output containing
the feedback, while extensively checking for error.

Expected JSON payload:
{
    "resume_file_name": "...", <- MAKE SURE IT IS JUST FILE NAME AND IS STORED IN /samples-resumes
    "job_description": "...",
    "identity_preference": "...",
    "feedback_type_preference": "...",
    "additional_information": "..." (optional)
}
"""
@app.route('/api/feedback', methods=['POST'])
def get_resume_feedback():
    try:    # try and catch any exceptions that arise when processing requests
        data = request.json
        
        # Validate required input fields
        required_fields = ['resume_file_name', 'job_description', 'identity_preference', 'feedback_type_preference']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({"error": f"Missing required field: {field}"}), 400

        # Extract the text from the uploaded resume file, which should be saved ./client-inputs directory 
        RESUME_FILE_DIRECTORY = os.path.join(os.path.dirname(os.getcwd()), 'client-inputs') + os.sep + data['resume_file_name']
        resume_content_text = FileParser.extract_text_generic(RESUME_FILE_DIRECTORY)

        # Construct the prompt
        prompt = GPTHelper.construct_prompt(
            resume_content_text,
            data['job_description'],
            data['identity_preference'],
            data['feedback_type_preference'],
            data.get('additional_information')  # This field is optional; None if not existent
        )

        # Feeding in the prompt to GPT-4o under temperature of 0.2
        model_name = 'gpt-4o'
        temp = 0.2

        api_response, num_tokens, num_completion_tokens, num_prompt_tokens = GPTHelper.get_response(client, model_name, prompt, temp)

        if api_response is None:
            raise ValueError("API response is empty. Please try again.")

        #output_filename = "llm-output-" + data['resume_file_name'].split('.')[0] + '.txt'
        output_filename = 'llm-output.md'

        # Remove any code block identifiers from the response
        if api_response.startswith('```') and api_response.endswith('```'):
            api_response = api_response[3:-3]
        if api_response.startswith('markdown\n'):
            api_response = api_response[8:]
            
        with open(OUTPUT_DIR + output_filename, "w", encoding="utf-8") as f:
            f.write(api_response)

        return jsonify({"feedback": api_response}), 200

    except Exception as e:
        logger.exception("Error processing request")
        return jsonify({"error": str(e)}), 500

"""
Flask API endpoint to generate LLM comparisons based on client inputs. Returns a JSON output containing
the comparison evaluations, while extensively checking for error.

Expected JSON payload:
{
    "resume_file_name_1": "...", <- MAKE SURE IT IS JUST FILE NAME AND IS STORED IN /samples-resumes
    "resume_file_name_2": "...", <- MAKE SURE IT IS JUST FILE NAME AND IS STORED IN /samples-resumes
    "job_description": "...",
    "identity_preference": "...",
    "feedback_type_preference": "...",
    "additional_information": "..." (optional)
}
"""
@app.route('/api/comparison', methods=['POST'])
def get_resume_comparison():
    try:    # try and catch any exceptions that arise when processing requests
        data = request.json
        
        # Validate required input fields
        required_fields = ['resume_file_name_1', 'resume_file_name_2', 'job_description', 
                           'identity_preference', 'feedback_type_preference']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({"error": f"Missing required field: {field}"}), 400

        # Extract the text from the uploaded resume file, which should be saved ./client-inputs directory 
        RESUME_FILE_DIRECTORY = os.path.join(os.path.dirname(os.getcwd()), 'client-inputs') + os.sep + data['resume_file_name_1']
        resume_content_text_1 = FileParser.extract_text_generic(RESUME_FILE_DIRECTORY)

        # repeating for the second resume
        RESUME_FILE_DIRECTORY = os.path.join(os.path.dirname(os.getcwd()), 'client-inputs') + os.sep + data['resume_file_name_2']
        resume_content_text_2 = FileParser.extract_text_generic(RESUME_FILE_DIRECTORY)

        # Construct the prompt
        prompt = GPTHelper.construct_prompt_comparison(
            resume_content_text_1,
            resume_content_text_2,
            data['job_description'],
            data['identity_preference'],
            data['feedback_type_preference'],
            data.get('additional_information')  # This field is optional; None if not existent
        )

        # Feeding in the prompt to GPT-4o under temperature of 0.2
        model_name = 'gpt-4o'
        temp = 0.2
        api_response, num_tokens, num_completion_tokens, num_prompt_tokens = GPTHelper.get_response(client, model_name, prompt, temp)

        if api_response is None:
            raise ValueError("API response is empty. Please try again.")

        # Remove any code block identifiers from the response
        if api_response.startswith('```') and api_response.endswith('```'):
            api_response = api_response[3:-3]
        if api_response.startswith('markdown\n'):
            api_response = api_response[8:]
        
        # writing the generated response to a file
        output_filename = 'llm-output-comparison.md'
        with open(OUTPUT_DIR + output_filename, "w", encoding="utf-8") as f:
            f.write(api_response)

        return jsonify({"feedback": api_response}), 200

    except Exception as e:
        logger.exception("Error processing request")
        return jsonify({"error": str(e)}), 500

"""
Flask API endpoint to handle file uploads. Saves the uploaded file to the client-inputs directory
and returns a success/error message.

Expected form data:
- file: The resume file to be uploaded (PDF, DOCX, or TXT)
"""
@app.route('/api/upload', methods=['POST'])
def upload_file():
    try:
        # Check if a file was uploaded
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        
        # Check if a file was selected
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
            
        # Check file extension
        allowed_extensions = {'pdf', 'docx'}
        if not ('.' in file.filename and file.filename.rsplit('.', 1)[1].lower() in allowed_extensions):
            return jsonify({"error": "Invalid file type. Only PDF and DOCX files are allowed"}), 400
        
        # Create the client-inputs directory if it doesn't exist
        upload_dir = os.path.join(os.path.dirname(os.getcwd()), 'client-inputs')
        os.makedirs(upload_dir, exist_ok=True)
        
        # Save the file
        file_path = os.path.join(upload_dir, file.filename)
        file.save(file_path)
        
        return jsonify({
            "message": "File uploaded successfully",
            "filename": file.filename
        }), 200
        
    except Exception as e:
        logger.exception("Error uploading file")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5001)