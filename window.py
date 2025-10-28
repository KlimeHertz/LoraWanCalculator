from PyQt6.QtWidgets import (QWidget, QTabWidget, QVBoxLayout, QSplitter,
    QTreeView, QGraphicsView, QGraphicsScene, QTextEdit, QMessageBox
)
from PyQt6.QtWebEngineWidgets import QWebEngineView
from PyQt6.QtWebChannel import QWebChannel
from PyQt6.QtCore import Qt, QStringListModel, QUrl
import sys
from pathlib import Path
from pyjsbridge import pyJsBridge
from devicelistmodel import DeviceListModel
from enum import Enum
from customtreeitem import CustomTreeItem
from gmaps import Gmaps
from elevationplot import ElevationPlot

class icons(Enum):
    Gateway = "web/images/loragateway.png"
    TempSensor = "web/images/loratemp.png"
    waterLevel = "web/images/lorawaterlvl.png"
    line = "web/images/line.png"


class MainWindow(QWidget):
    
    icons = {
        "Gateways": icons.Gateway.value,
        "Temp Sensors": icons.TempSensor.value,
        "Water Level Sensors": icons.waterLevel.value
    }
    
    def __init__(self):
        super().__init__()
        self.setWindowTitle("PyQt6 - Split Web/List/Graphics + Text Tab")
        self.showMaximized()
        
        self.markers = list()
        self.lines = list()

        tabs = QTabWidget(self)

        # ===== Tab 1: Left (Device view over GraphicsView) | Right (Map WebEngineView)
        mainTab = QWidget()
        mainTabLayout = QVBoxLayout(mainTab)
        mainTabLayout.setContentsMargins(8, 8, 8, 8)

        # Horizontal splitter: [ leftVerticalSplitter | webView ]
        hsplit = QSplitter(Qt.Orientation.Horizontal, mainTab)

        # Left vertical splitter: [ listView (top) / graphicsView (bottom) ]
        vsplitLeft = QSplitter(Qt.Orientation.Vertical, hsplit)

        # List view (top)
        self.devicesView = QTreeView(vsplitLeft)
        #model = QStringListModel(["Item A", "Item B", "Item C", "Item D"])
        self.model = DeviceListModel(self.devicesView)
        self.model.loadLevels({
            "Devices": {
                "Gateways": {                    
                },
                "Temp Sensors": {                    
                },
                "Water Level Sensors": {
                }
            },
            "Lines": {}
        })
        self.devicesView.setEditTriggers(QTreeView.EditTrigger.NoEditTriggers)
        self.devicesView.expandAll()        

        # Graphics view (bottom)
        """"
        self.trainView = QGraphicsView(vsplitLeft)
        self.scene = QGraphicsScene(self.trainView)
        self.scene.addText("QGraphicsView")
        self.scene.addRect(20, 40, 120, 80)
        self.scene.addEllipse(180, 40, 80, 80)
        self.trainView.setScene(self.scene)"""
        self.elevationPlot = ElevationPlot(vsplitLeft, xUnit="km", yUnit="m", darkbkg=False)
        vsplitLeft.addWidget(self.elevationPlot)

        # Right: Web view
        self.mapView = QWebEngineView(hsplit)
        
        # create the web channel and register the backend object
        webChannel = QWebChannel(self.mapView)
        self.jsBridge = pyJsBridge(self)
        # bridge connexions
        self.jsBridge.sigMarkerAdded.connect(self.onMarkerAdded)
        self.jsBridge.sigMapClicked.connect(self.onMapClicked)
        self.jsBridge.sigMarkerDragged.connect(self.onMarkerDragged)
        self.jsBridge.sigMarkerClicked.connect(self.onMarkerClicked)
        self.jsBridge.sigMarkerRemoved.connect(self.onMarkerRemoved)
        self.jsBridge.sigLineAdded.connect(self.onLineAdded)
        self.jsBridge.sigOnLineClicked.connect(self.onLineClicked)
        self.devicesView.doubleClicked.connect(lambda index: self.jsBridge.sigTreeDoubleClicked.emit(index.data(Qt.ItemDataRole.UserRole)['id']))
        self.jsBridge.sigLineReDrawn.connect(self.onLineReDrawn)

        webChannel.registerObject("pyjs", self.jsBridge )
        self.mapView.page().setWebChannel(webChannel)
        
        self.jsBridge.saveTriggered.connect(self.onSaveTriggered)
        
        # Load a web page form local file
        self.mapView.settings().setAttribute(
            self.mapView.settings().WebAttribute.LocalContentCanAccessFileUrls, True)
        self.mapView.settings().setAttribute(
            self.mapView.settings().WebAttribute.LocalContentCanAccessRemoteUrls, True
        )
        WEB_DIR = Path(__file__).parent / "web"
        INDEX_HTML = (WEB_DIR / "map.html").resolve()
        #mapView.page().runJavaScript("var script = document.createElement('script'); script.src = 'C:/Users/UltraPc/Desktop/LoraWanCalculator/vendor/qwebchannel/qwebchannel.js'; document.head.appendChild(script);")
        self.mapView.load(QUrl.fromLocalFile(str(INDEX_HTML)))

        # Set initial sizes / stretch
        hsplit.setStretchFactor(0, 1)  # left side
        hsplit.setStretchFactor(1, 15)  # right side (web)
        # ensure both widgets participate in the splitter and allow stretching
        vsplitLeft.setStretchFactor(0, 20)  # list
        vsplitLeft.setStretchFactor(1, 5)  # plot
        # set initial pixel sizes proportional to the stretch factors
        

        mainTabLayout.addWidget(hsplit)

        # ===== Tab 2: Results Text Edit
        resultTab = QWidget()
        resultLayout = QVBoxLayout(resultTab)
        self.resultsEdit = QTextEdit(resultTab)
        self.resultsEdit.setPlaceholderText("Type here…")
        self.resultsEdit.setReadOnly(True)
        resultLayout.addWidget(self.resultsEdit)

        # Add tabs
        tabs.addTab(mainTab, "Browser / List / Graphics")
        tabs.addTab(resultTab, "Text Editor")

        # Main layout
        mainLayout = QVBoxLayout(self)
        mainLayout.addWidget(tabs)
        self.setLayout(mainLayout)
        
        # Google Maps API handler
        self.gMaps = Gmaps()
        self.gMaps.dataReady.connect(self.elevationPlot.elevationDataReady)
        
    def drawElevationProfile(self, points, elevations):
        pass
        
    def onSaveTriggered(self):
        pass
    
    def onLineAdded(self, id, startId, endId, startName, endName, points, distance):
        self.model.addItemUnderLevel(id, "Lines", f"{startName} to {endName} ({distance} m)", f"{id},{startId},{endId}", icons.line.value)
        self.gMaps.getElevations(id, points, distance)
        self.lines.append(id)
        
    def onLineReDrawn(self, id , points, distance):
        self.gMaps.getElevations(id, points, distance)
        
    def onMarkerAdded(self, id , lat, lng, _type, name, txpower, antgain,active, notes):
        self.model.addItemUnderLevel(id,f"Devices/{_type}", name, f"{id},{lat},{lng},{txpower},{antgain},{active},{notes}", self.icons.get(_type))
        self.markers.append(id)
        
    def onMapClicked(self, lat, lng, id):
        self.resultsEdit.append(f"Map clicked at: {lat}, {lng} , id: {id}")
    
    def onMarkerDragged(self, id, lat, lng):
        self.resultsEdit.append(f"Marker {id} dragged to: {lat}, {lng}")
        
    def onMarkerClicked(self, id):
        self.resultsEdit.append(f"Marker {id} clicked")
        self.model.HighlightItemById(id)
    
    def onMarkerRemoved(self, id):
        self.model.deleteItemById(id)

    def onLineClicked(self, id):
        self.model.HighlightItemById(id)
        self.elevationPlot.plotElevationForLine(id)        