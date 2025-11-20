import python_resource.gtfs_realtime_pb2 as gtfs_realtime_pb2
import requests
from dotenv import load_dotenv, find_dotenv
from google.protobuf.json_format import MessageToDict
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# allow only your dev origin
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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