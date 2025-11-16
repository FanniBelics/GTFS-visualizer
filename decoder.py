import python_resource.gtfs_realtime_pb2 as gtfs_realtime_pb2
import requests
from dotenv import load_dotenv, find_dotenv
import os

load_dotenv(find_dotenv())
API_KEY = os.environ.get("API_KEY")

URL = "https://go.bkk.hu/api/query/v1/ws/gtfs-rt/full/VehiclePositions.pb"

