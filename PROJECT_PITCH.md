# BreatheWise AI — Project pitch

## Problem
During winter, air quality can fluctuate significantly. People often see a pollution number but do not know what it means for their everyday plans or when conditions may be relatively better.

## Solution
BreatheWise AI turns live and forecast air-quality readings into simple, actionable guidance. It helps users compare the next 24 hours, identify a relatively better outdoor activity window, and take practical precautions.

## Who benefits?
- Students and commuters planning outdoor travel.
- Families checking conditions for children.
- Older adults and people sensitive to air pollution.
- Anyone who wants understandable local air-quality information.

## What makes it useful?
Instead of displaying raw AQI alone, the app explains the category, shows PM2.5 and PM10, compares hourly forecasts, and converts the information into practical steps.

## AWS implementation
The frontend can be hosted on AWS Amplify. A serverless API uses API Gateway and Lambda to validate check-ins and store them in DynamoDB. This keeps the application lightweight and scalable.

## Responsible design
The app does not diagnose, predict individual health outcomes, or claim that a forecast window is completely safe. It presents source-labelled estimates, timestamps, and conservative guidance. Users are encouraged to follow local public-health advice.
