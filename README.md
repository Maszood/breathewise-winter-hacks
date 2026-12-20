# BreatheWise AI — Winter Hacks 2026

**A winter wellness companion that helps people choose safer times for outdoor activities using live air-quality data.**

## What it does
- Search a city or use your current location.
- Fetch live and hourly air-quality data from Open-Meteo.
- Show AQI, PM2.5 and PM10 with clear health guidance.
- Recommend the better outdoor activity window over the next 24 hours.
- Give practical winter suggestions for children, older adults and people sensitive to pollution.
- Save check-ins through an optional AWS Lambda + DynamoDB backend.

## Run the demo locally
No API key or build tools required:
1. Open `frontend/index.html` in a modern browser.
2. Search for a city (e.g. Vadodara, Delhi, Bengaluru).
3. Allow location access if you want to use GPS.

The air-quality API is public. Internet access is required.

## Deploy the AWS backend
Prerequisites: AWS CLI configured, AWS SAM CLI installed, and an AWS account.

```bash
cd backend
sam build
sam deploy --guided
```

After deployment, copy the API URL from the output and set it in `frontend/app.js`:
```js
const API_BASE_URL = "https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com";
```
Then host the `frontend/` folder using AWS Amplify Hosting or an S3 static website.

## AWS architecture
- **AWS Amplify Hosting**: hosts the web app.
- **Amazon API Gateway**: exposes the check-in API.
- **AWS Lambda**: validates and stores user check-ins.
- **Amazon DynamoDB**: stores lightweight check-in history.
- **Amazon SNS (optional)**: can be added for opt-in alerts.

The live AQI feed comes from Open-Meteo Air Quality API. The app clearly labels the source and data timestamp.

## Demo flow (under 3 minutes)
1. Open the dashboard and search for a city.
2. Explain the AQI badge and PM2.5/PM10 readings.
3. Show the 24-hour chart and the recommended outdoor window.
4. Change the city and show how guidance changes.
5. Explain the AWS backend: API Gateway → Lambda → DynamoDB.
6. Close with the impact: helping people make safer everyday winter decisions.

## Important
This is an informational wellness tool, not medical advice. AQI estimates vary by location and time. Follow local public-health guidance, and avoid outdoor exertion when conditions are unhealthy.
