from PyQt6.QtCore import QObject
import math, requests
import enum
import numpy as np

class DensityClass(enum.Enum):
        DENSE_URBAN = 5
        SUBURBAN_TOWN = 3
        RURAL = 2
        UNKNOWN = -1

class Gateway(QObject):
    def __init__(self, id: str, name: str, latitude: float, longitude: float, powerTx: float, antennaGain: float, parent=None):
        super().__init__(parent)
        self.id = id
        self.name = name
        self.latitude = latitude
        self.longitude = longitude
        self.powerTx = powerTx
        self.antennaGain = antennaGain
        self.denityDict = dict()
        self.__calculateAreaDensity(10000)
        self.__getPointsCoordsInRadius(10000)
        
    def __getPointsCoordsInRadius(self,radiusm: float=10000):
        linePoints = np.arange(100, radiusm, 100)
        degrees = 360
        for degree in range(degrees):
            for point in linePoints:
                angleRad = math.radians(degree)
                dLat = (point / 111320) * math.cos(angleRad)
                dLon = (point / (111320 * math.cos(math.radians(self.latitude)))) * math.sin(angleRad)
                pointLat = self.latitude + dLat
                pointLon = self.longitude + dLon
                self.denityDict[point] = [pointLat, pointLon]
        
        
    def __calculateAreaDensity(self, radiusm: float):
        area = math.pi * (radiusm/1000)**2
        
        buildingsQuery = f"""
                    [out:json][timeout:30];
                    (
                      way(around:{radiusm},{self.latitude},{self.longitude})["building"];
                      relation(around:{radiusm},{self.latitude},{self.longitude})["building"];
                    );
                    out ids center;
                    """

        intersectionsQuery = f"""
                        [out:json][timeout:40];
                        way(around:{radiusm},{self.latitude},{self.longitude})["highway"]["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street)$"];
                        node(w)->.allnodes;
                        way(bn.allnodes)->.wayspernode;
                        node.allnodes( if: count_by(wayspernode, id()) >= 3 )->.intersections;
                        out ids;
                        """
        try:
            response = requests.post("https://overpass-api.de/api/interpreter", data=buildingsQuery)
            response.raise_for_status()
            if response.status_code == 200:
               data = response.json()
               if "elements" in data:
                   buildingsDensity  = len(data["elements"]) / area
            
            response = requests.post("https://overpass-api.de/api/interpreter", data=intersectionsQuery)
            response.raise_for_status()
            if response.status_code == 200:
               data = response.json()
               if "elements" in data:
                   intersectionsDensity = len(data["elements"]) / area
                   
            if buildingsDensity >= 1200 or intersectionsDensity >= 180:
                self.densityClass = DensityClass.DENSE_URBAN.value
            elif buildingsDensity >= 300 or intersectionsDensity >= 60:
                self.densityClass = DensityClass.SUBURBAN_TOWN.value
            else:
                self.densityClass = DensityClass.RURAL.value

        except requests.RequestException as e:
            print(f"Error querying Overpass API: {e}")
            self.densityClass = DensityClass.UNKNOWN.value