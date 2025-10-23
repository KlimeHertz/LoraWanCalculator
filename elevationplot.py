import pyqtgraph as pg
from PyQt6.QtWidgets import QWidget, QVBoxLayout, QApplication
from PyQt6.QtCore import QObject, pyqtSlot, pyqtSignal, QJsonDocument, QUrl
from PyQt6.QtCore import Qt, QPointF
import numpy as np

class ElevationPlot(QWidget):
    
    def __init__(self, parent=None, xUnit : str="km", yUnit : str="m", darkbkg : bool=False):
        super().__init__(parent)
        self.xUnit = xUnit
        self.yUnit = yUnit
        self.darkbkg = darkbkg
        self.layout = QVBoxLayout(self)
        self.layout.setContentsMargins(0, 0, 0, 0)
        self.setLayout(self.layout)
        self.lineData = dict()
        self.plotWidget = pg.PlotWidget(enableMenu=True)        
        self.plotWidget.showGrid(x=True, y=True, alpha=0.3)
        self.plotWidget.setLabel('left', f'Elevation ({self.yUnit})')
        self.plotWidget.setLabel('bottom', f'Distance ({self.xUnit})')
        # Add the right axis for slope percentage
        self.rightAxis = pg.AxisItem('right')
        self.plotWidget.addItem(self.rightAxis)
        self.plotWidget.setLabel('right', f'Elevation ({self.yUnit})')
        
        vb = self.plotWidget.getViewBox()
        self.rightAxis.setGeometry(vb.sceneBoundingRect())
        
        self.elevationCurve = pg.PlotCurveItem(pen=pg.mkPen(width=2), name="Elevation")
        self.plotWidget.addItem(self.elevationCurve)        

        self.layout.addWidget(self.plotWidget)
        if self.darkbkg:
            pg.setConfigOption('background', 'k')
            pg.setConfigOption('foreground', 'w')


    def setData(self, distances, elevations):
        self.plotWidget.clear()
        xpoints = np.asarray(distances, dtype=np.float32)
        ypoints = np.asarray(elevations, dtype=np.float32)
        xpoints = xpoints/ float(1000)
        self.xdata = xpoints
        self.ydata = ypoints
        #print("ElevationPlot:", xpoints, ypoints)
        
        self.elevationCurve.setData(xpoints, ypoints)
        self.plotWidget.addItem(self.elevationCurve)  
        self.plotWidget.enableAutoRange(axis=pg.ViewBox.XYAxes, enable=True)              
    
    @pyqtSlot(dict)
    def elevationDataReady(self, data):
        # Code to handle when elevation data is ready
        lineId = data.get("lineId", "")
        distances = data.get("distances", [])
        elevations = data.get("elevations", [])
        self.setData(distances, elevations)
        self.lineData[lineId] = (distances, elevations)
        
    def plotElevationForLine(self, lineId):
        if lineId in self.lineData:
            distances, elevations = self.lineData[lineId]
            self.setData(distances, elevations)