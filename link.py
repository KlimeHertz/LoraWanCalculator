from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot
from gateway import Gateway
from sensor import Sensor
from typing import Union


class Link(QObject):
    def __init__(self, id: str, startId: str, endId: str, startDevice: Union[Gateway, Sensor], endDevice: Union[Gateway, Sensor], distance: float, parent=None):
        super().__init__(parent)
        self.id = id
        self.startId = startId
        self.endId = endId
        self.startDevice = startDevice
        self.endDevice = endDevice
        self.distance = distance
        self.__pointsBetweenDevices()
                
    def updateDistance(self, distance: float):
        self.distance = distance
        self.__pointsBetweenDevices()
        
    def getPointsBetweenDevices(self):        
        return self.points
    
    def getGatewayId(self):
        return self.startId if isinstance(self.startDevice, Gateway) else self.endId

    def __pointsBetweenDevices(self):
        distanceInKm = self.distance / 1000.0
        numPoints = 10 * int(distanceInKm + 10)
        startCoords = self.startDevice.getCoords()
        endCoords = self.endDevice.getCoords()
        
        try:
            a1, b1 = startCoords
            a2, b2 = endCoords
        except Exception:
           print("Error: unable to unpack start/end coordinates")
           return

        self.points = []
        # interpolate linearly between start and end (inclusive)
        for i in range(numPoints):
            t = i / (numPoints - 1)
            ai = a1 + (a2 - a1) * t
            bi = b1 + (b2 - b1) * t
            self.points.append((ai, bi))
        
        return
        
    