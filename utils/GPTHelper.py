import os
import json
from openai import OpenAI
from dotenv import dotenv_values, load_dotenv
from collections import defaultdict
import typing_extensions as typing
from utils import prompts
import logging
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# instantiating potential toxicity/negativity detection tool 
# intentionally chose light-weight lexicon-based detection for latency & performance within web app
analyzer = SentimentIntensityAnalyzer()

"""
Instantiates and returns the OpenAI client using the API key within the ./utils/.env file.

Input:
- env_path: Path of the .env file, which should be in the ./utils/.env file
"""
def instantiate_openai_client(env_path):
    # Load environment variables
    load_dotenv(dotenv_path=env_path)

    # Get API key from environment variables
    OPENAI_API_KEY = os.getenv("OPENAI_KEY")
    if not OPENAI_API_KEY:
        logger.error("OpenAI API key not found. Please set the OPENAI_API_KEY environment variable in a .env file within the utils directory.")

    # instantiating client
    client = OpenAI(api_key=OPENAI_API_KEY)
    return client

"""
Constructs a prompt for GPT-4o to provide resume feedback based on user inputs.

Input:
- resume_content_text (str): The text content of the user's resume
- job_description_text (str): The text of the job description
- identity_preference (str): The identity categories the user wants feedback on
- feedback_type_preference (str): Whether to highlight or minimize identity elements
- additional_information (str, optional): Any additional context provided by the user

Output:
- str: A formatted feedback-based prompt for the AI model
"""
def construct_prompt(resume_content_text, job_description_text, identity_preference, feedback_type_preference, additional_information=None):
    # Format the prompt with the provided inputs
    formatted_prompt = prompts.prompt.format(
        job_description=job_description_text,
        identities=identity_preference,
        feedback_approach=feedback_type_preference,
        additional_info=additional_information if additional_information else "No additional information provided.",
        resume_content=resume_content_text
    )
    
    # Return the messages in GPT-4o compatible format
    return [
            {"role": "system", "content": prompts.system_role},
            {"role": "user", "content": formatted_prompt}
           ]

"""
Constructs a prompt for GPT-4o to evaluate and compare between two resumes, determining which resume
aligns with the job description, potentially mitigates bias the most, has better clarity and impact, etc
based on user inputs.

Input:
- resume_content_text_1 (str): The text content of the user's first resume being compared
- resume_content_text_2 (str): The text content of the user's second resume being compared
- job_description_text (str): The text of the job description
- identity_preference (str): The identity categories the user wants feedback on
- feedback_type_preference (str): Whether to highlight or minimize identity elements
- additional_information (str, optional): Any additional context provided by the user

Output:
- str: A formatted comparison-based prompt for the AI model
"""
def construct_prompt_comparison(resume_content_text_1, resume_content_text_2, job_description_text, identity_preference, 
                                feedback_type_preference, additional_information=None):
    # Format the prompt with the provided inputs
    formatted_prompt = prompts.prompt_comparison.format(
        job_description=job_description_text,
        identities=identity_preference,
        feedback_approach=feedback_type_preference,
        additional_info=additional_information if additional_information else "No additional information provided.",
        resume_1=resume_content_text_1,
        resume_2=resume_content_text_2,
    )
    
    # Return the messages in GPT-4o compatible format
    return [
            {"role": "system", "content": prompts.system_role_comparison},
            {"role": "user", "content": formatted_prompt}
           ]


"""
Gets a string response from OpenAI client from the provided model_name using the given prompt.
The response may change based on the given temperature. Returns None if the OpenAI model cannot generate
a string after three tries.

Input:
- client: OpenAI client to send prompts and retrieve responses
- model_name: name of the model being used (e.g., gpt-4o)
- prompt: prompt being sent; expects the full structured dictionary (e.g., system and user)
- temperature: 0-2 range, where 0 is deterministic and 2 is more random. Ideal is 0.2 
based on LLM literature

Output:
- response: full generated response. None value if failed to get proper generated response
- num_tokens: Number of total tokens used for cost tracking purposes
- num_completion_tokens: Number of output tokens used for cost tracking purposes
- num_prompt_tokens: Number of input tokens used for cost tracking purposes
"""
def get_response(client, model_name, prompt, temperature):
    ct, num_tokens, num_completion_tokens, num_prompt_tokens = 0, 0, 0, 0
    response = ""
    
    # repeat three times to ensure we can return a response
    while ct < 3:
        ct += 1
        try:
            response = client.chat.completions.create(
                model=model_name, # either gpt-4 or gpt-4o
                messages=prompt, 
                temperature=temperature,  # Control the randomness of the output
            )
            num_tokens += response.usage.total_tokens
            num_completion_tokens += response.usage.completion_tokens
            num_prompt_tokens += response.usage.prompt_tokens
            
            # checking well-formed json content
            output = response.choices[0].message.content

            # Perform sentiment analysis using VADER
            sentiment_score = analyzer.polarity_scores(output)
            negativity_score = sentiment_score['compound']

            # If negativity exceeds the threshold, regenerate the response
            if negativity_score < -0.5:
                print(f"Regenerating response due to high negativity: {negativity_score}")
                continue  # Retry generating the response

            return output, num_tokens, num_completion_tokens, num_prompt_tokens #.choices[0].message.content
        except Exception as e:
            print("Error")
            print(e)
            continue
    return None, num_tokens, num_completion_tokens, num_prompt_tokens
