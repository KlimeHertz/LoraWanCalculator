from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot, QThread
from overpasswork import overPassWorker


class Gateway(QObject):
    def __init__(self, id: str, name: str, latitude: float, longitude: float, powerTx: float, antennaGain: float, parent=None):
        super().__init__(parent)
        self.id = id
        self.name = name
        self.latitude = latitude
        self.longitude = longitude
        self.powerTx = powerTx
        self.antennaGain = antennaGain
        self.densityDict = dict()
        self.__startBackgroundTask()
        
    def __startBackgroundTask(self):
        print("OverpassWorker started")
        self.thread = QThread()
        self.worker = overPassWorker(longitude=self.longitude, latitude=self.latitude, radiusm=10000)
        self.moveToThread(self.thread)
        self.thread.started.connect(self.worker.run)
        self.worker.finished.connect(self.onWorkerFinished)
        self.worker.error.connect(self.onWorkerError)
        #self.worker.finished.connect(lambda: self.thread.quit())
        self.thread.finished.connect(self.worker.deleteLater)
        self.thread.finished.connect(self.thread.deleteLater)
        self.thread.start()

    @pyqtSlot(dict, int, float, float)
    def onWorkerFinished(self, densityDict: dict, densityClass: int, buildingDensity: float, intersectionDensity: float):
        print("OverpassWorker finished")
        self.densityDict = densityDict
        self.densityClass = densityClass
        self.buildingDensity = buildingDensity
        self.intersectionDensity = intersectionDensity

    def getId(self):
        return self.id
    
    def onWorkerError(self, errorMessage: str):
        print(f"Worker error: {errorMessage}")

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
        self.densityDict.clear() 
    
    