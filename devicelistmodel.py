from PyQt6.QtWidgets import QListView
from PyQt6.QtGui import QStandardItemModel, QStandardItem, QIcon
from PyQt6.QtCore import QSize, Qt
from PyQt6.QtWidgets import QListView, QAbstractItemView
from customtreeitem import CustomTreeItem

class DeviceListModel:
    def __init__(self, view: QListView, icon_size: QSize = QSize(20, 20), levels= {}):
        """
        levels: dict of level name to icon (QIcon or file path)
        {
            "Devices": {
                "gateways" :{
                    ("getway1", QIcon("path/to/icon1.png"), data), 
                    ("getway2", QIcon("path/to/icon2.png"), data)
                }
                "temp sensors": {
                    ("sensor1", QIcon("path/to/icon3.png"), data), 
                    ("sensor2", QIcon("path/to/icon4.png"), data)
                }                
                ...
            }
        }
        """
        self.view = view
        model = view.model() or QStandardItemModel(view)
        view.setModel(model)
        self.model: QStandardItemModel = model
        self.view.setSelectionMode(QAbstractItemView.SelectionMode.ExtendedSelection)
        self.view.setEditTriggers(QAbstractItemView.EditTrigger.NoEditTriggers)
        self.view.setIconSize(icon_size)
        
    @staticmethod
    def _toIcon(iconpath):
        if iconpath is None:
            return None
        return QIcon(str(iconpath))
    
    def setIconSize(self, w: int, h: int):
        self.view.setIconSize(QSize(w, h))
                
    def loadLevels(self, levels: dict):
        """
        levels: dict of level name to icon (QIcon or file path)
        {
            "Devices": {
                "gateways" :{
                    ("getway1", QIcon("path/to/icon1.png"), data), 
                    ("getway2", QIcon("path/to/icon2.png"), data)
                }
                "temp sensors": {
                    ("sensor1", QIcon("path/to/icon3.png"), data), 
                    ("sensor2", QIcon("path/to/icon4.png"), data)
                }                
                ...
        """
        self.model.clear()
        root = CustomTreeItem(0, 0, "Root")
        self.model.appendRow(root)
        
        for categorie, types in levels.items():
            catItem = root.addChild(categorie, '', '')
            for type, items in types.items():
                typeItem = catItem.addChild(type, '', '')
                for it in items:
                    text, iconp, data = it
                    icon = self._toIcon(iconp)
                    typeItem.addChild(text, data, icon)
                                        
        self.view.expandAll()

    def clear(self):
        self.model.clear()