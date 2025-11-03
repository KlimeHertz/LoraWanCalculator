from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot
import numpy as np
import requests
import time
import math
import enum

class DensityClass(enum.Enum):
        DENSE_URBAN = 5
        SUBURBAN_TOWN = 3
        RURAL = 2
        UNKNOWN = -1

class overPassWorker(QObject):
    
    finished = pyqtSignal(dict, int, float, float)
    error = pyqtSignal(str)
    
    def __init__(self,parent=None,longitude: float=0.0, latitude: float=0.0, radiusm: float=10000):
        super().__init__(parent)
        self.densityDict = dict()
        self.longitude = longitude
        self.latitude = latitude
        self.radiusm = radiusm
        self.buildingsDensity = 0.0
        self.intersectionsDensity = 0.0

    @pyqtSlot()
    def run(self):
        try:            
            self.__getPointsCoordsInRadius(self.radiusm)
            print(f"Total points to query: {len(self.densityDict)}")
            self.__calculateAreaDensity(self.radiusm)
        except Exception as e:
            self.error.emit(f"Error in OverpassWorker: {e}")
    
    def __getPointsCoordsInRadius(self,radiusm: float=10000):
        distances = np.linspace(0, radiusm, num=100, endpoint=True)
        degrees = 360
        for degree in range(degrees):
            for distance in distances:
                angleRad = math.radians(degree)
                dLat = (distance / 111320) * math.cos(angleRad)
                dLon = (distance / (111320 * math.cos(math.radians(self.latitude)))) * math.sin(angleRad)
                pointLat = self.latitude + dLat
                pointLon = self.longitude + dLon
                self.densityDict[f"{degree}-{distance}"] = [pointLat, pointLon]

    def __postWithRetry(self, session, query, max_retries: int = 5):
            delay = 1.0
            for attempt in range(max_retries):
                try:
                    resp = session.post("https://overpass-api.de/api/interpreter", data={'data': query}, timeout=60)
                    if resp.status_code == 200:
                        try:
                            data = resp.json()
                            return data
                        except Exception as e:
                            print(f"Invalid JSON from Overpass: {e}; retrying in {delay}s")
                    else:
                        text = resp.text
                        print(f"Overpass returned status {resp.status_code}: {text[:200]!s}; retrying in {delay}s")
                except Exception as e:
                    print(f"Error querying Overpass API: {e}; retrying in {delay}s")
                time.sleep(delay)
                delay = min(delay * 2, 30.0)
            raise RuntimeError("Failed to query Overpass API after retries")
        
        
    def __calculateAreaDensity(self, radiusm: float):
        area = math.pi * (radiusm/1000)**2

        buildingsQuery = f"""
                        [out:json][timeout:100];
                        (way["building"](around:{radiusm}, {self.latitude}, {self.longitude});
                        relation["building"](around:{radiusm}, {self.latitude}, {self.longitude});
                        );
                        (._;>;);
                        out count;"""

        intersectionsQuery = f"""[out:json][timeout:100];
                            (
                              way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"](around:{radiusm}, {self.latitude}, {self.longitude});
                              relation["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"](around:{radiusm}, {self.latitude}, {self.longitude});
                            );
                            (._;>;);
                            out count;"""

        with requests.Session() as session:
            # buildings
            buildingsCount = 0
            try:
                data = self.__postWithRetry(session, buildingsQuery)
                if "elements" in data and data["elements"]:
                    tags = data["elements"][0].get("tags", {})
                    buildingsCount = int(tags.get("total", 0))
            except Exception as e:
                print(f"Buildings query failed: {e}")
                buildingsCount = 0
            buildingsDensity = buildingsCount / area if area > 0 else 0

            # intersections
            intersectionsCount = 0
            try:
                data = self.__postWithRetry(session, intersectionsQuery)
                if "elements" in data and data["elements"]:
                    tags = data["elements"][0].get("tags", {})
                    intersectionsCount = int(tags.get("total", 0))
            except Exception as e:
                print(f"Intersections query failed: {e}")
                intersectionsCount = 0
            intersectionsDensity = intersectionsCount / area if area > 0 else 0

        print(f"total buildings: {buildingsCount}, total intersections: {intersectionsCount}")
        print(f"Buildings density: {buildingsDensity} per sq.km, Intersections density: {intersectionsDensity} per sq.km")

        if buildingsDensity >= 700 or intersectionsDensity >= 180:
            self.densityClass = DensityClass.DENSE_URBAN.value
        elif buildingsDensity >= 200 or intersectionsDensity >= 60:
            self.densityClass = DensityClass.SUBURBAN_TOWN.value
        else:
            self.densityClass = DensityClass.RURAL.value
            
        self.buildingsDensity = buildingsDensity
        self.intersectionsDensity = intersectionsDensity
        
        self.finished.emit(self.densityDict, self.densityClass, self.buildingsDensity, self.intersectionsDensity)
        