from PyQt6.QtCore import QObject, pyqtSlot

class pyJsBridge(QObject):
    def __init__(self):
        pass
        super().__init__()
        
    @pyqtSlot(str, float, float)
    def onMarkerAdded(self, id , lat, lng):
        print(f"Marker added: {id} at {lat}, {lng}")
    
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