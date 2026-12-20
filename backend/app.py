import json
import os
import uuid
from datetime import datetime, timezone
import boto3

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["TABLE_NAME"])

def response(status, body):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "content-type",
            "Access-Control-Allow-Methods": "POST,OPTIONS",
        },
        "body": json.dumps(body),
    }

def handler(event, context):
    if event.get("httpMethod") == "OPTIONS":
        return response(200, {"ok": True})
    try:
        body = json.loads(event.get("body") or "{}")
        required = ["location", "latitude", "longitude", "aqi"]
        if any(k not in body for k in required):
            return response(400, {"error": "Missing required check-in fields."})
        item = {
            "checkin_id": str(uuid.uuid4()),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "location": str(body["location"])[:120],
            "latitude": str(body["latitude"]),
            "longitude": str(body["longitude"]),
            "aqi": int(float(body["aqi"])),
            "pm25": float(body.get("pm25") or 0),
            "pm10": float(body.get("pm10") or 0),
            "ozone": float(body.get("ozone") or 0),
            "source_timestamp": str(body.get("timestamp") or ""),
        }
        table.put_item(Item=item)
        return response(201, {"message": "Check-in saved.", "checkin_id": item["checkin_id"]})
    except (ValueError, TypeError, json.JSONDecodeError):
        return response(400, {"error": "Invalid check-in data."})
    except Exception:
        return response(500, {"error": "Unable to save check-in right now."})
