from PyQt6.QtWidgets import QListView
from PyQt6.QtGui import QStandardItemModel, QIcon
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
        self.rootItem = None
        
    @staticmethod
    def _toIcon(iconpath):
        if iconpath is None:
            return None
        return QIcon(str(iconpath))
    
    def setIconSize(self, w: int, h: int):
        self.view.setIconSize(QSize(w, h))
        
    def getItemById(self, id: str):
        def recursiveSearch(item: CustomTreeItem, id: str):
            if item.id == id:
                return item
            for i in range(item.rowCount()):
                child = item.child(i)
                result = recursiveSearch(child, id)
                if result is not None:
                    return result
            return None
        
        root = self.model.invisibleRootItem()
        for i in range(root.rowCount()):
            child = root.child(i)
            result = recursiveSearch(child, id)
            if result is not None:
                return result
        return None
    
    def deleteItemById(self, id: str):
        item = self.getItemById(id)
        if item is not None:
            parent = item.parent() or self.model.invisibleRootItem()
            parent.removeRow(item.row())
            return True
        return False
    
    def HighlightItemById(self, id: str):
        item = self.getItemById(id)
        if item is not None:
            index = self.model.indexFromItem(item)
            self.view.setCurrentIndex(index)
            return True
        return False

    def addItemUnderLevel(self, id: str, path: str, text = None, data = None, iconpath = None):
        """
        path : str with levels separated by '/',
        e.g., "Devices/Gateways"
        """
        levelPath = path.split('/')
        parent = self.model.invisibleRootItem()
        for lvl in levelPath:
            found = False
            for i in range(parent.rowCount()):
                child = parent.child(i)
                if child.text() == lvl:
                    parent = child
                    found = True
                    break
            if not found:
                return None  # Level path not found
        newId = id
        if id is None:
            newId = f"{parent.id}-{parent.rowCount()+1}"
        print("Adding item under:", parent.text(), "with new ID:", newId)
        icon = self._toIcon(iconpath)
        newItem = CustomTreeItem(newId, parent.level + 1, text, data, icon)
        parent.appendRow(newItem)
        return newItem
                
    def loadLevels(self, levels):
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
                
        lvl0Count = 1
        for categorie, types in levels.items():
            lvl1Count = 1
            id0 = f"0-{lvl0Count}"
            catItem = CustomTreeItem(id0, 0, categorie, '', '')
            self.model.invisibleRootItem().appendRow(catItem)            
            lvl0Count += 1
            for _type, items in types.items():
                lvl2Count = 1
                id1 = f"{id0}-{lvl1Count}"
                typeItem = catItem.addChild(id1, _type, '', '')
                lvl1Count += 1
                for it in items:
                    id2 = f"{id1}-{lvl2Count}"
                    text, iconp, data = it
                    icon = self._toIcon(iconp)
                    typeItem.addChild(id2, text, data, icon)
                    lvl2Count += 1

    def clear(self):
        self.model.clear()