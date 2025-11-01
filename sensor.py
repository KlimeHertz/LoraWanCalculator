from PyQt6.QtCore import QObject

class Sensor(QObject):
    def __init__(self, id: str, name: str, latitude: float, longitude: float, powerTx: float, antennaGain: float, parent=None):
        super().__init__(parent)
        self.id = id
        self.name = name
        self.latitude = latitude
        self.longitude = longitude
        self.powerTx = powerTx
        self.antennaGain = antennaGain
        
    def getId(self):
        return self.id

    def getCoords(self):
        return (self.latitude, self.longitude)
    
    def updateCoords(self, latitude: float, longitude: float):
        self.latitude = latitude
        self.longitude = longitude

    def updateData(self, name: str, latitude: float, longitude: float, powerTx: float, antennaGain: float):
        self.name = name
        self.latitude = latitude
        self.longitude = longitude
        self.powerTx = powerTx
        self.antennaGain = antennaGain