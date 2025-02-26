import os
import json
from openai import OpenAI
from dotenv import dotenv_values
from collections import defaultdict
import typing_extensions as typing

# reading in secrets 
secrets = dotenv_values(".env")
api_key = secrets['OPENAI_KEY']

client = OpenAI(
    api_key=api_key    
)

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
            #logging.error(traceback.format_exc())
    return response, num_tokens, num_completion_tokens, num_prompt_tokens