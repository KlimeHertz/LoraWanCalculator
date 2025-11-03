from PyQt6.QtCore import QObject, pyqtSignal, pyqtSlot, QThread
from Py1812 import P1812
import numpy as np
from gmaps import Gmaps
from testData import testdict

class p1812Worker(QObject):
    finished = pyqtSignal(dict)
    error = pyqtSignal(str)

    def __init__(self, longitude: float = 0.0, latitude: float = 0.0, lineLoss: float = 0.0, txpower: float = 0.0, antennaGain: float = 0.0, rxAntennaHeight: float = 0.0, txAntennaHeight: float = 0.0, zoneType: int = 4, clutterHeight: float = 0.0, clutterType: int = 3, distances: dict = None, parent=None):
        super().__init__(parent)
        self.longitude = longitude
        self.latitude = latitude
        self.frequencyMHz = float(0.868)
        self.timePercent = float(50.0)
        self.distances = distances
        self.elevations = list()
        self.clutterType = clutterType
        self.clutterHeight = clutterHeight
        self.zoneType = zoneType
        self.txpower = txpower
        self.antennaGain = antennaGain
        self.txantennaHeight = txAntennaHeight
        self.rxantennaHeight = rxAntennaHeight
        self.lineLoss = lineLoss
        self.spacing_m = float(100.0)
        self.pointsElevation = dict()
        self.lineOfSight = dict()
        self.pathLossDict = dict()
        self.gmaps = Gmaps()
        self.gmaps.dataReady.connect(self.elevationDataReady)
        
        if self.clutterHeight == 0.0:
            if clutterType == 5:  # urban
                self.clutterHeight = 20.0
            elif clutterType == 3:  # suburban
                self.clutterHeight = 8.0
            elif clutterType == 2:  # rural
                self.clutterHeight = 2.
                
    def transformDict(self, densityDict: dict):
        degElevationDict = dict()
        
        for key, value in densityDict.items():
            lat = value[0]
            lon = value[1]
            elevation = value[2]
            newKey = key.split("-")[0]
            if int(newKey) not in degElevationDict:
                degElevationDict[int(newKey)] = []
            degElevationDict[int(newKey)].append([lat, lon, elevation])
            
        for deg, pts in degElevationDict.items():
            # decorate each point with its distance from Gateway
            dists = np.arange(len(pts), dtype=np.float64) * np.float64(self.spacing_m)
            pts_with_d = [ (p[0], p[1], np.float64(p[2]), dists[i]) for i, p in enumerate(pts) ]
            n = len(pts_with_d)
            self.lineOfSight[deg] = [ tuple(pts_with_d[:k]) for k in range(2, n + 1) ]
                
    def p1812Calculations(self):
        """for degree, linesOfSights in self.lineOfSight.items():
            for los in linesOfSights:
                if len(los) > 4:
                    numPoints = len(los)
                    elevations = np.array([pt[2] for pt in los])
                    distances = np.array([pt[3] for pt in los])/1000.0 
                    clutterElevations = np.full_like(elevations, self.clutterHeight)
                    clutterType = np.full_like(elevations, self.clutterType)
                    zone = np.full_like(elevations, self.zoneType)

                    pL, Fs = P1812.bt_loss(self.frequencyMHz,
                                          self.timePercent,
                                          distances,
                                          elevations,
                                          clutterElevations,
                                          clutterType,
                                          zone,
                                          self.txantennaHeight,
                                          self.rxantennaHeight,
                                          1,
                                          self.longitude,
                                          los[numPoints-1][0],
                                          self.latitude,
                                          los[numPoints-1][1]
                                          )
                    if degree not in self.pathLossDict:
                         self.pathLossDict[degree] = []
                    linkBudget = self.txpower + self.antennaGain - pL - self.lineLoss
                    self.pathLossDict[degree].append([pL, Fs, los[numPoints-1][0], los[numPoints-1][1], distances[-1], linkBudget])"""

        self.pathLossDict = testdict
        self.finished.emit(self.pathLossDict)

    def elevationDataReady(self, data: dict):
        self.pointsElevation = data
        self.transformDict(self.pointsElevation)
        self.p1812Calculations()        

    @pyqtSlot()
    def run(self):
        try:
            #self.gmaps.getBulkElevations(self.distances)            
            self.p1812Calculations()
        except Exception as e:
            self.error.emit(str(e))