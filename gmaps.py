from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot
import os
import httpx
import asyncio
import numpy as np


class Gmaps(QObject):
    dataReady = pyqtSignal(dict)
    
    def __init__(self,parent=None):
        super().__init__(parent)
        self.apiKey = os.getenv("MapsAPIKey", "")
        self.url = "https://maps.googleapis.com/maps/api/elevation/json"
        self.pointsElevation = list()

    async def _callGApi(self, locations):
        self.pointsElevation.clear()
        locationsStr = ""
        for location in locations:
            locationsStr += f"{location[0]},{location[1]}|"
        #for location in locations:
        async with httpx.AsyncClient() as client:
            try:
                params = {
                    "locations": locationsStr.rstrip("|"),
                    "key": self.apiKey
                }
                response = await client.get(self.url, params=params)
                response.raise_for_status()
                #print("API call successful", response.json())
                self.pointsElevation.append(response.json())
            except httpx.HTTPStatusError as exc:
                print(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
                        
        return self.pointsElevation

    def _calculateDistances(self, points, distance):
        # compute distance per segment (assume points is a sequence of vertices)
        countPoints = len(points) if points is not None else 0
        if countPoints <= 1:
            distancePerPoint = float(distance)
        else:
            segments = max(1, countPoints - 1)
            distancePerPoint = float(distance) / segments
            
        return np.arange(0, distance + distancePerPoint, distancePerPoint)

    def getElevations(self, lineId, locations, distance):
        distances = self._calculateDistances(locations, distance)
        
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(self._callGApi(locations))
        loop.close()
        elevations = []
        for res in result[0].get('results', []):
            elevations.append(res.get('elevation'))
            
        # emit a dict via the signal and also return the list of point dicts
        print("length distances:", len(distances))
        print("length elevations:", len(elevations))
        self.dataReady.emit({'lineId': lineId, 'distances': distances.tolist(), 'elevations': elevations})
        return elevations