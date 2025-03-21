# Inclusive Resume Assistant

The following application require [NodeJS](https://nodejs.org/en/) and [Python](https://www.python.org/) to be downloaded on your system. 

**Disclaimer:** All team members used **macOS** to develop and test this web application. As a result, the following setup instructions are written with **macOS-specific commands and environment configurations** in mind.  

If you are using **Windows** or **Linux**, you may need to modify some commands or installation steps accordingly:  
- For **Windows**: Use **WSL (Windows Subsystem for Linux)** or a compatible terminal like **Git Bash** or **PowerShell**.
- For **Linux**: Most commands should work as expected, but ensure you have the necessary dependencies installed 

If you encounter any OS-specific issues, refer to platform-specific guides.


# Getting started

## Flask API
To get started with the application, you'll first need start the Flask API in order to generate AI-feedback. Run the following commands:
```
cd src
python3 flask-api.py
```

You may need to install dependencies which we rely on. Below is a list of third-party Python packages required for this application:
| **Package**       | **Used In**         | **Purpose** |
|------------------|------------------|------------|
| `flask`         | `flask-api.py`    | Web framework for building API endpoints |
| `flask-cors`    | `flask-api.py`    | Handles Cross-Origin Resource Sharing (CORS) requests |
| `requests`      | `flask-api.py`    | Handles HTTP requests (likely for API calls) |
| `python-dotenv` | `flask-api.py`, `GPTHelper.py` | Loads environment variables from `.env` files |
| `openai`        | `flask-api.py`, `GPTHelper.py` | API wrapper for OpenAI's GPT models |
| `PyPDF2`        | `FileParser.py`   | Extracts text from PDF files |
| `python-docx`   | `FileParser.py`   | Extracts text from Word documents (`.docx`) |
| `vaderSentiment` | `GPTHelper.py`, `sandbox.py` | Sentiment analysis for filtering AI-generated responses |

To install a package, you can run:

```
pip install <requirement>
```

## OpenAI API Key
The back-end code calls the OpenAI API to evaluate the resume and generate tailored AI feedback. To do this, you need to provide an API key. In the `/utils` folder, create a `.env` file. Inside the file, please store your key as:

```
OPENAI_KEY = "insert your key here"
```

Once done, the back-end code will use this API key to call OpenAI models and generate tailored feedback! 

## Web App
To get started with the application, you'll first need to install the dependencies with:
```
npm install
```

Then, you'll be able to run the application with:
```
npm run dev
```

After running this, the application should be available at
[http://localhost:5173/](http://localhost:5173/)
