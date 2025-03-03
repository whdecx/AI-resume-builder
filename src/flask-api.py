import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import logging
import json
from dotenv import load_dotenv
from openai import OpenAI

# starting the application
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

"""
Instantiates and returns the OpenAI client using the API key within the /utils/.env file.
"""
def instantiate_openai_client():
    # Load environment variables
    load_dotenv(dotenv_path='../utils/.env')

    # Get API key from environment variables
    OPENAI_API_KEY = os.getenv("OPENAI_KEY")
    if not OPENAI_API_KEY:
        logger.error("OpenAI API key not found. Please set the OPENAI_API_KEY environment variable in a .env file within the utils directory.")

    # instantiating client
    client = OpenAI(api_key=OPENAI_API_KEY)
    return client


@app.route('/api/feedback', methods=['POST'])
def get_resume_feedback():
    """
    API endpoint to process resume feedback requests.
    
    Expected JSON payload:
    {
        "resume_content": "...",
        "job_description": "...",
        "identity_preference": "...",
        "feedback_type_preference": "...",
        "additional_information": "..." (optional)
    }"""

    data = request.json
    job_description = data.get("job_description", "")
    resume = data.get("resume", "")
    identities = data.get("identities", "")
    feedback_approach = data.get("feedback_approach", "general")




    try:
        response = openai.ChatCompletion.create(
            model="gpt-4o",
            messages=[{"role": "system", "content": "You are a helpful AI assistant analyzing job applications."},
                      {"role": "user", "content": prompt}]
        )
        result = response["choices"][0]["message"]["content"]
        return jsonify({"response": result})
    except Exception as e:
        return jsonify({"error": str(e)}), 500





if __name__ == "__main__":
    app.run(debug=True)

# parse resume in pdf, get all other text input, build prompt, input to GPT-4o
# 