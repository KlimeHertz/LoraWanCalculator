from PyQt6.QtWidgets import (QWidget, QTabWidget, QVBoxLayout, QSplitter,
    QListView, QGraphicsView, QGraphicsScene, QTextEdit
)
from PyQt6.QtWebEngineWidgets import QWebEngineView
from PyQt6.QtWebChannel import QWebChannel
from PyQt6.QtCore import Qt, QStringListModel, QUrl
import sys
from pathlib import Path
from pyjsbridge import pyJsBridge
from devicelistmodel import DeviceListModel

class MainWindow(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("PyQt6 - Split Web/List/Graphics + Text Tab")
        self.resize(1200, 800)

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
        self.devicesView = QListView(vsplitLeft)
        model = QStringListModel(["Item A", "Item B", "Item C", "Item D"])
        self.devicesView.setModel(model)
        self.devicesView.setEditTriggers(QListView.EditTrigger.NoEditTriggers)

        # Graphics view (bottom)
        self.trainView = QGraphicsView(vsplitLeft)
        self.scene = QGraphicsScene(self.trainView)
        self.scene.addText("QGraphicsView")
        self.scene.addRect(20, 40, 120, 80)
        self.scene.addEllipse(180, 40, 80, 80)
        self.trainView.setScene(self.scene)

        # Right: Web view
        self.mapView = QWebEngineView(hsplit)
        
        # create the web channel and register the backend object
        webChannel = QWebChannel(self.mapView)
        self.jsBridge = pyJsBridge()
        webChannel.registerObject("pyjs", self.jsBridge )
        self.mapView.page().setWebChannel(webChannel)
        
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
        hsplit.setStretchFactor(1, 10)  # right side (web)
        vsplitLeft.setStretchFactor(0, 6)  # list
        vsplitLeft.setStretchFactor(1, 4)  # graphics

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
        