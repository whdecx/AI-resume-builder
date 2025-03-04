import os
import sys
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import logging
import json
from dotenv import load_dotenv
from openai import OpenAI
import os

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

        # Extract the text from the uploaded resume file, which should be saved ./sample-resumes directory 
        RESUME_FILE_DIRECTORY = os.path.join(os.path.dirname(os.getcwd()), 'sample-resumes') + os.sep + data['resume_file_name']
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

        #output_filename = "llm-output-" + data['resume_file_name'].split('.')[0] + '.txt'
        output_filename = 'llm-output.txt'
        with open(OUTPUT_DIR + output_filename, "w", encoding="utf-8") as f:
            f.write(api_response)

        return jsonify({"feedback": api_response}), 200

    except Exception as e:
        logger.exception("Error processing request")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5001)