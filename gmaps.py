from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot
import os
import httpx
import asyncio
import numpy as np
import polyline as pl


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
        #for location in locations:
            #locationsStr += f"{location[0]},{location[1]}|"
        #using polyline to encode locations
        locationsStr = pl.encode(locations, precision=5)
        #print("Encoded locations:", locationsStr)
        #for location in locations:
        async with httpx.AsyncClient() as client:
            try:
                params = {
                    "locations": "enc:" + locationsStr,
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
        # points include start and end
        return np.linspace(0, distance, len(points), endpoint=True)

    def getElevations(self, lineId, locations, distance):
        distances = self._calculateDistances(locations, distance)
        if len(distances) != len(locations):
            print("Error: number of distances does not match number of locations")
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
    
    def getBulkElevations(self, pointsDict: dict):
        # Chunk requests into batches of 500 locations, fetch elevations, and update the dict
        chunk_size = 500
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        locs = list(pointsDict.values())
        locsids = list(pointsDict.keys())
        try:    
            for i in range(0, len(locs), chunk_size):
                chunk = locs[i:i + chunk_size]
                try:
                    result = loop.run_until_complete(self._callGApi(chunk))
                    if result and len(result) > 0:
                        for j, res in enumerate(result[0].get('results', [])):
                            key = locsids[i + j]
                            elevation = res.get('elevation', None)
                            vals = pointsDict.get(key, [])
                            vals.append(elevation)
                            pointsDict[key] = vals
                except Exception:
                # On error, pad with None for the chunk to keep alignment
                    print(f"Error fetching elevations for chunk starting at index {i}")
        finally:
            loop.close()
                
        self.dataReady.emit(pointsDict)