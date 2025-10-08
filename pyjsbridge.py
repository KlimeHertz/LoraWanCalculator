from PyQt6.QtCore import QObject, pyqtSlot, pyqtSignal, QJsonDocument, QUrl
from PyQt6.QtWidgets import QFileDialog

class pyJsBridge(QObject):
    saveTriggered = pyqtSignal()
    
    def __init__(self, parent):
        super().__init__()     
        self.currentSaveFile = None   
        self.parentWindow = parent
        
    @pyqtSlot(str, float, float,str, int, int, bool, str)
    def onMarkerAdded(self, id , lat, lng, name, txpower, antgain,active, notes):
        print(f"Marker added: {id} at {lat}, {lng} , txpower: {txpower}, antgain: {antgain}, name: {name}, active: {active}, notes: {notes}")
    
    @pyqtSlot(float, float, str)
    def onMapClicked(self, lat, lng, id):
        print(f"Map clicked at: {lat}, {lng} , id: {id}")
        
    @pyqtSlot(str,float, float)
    def onMarkerDragged(self, id, lat, lng):
        print(f"Marker {id} dragged to: {lat}, {lng}")
        
    @pyqtSlot(str)
    def onMarkerClicked(self, id):
        print(f"Marker {id} clicked")
        
    @pyqtSlot(str)
    def onMarkerRemoved(self, id):
        print(f"Marker {id} removed")
        
    @pyqtSlot(str)
    def printMessage(self, msg):
        print(f"Message from JS: {msg}")
        
    @pyqtSlot('QVariant')
    def onSaveMapData(self, data):
        doc = QJsonDocument.fromVariant(data)
        JsonByte = doc.toJson(QJsonDocument.JsonFormat.Compact)
        jsonStr = bytes(JsonByte).decode("utf-8")
        
        if self.currentSaveFile is None:
            self.currentSaveFile, _ = QFileDialog.getSaveFileName(self.parentWindow, "Save Map Data", "", "JSON Files (*.json)")
            with open(self.currentSaveFile, 'w') as f:
                f.write(jsonStr)
        else:
            print(f"Saving to existing file: {self.currentSaveFile}")
            with open(self.currentSaveFile, 'w') as f:
                f.write(jsonStr)
                
        print(self.currentSaveFile)
        self.saveTriggered.emit()
        
    @pyqtSlot()
    def loadMapData(self):
        url, _ = QFileDialog.getOpenFileUrl(self.parentWindow, "Load Map Data", QUrl(), "JSON Files (*.json)")
        if url.isValid():
            self.currentSaveFile = url.toLocalFile()
            with open(self.currentSaveFile, 'r') as f:
                jsonStr = f.read()
                
            doc = QJsonDocument.fromJson(bytes(jsonStr, 'utf-8'))
            data = doc.toVariant()
            print(f"Loaded data from {self.currentSaveFile} : {data}")
            return data
        