from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot
import os
import requests
import httpx
import asyncio

class Gmaps(QObject):
    dataReady = pyqtSignal(dict)
    
    def __init__(self,parent=None):
        super().__init__(parent)
        self.apiKey = os.getenv("MapsAPIKey", "")
        self.url = "https://maps.googleapis.com/maps/api/elevation/json"
        
        self.pointsElevation = list()

    async def _callGApi(self, locations):
        locationsStr = ""
        for location in locations:
            locationsStr += f"{location[0]},{location[1]}|"
            
        async with httpx.AsyncClient() as client:
            try:
                params = {
                    "locations": locationsStr[:-1],
                    "key": self.apiKey
                }
                response = await client.get(self.url, params=params)
                response.raise_for_status()
                print("API call successful", response.json())
                self.pointsElevation.append(response.json())
            except httpx.HTTPStatusError as exc:
                print(f"Error response {exc.response.status_code} while requesting {exc.request.url!r}.")
                    
        return self.pointsElevation
    
    def getElevations(self, locations):
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(self._callGApi(locations))
        loop.close()
        
        listElevations = result['results']
        print(listElevations)