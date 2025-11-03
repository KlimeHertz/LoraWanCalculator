from PyQt6.QtCore import QObject, pyqtSlot, pyqtSignal, QJsonDocument, QUrl
from PyQt6.QtWidgets import QFileDialog
from PyQt6.QtCore import Qt
import numpy as np

class pyJsBridge(QObject):
    saveTriggered = pyqtSignal()
    sigMarkerAdded = pyqtSignal(str, float, float, str, str, int, int, bool, str)
    sigMapClicked = pyqtSignal(float, float, str)
    sigLineAdded = pyqtSignal(str, str, str, str, str, float)
    sigMarkerDragged = pyqtSignal(str, float, float)
    sigLineReDrawn = pyqtSignal(str, float)
    sigMarkerClicked = pyqtSignal(str)
    sigMarkerRemoved = pyqtSignal(str)
    sigTreeDoubleClicked = pyqtSignal(str,name="sigTreeDoubleClicked")
    sigOnLineClicked = pyqtSignal(str)
    sigOnStartMeasure = pyqtSignal()
    sigOnPathLossDictReady = pyqtSignal(dict)
    
    def __init__(self, parent):
        super().__init__()     
        self.currentSaveFile = None   
        self.parentWindow = parent  
        
    @pyqtSlot(str)
    def onLineClicked(self, id):
        self.sigOnLineClicked.emit(id)
        print(f"Line {id} clicked")
        
    @pyqtSlot(str)   
    def onLineRemoved(self, id):
        print(f"Line {id} removed")

    @pyqtSlot(str, float)
    def onLineReDrawn(self, id, distance):
        self.sigLineReDrawn.emit(id, distance)
        print(f"Redraw line {id} distance: {distance}")

    @pyqtSlot(str,str,str,str,str, float)
    def onLineAdded(self, id, startId, endId, startName, endName, distance):
        self.sigLineAdded.emit(id, startId, endId, startName, endName, distance)
        print(f"Line added: {id} from {startId} to {endId} with distance: {distance}")

    @pyqtSlot(str, float, float, str ,str, int, int, bool, str)
    def onMarkerAdded(self, id , lat, lng, _type, name, txpower, antgain,active, notes):
        self.sigMarkerAdded.emit(id, lat, lng, _type, name, txpower, antgain, active, notes)
        print(f"Marker added: {id} at {lat}, {lng} , type: {_type}, txpower: {txpower}, antgain: {antgain}, name: {name}, active: {active}, notes: {notes}")

    @pyqtSlot(float, float, str)
    def onMapClicked(self, lat, lng, id):
        self.sigMapClicked.emit(lat, lng, id)
        print(f"Map clicked at: {lat}, {lng} , id: {id}")
        
    @pyqtSlot(str,float, float)
    def onMarkerDragged(self, id, lat, lng):
        self.sigMarkerDragged.emit(id, lat, lng)
        print(f"Marker {id} dragged to: {lat}, {lng}")
        
    @pyqtSlot(str)
    def onMarkerClicked(self, id):
        self.sigMarkerClicked.emit(id)
        print(f"Marker {id} clicked")
        
    @pyqtSlot(str)
    def onMarkerRemoved(self, id):
        self.sigMarkerRemoved.emit(id)
        print(f"Marker {id} removed")
        
    @pyqtSlot('QVariant')
    def printMessage(self, msg):
        print(f"Message from JS: {msg}")
        
    @pyqtSlot()
    def triggerStartMeasure(self):
        self.sigOnStartMeasure.emit()
        print("Start Measure triggered from JS")

    @pyqtSlot(dict)
    def onP1812MeasurementsFinished(self, pathLossDict: dict):
        print("P1812 Measurements finished, emitting path loss dict to JS")
        # Normalize NumPy scalars/arrays to native Python types
        def _to_native(o):
            if isinstance(o, dict):
                return {k: _to_native(v) for k, v in o.items()}
            if isinstance(o, (list, tuple)):
                return type(o)(_to_native(v) for v in o)
            if np is not None:
                if isinstance(o, np.ndarray):
                    return _to_native(o.tolist())
                if isinstance(o, (np.floating, np.integer, np.bool_)):
                    return o.item()
            return o

        pathLossDict = _to_native(pathLossDict)
        self.sigOnPathLossDictReady.emit(pathLossDict)

    @pyqtSlot('QVariant')
    def onSaveMapData(self, data):
        doc = QJsonDocument.fromVariant(data)
        JsonByte = doc.toJson(QJsonDocument.JsonFormat.Indented)
        jsonStr = bytes(JsonByte).decode("utf-8")
        
        if self.currentSaveFile is None:
            self.currentSaveFile, _ = QFileDialog.getSaveFileName(self.parentWindow, "Save Map Data", "", "JSON Files (*.json)")
            with open(self.currentSaveFile, 'w') as f:
                f.write(jsonStr)
        else:
            print(f"Saving to existing file: {self.currentSaveFile}")
            with open(self.currentSaveFile, 'w') as f:
                f.write(jsonStr)
                
        self.saveTriggered.emit()
        
    @pyqtSlot(result='QVariant')
    def loadMapData(self):
        url, _ = QFileDialog.getOpenFileUrl(self.parentWindow, "Load Map Data", QUrl(), "JSON Files (*.json)")
        if url.isValid():
            self.currentSaveFile = url.toLocalFile()
            with open(self.currentSaveFile, 'r') as f:
                jsonStr = f.read()
                
            doc = QJsonDocument.fromJson(bytes(jsonStr, 'utf-8'))
            data = doc.toVariant()
            return data
        