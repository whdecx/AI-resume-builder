import os
import json
from openai import OpenAI
from dotenv import dotenv_values
from collections import defaultdict
import typing_extensions as typing
import prompts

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
- str: A formatted prompt for the AI model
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
            {"role": "system", "content": system_message},
            {"role": "user", "content": formatted_user_message}
           ]

"""
Gets a JSON response from OpenAI client from the provided model_name using the given prompt.
The response may change based on the given temperature. Returns an empty string in the response
output if repeatedly failed to get a proper JSON-format response from the client.

Input:
- client: OpenAI client to send prompts and retrieve responses
- model_name: name of the model being used (e.g., gpt-4o)
- prompt: prompt being sent; expects the full structured dictionary (e.g., system and user)
- temperature: 0-2 range, where 0 is deterministic and 2 is more random. Ideal is 0.2 
based on LLM literature

Output:
- response: full generated response. empty string if failed to get proper JSON response
- num_tokens: Number of total tokens used for cost tracking purposes
- num_completion_tokens: Number of output tokens used for cost tracking purposes
- num_prompt_tokens: Number of input tokens used for cost tracking purposes
"""
def get_response(client, model_name, prompt, temperature):
    ct, num_tokens, num_completion_tokens, num_prompt_tokens = 0, 0, 0, 0
    response = ""
    
    failed = False
    while ct < 3:
        ct += 1
        try:
            response = client.chat.completions.create(
                model=model_name, # either gpt-4 or gpt-4o
                messages=prompt, 
                temperature=temperature,  # Control the randomness of the output
                response_format={"type": "json_object"}  # Ensure output is in JSON format
            )
            num_tokens += response.usage.total_tokens
            num_completion_tokens += response.usage.completion_tokens
            num_prompt_tokens += response.usage.prompt_tokens
            
            # checking well-formed json content
            output = response.choices[0].message.content
            try:
                json_output = json.loads(output)
                
                if failed:
                    print("Succeeded Retry. Continuing")
                
                return response, num_tokens, num_completion_tokens, num_prompt_tokens #.choices[0].message.content
            except json.JSONDecodeError as json_error:
                print(f"Malformed JSON content: {json_error}. Retrying ({ct}/3)...")
                failed = True
                continue  # Retry the request
        except Exception as e:
            print("Error")
            print(e)
            print(prompt)
            continue
    response = None
    return response, num_tokens, num_completion_tokens, num_prompt_tokens
