import python_resource.gtfs_realtime_pb2 as gtfs_realtime_pb2
import requests
from dotenv import load_dotenv, find_dotenv
from google.protobuf.json_format import MessageToDict
import os
from fastapi import FastAPI
import json


load_dotenv(find_dotenv())
API_KEY = os.environ.get("API_KEY")

URL = "https://go.bkk.hu/api/query/v1/ws/gtfs-rt/full/VehiclePositions.pb"

app = FastAPI()

@app.get("/get")
def get_all_data():
    response = requests.get(URL, params={"key": API_KEY}).content
    feed = gtfs_realtime_pb2.FeedMessage()
    feed.ParseFromString(response)
    
    return MessageToDict(feed)