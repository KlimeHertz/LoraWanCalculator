from PyQt6.QtGui import QStandardItem
from PyQt6.QtCore import Qt

class CustomTreeItem(QStandardItem):
    
    def __init__(self, id, level , text: str, data = None, icon = None):
        super().__init__(text)
        self.id = id
        self.level = level
        self.childrens = {}
        self.ItemData = data
        self.itemIcon = icon
        self.setEditable(False)
        if data is not None:
            self.setData(data, Qt.ItemDataRole.UserRole)
        if icon:
            self.setIcon(icon)
        
    def addChild(self, text: str, data = None, icon = None):
        childLvl = self.level + 1
        child = CustomTreeItem(childLvl, text, data, icon)
        self.childrens[child.id] = child
        self.appendRow(child)
        return child
    
    def removeChild(self, childId: str):
        if childId in self.childrens:
            child = self.childrens.pop(childId)
            self.removeRow(child.row())
            return True
        return False
    
    def getChild(self, childId: str):
        return self.childrens.get(childId, None)