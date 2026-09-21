Moodify — Cloud AI Music Engine

  A serverless AWS-based music recommendation backend that converts mood, genre, language, era, and listening preferences into Spotify search queries and        dynamically generates personalized playlist data.

Overview

  Moodify is a serverless music recommendation backend built using Python and AWS CDK.

The application accepts user preferences such as:

    Mood
    Free-text mood description
    Genres
    Energy level
    Music era
    Language
    Listener type
    Playlist length

These inputs are transformed into a Spotify-compatible search query. The backend authenticates with Spotify, searches for matching tracks, and returns a structured playlist response.

The infrastructure is provisioned using AWS CDK, making the application reproducible and infrastructure-as-code driven.

Architecture
                  Client / API Consumer
                          │
                          │ POST /playlist
                          ▼
                  ┌──────────────────────┐
                  │    API Gateway       │
                  │   REST API           │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │    AWS Lambda        │
                  │  mood_analyzer       │
                  │    Python 3.12       │
                  └──────────┬───────────┘
                             │
                       ┌─────┼───────────────┐
                       │     │               │
                       ▼     ▼               ▼
                     SSM    S3          CloudWatch
                  Parameter Store         Logs
                       │
                       ▼
                  Spotify Credentials
                       │
                       ▼
                  ┌──────────────────────┐
                  │     Spotify API      │
                  │  Search + Tracks     │
                  └──────────┬───────────┘
                             │
                             ▼
                       Playlist Response

Key Features

Dynamic Mood Mapping

    The backend converts mood and preference information into Spotify-friendly search terms.

For example:

    Mood: Happy
    Genre: Pop
    Language: English
    Listener Type: Gym
    
    can be transformed into a query similar to: happy upbeat pop english workout

    The application also supports free-text mood descriptions such as: late night drive

    which are incorporated into the search query.

Spotify Integration

The backend uses the Spotify Web API to:

    Authenticate using the Client Credentials flow.
    Obtain an access token.
    Search Spotify tracks.
    Extract relevant track metadata.
    Return a structured playlist response.

The returned track information includes:

    {
      "name": "Track Name",
      "artist": "Artist Name",
      "album": "Album Name",
      "duration": "3:42",
      "spotify_url": "Spotify track URL",
      "image_url": "Album image URL",
      "id": "Spotify track ID"
    }
    AWS Services
    AWS Service	Purpose
    AWS Lambda	Executes the playlist-generation backend
    Amazon API Gateway	Exposes the /playlist REST API
    Amazon S3	Application storage bucket
    AWS IAM	Lambda execution role and permissions
    AWS SSM Parameter Store	Stores/retrieves infrastructure parameters
    Amazon CloudWatch	Lambda logging and monitoring
    AWS Lambda Layers	Packages the requests dependency
    AWS CDK	Infrastructure as Code
    Request Flow

The backend processes a playlist request through the following flow:

1. API Request

        A POST request is sent to:
        
        POST /playlist
        
        Example request:
        
        {
          "mood": "Happy",
          "mood_text": "summer road trip",
          "genres": [
            "Pop",
            "Indie"
          ],
          "preferences": {
            "energy": 80,
            "length": 15,
            "era": "recent",
            "language": "english",
            "listener_type": "casual"
          }
        }
2. Request Parsing

        The Lambda function extracts:
        
        mood
        mood_text
        genres
        preferences
3. Preference Mapping

        The backend maps the supplied values into Spotify search terms.
        
        For example:
        
        Happy
        +
        summer road trip
        +
        Pop
        +
        Indie
        +
        recent
        +
        English
        
        becomes a Spotify-oriented search query.

4. Spotify Authentication

        The Lambda retrieves the Spotify client credentials from its configured environment and requests an access token using the Spotify Client Credentials flow.

5. Spotify Search

        The generated query is sent to the Spotify Search API.
        
        The implementation limits the number of returned tracks to a maximum of 50, matching the configured Spotify search limit.

6. Response Construction

      The Lambda converts Spotify's response into a simplified application response containing:

        Playlist name
        Playlist description
        Mood
        Tags
        Track count
        Track metadata
        Generated search parameters
        Infrastructure as Code

The complete AWS infrastructure is defined using AWS CDK with Python.

The main stack is:

MoodifyRepoStack

    The CDK application creates:

      API Gateway
            │
            ▼
      Lambda Function
            │
            ├── IAM Role
            ├── Lambda Layer
            ├── CloudWatch Log Group
            ├── S3 Bucket
            └── SSM Parameter
      
      This allows the infrastructure to be deployed consistently instead of manually configuring individual AWS resources.

Lambda Configuration

The Lambda function uses:

    Runtime: Python 3.12
    Handler: mood_analyzer.lambda_handler
    Timeout: 15 minutes
    
    The Lambda is connected to:
      API Gateway
      CloudWatch Logs
      S3
      SSM Parameter Store
      Lambda Layer
      IAM
    
    A dedicated IAM execution role is created for the Lambda function.

The role provides permissions for:

    S3
    s3:GetObject
    s3:PutObject
    s3:ListBucket
    s3:DeleteObject
    CloudWatch Logs
    logs:CreateLogGroup
    logs:CreateLogStream
    logs:PutLogEvents
    logs:DescribeLogStreams
    SSM Parameter Store
    ssm:GetParameter
    ssm:GetParameters
    
    This keeps AWS access associated with the Lambda execution role rather than using static AWS credentials inside the application.

Lambda Layer

    The project creates a reusable Lambda Layer containing the Python requests library.

    request_layer/python/requests.zip
    The layer is configured for:
    Python 3.12
    The Layer ARN is also stored in SSM Parameter Store, allowing it to be referenced by other infrastructure if required.

Logging and Monitoring

    The application uses Amazon CloudWatch Logs for backend observability.
    The Lambda logs important stages such as:
    
    Lambda invocation
            ↓
    Request parsing
            ↓
    Mood mapping
            ↓
    Spotify authentication
            ↓
    Spotify search
            ↓
    Playlist generation
            ↓
    Final response
    
    This makes it easier to troubleshoot API failures and inspect the generated search parameters.

Error Handling

    The Lambda wraps the request-processing workflow in exception handling.
    
    If an error occurs, the backend:
    
    Logs the exception.
    Prints the traceback to CloudWatch.
    Returns an HTTP 500 response.
    Includes the error information in the response body.

CORS handling is also implemented for:

POST

The core backend structure is:

      Moodify_AI/
      │
      ├── app.py
      ├── moodify_repo_stack.py
      ├── cdk.json
      ├── requirements.txt
      ├── env_config.json
      ├── README.md
      │
      ├── lambdas/
      │   │
      │   ├── mood_analyzer/
      │   │   └── mood_analyzer.py
      │   │
      │   ├── playlist_builder/
      │   │   └── playlist_builder.py
      │   │
      │   └── request_layer/
      │       └── python/
      │
      └── .gitignore

playlist_builder.py currently contains no implementation; the active playlist-generation logic is implemented inside mood_analyzer.py.

      Technology Stack
      Programming
      Python 3.12
      AWS
      AWS Lambda
      Amazon API Gateway
      Amazon S3
      AWS IAM
      AWS SSM Parameter Store
      Amazon CloudWatch
      AWS Lambda Layers
      AWS CDK
      External API
      Spotify Web API
      Libraries
      aws-cdk-lib
      constructs
      requests
      python-dotenv
      pycryptodome
      ldap3
      pyasn1
      Deployment

Install the required dependencies:

    pip install -r requirements.txt
    
    Configure the environment-specific parameters required by the CDK stack.

Then deploy:

    cdk deploy MoodifyRepoStack

The stack exposes CloudFormation outputs for:

    API URL
    CloudWatch Log Group
    S3 Bucket
    Environment Configuration

Sensitive configuration is kept outside source control.

The project excludes:

    env_parameters.json
    
    through .gitignore.
    
    Spotify credentials should therefore not be committed directly to GitHub.
    
    The application expects:
    
    SPOTIFY_CLIENT_ID
    SPOTIFY_CLIENT_SECRET
    
    to be available to the Lambda environment.

API Response

    A successful request returns a structured response containing information similar to:
    
    {
      "status": "READY",
      "playlist_name": "Happy Vibes",
      "playlist_desc": "A happy playlist curated for your vibe.",
      "track_count": 10,
      "tracks": [],
      "tags": [
        "Happy",
        "Pop"
      ],
      "mapped": {
        "mood": "Happy",
        "energy": 0.8,
        "search_query": "happy upbeat pop",
        "length": 10
      }
    }
Engineering Highlights

This project demonstrates practical experience with:

    Serverless backend architecture
    AWS CDK and Infrastructure as Code
    AWS Lambda development using Python
    REST API development with API Gateway
    IAM role and permission management
    AWS S3 integration
    SSM Parameter Store
    CloudWatch logging
    Lambda Layers
    Third-party API integration
    Environment-based configuration
    API error handling
    CORS configuration
    Dynamic request-to-query transformation
    Future Improvements

Potential improvements to the backend architecture include:

    Store Spotify credentials in AWS Secrets Manager instead of Lambda environment variables.
    Add authentication and authorization to the API.
    Introduce API validation using a schema/model layer.
    Add automated unit and integration tests.
    Add structured JSON logging.
    Add CloudWatch metrics and alarms.
    Introduce API throttling and usage plans.
    Add caching for repeated Spotify searches.
    Separate mood analysis and playlist generation into independently deployable Lambda functions.
    Introduce CI/CD using GitHub Actions or AWS deployment services.
    Add automated infrastructure testing.
    Deployment Architecture
                      ┌─────────────────┐
                      │   API Consumer  │
                      └────────┬────────┘
                               │
                               ▼
                      ┌─────────────────┐
                      │  API Gateway    │
                      │   POST /playlist│
                      └────────┬────────┘
                               │
                               ▼
                  ┌────────────────────────┐
                  │    Lambda Python 3.12  │
                  │                        │
                  │  Request Processing    │
                  │        ↓               │
                  │  Mood Mapping          │
                  │        ↓               │
                  │  Spotify Auth          │
                  │        ↓               │
                  │  Spotify Search        │
                  │        ↓               │
                  │  Response Builder      │
                  └───────┬───────┬────────┘
                          │       │
                 ┌────────┘       └─────────┐
                 ▼                          ▼
          ┌─────────────┐            ┌──────────────┐
          │   Spotify   │            │  CloudWatch  │
          │     API     │            │     Logs     │
          └─────────────┘            └──────────────┘

                      AWS Infrastructure
                              │
                 ┌────────────┴────────────┐
                 ▼                         ▼
             S3 Bucket              SSM Parameter
                                        Store
License

This project is intended for learning, experimentation, and demonstration of AWS serverless architecture and cloud engineering concepts.
