import { LineDrawer } from './drawer.js';
import { iconsDict, setupIcons } from './marker.js';
import { MapManager } from './mapmanager.js';
import { NavBar, icons } from "./uppernav.js";

//icons setup 
var currentIcon = "loraGetwayIcon";

setupIcons();

let mapMng = new MapManager(33.5899, -7.6039, 11);
mapMng.setupMapEvents();

window.addEventListener('edgebar:action', (e) => {
  currentIcon = e.detail.id;
  mapMng.setNewIcon(currentIcon);
});

// event to connect two points with a line
window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === 'E' || e.key === 'e')) {

  }
});

// Simple SVG icon helpers (no external deps)    
    const nav = new NavBar({
      mount: document.getElementById('nav-icons'),
      items: [
        { id: 'linedraw',     label: 'Draw line',     icon: icons.linedraw,     onClick: () => console.log('Home clicked') },
        { id: 'editdevice',      label: 'Edit Device',      icon: icons.editdevice,      onClick: () => console.log('Map clicked') },
        { id: 'deletedevice',   label: 'Delete Device',   icon: icons.deletedevice,     onClick: () => console.log('Alerts clicked') },
        { id: 'linedelete', label: 'Delete Line', icon: icons.linedelete, onClick: () => console.log('Settings clicked') },
        { id: 'duplicatedevice', label: 'Duplicate Device', icon: icons.duplicatedevice, onClick: () => console.log('Settings clicked') },
        { id: 'measure', label: 'Start Measurements', icon: icons.measure, onClick: () => console.log('Settings clicked') },
        { id: 'showhidelab', label: 'Show/Hide Labels', icon: icons.showhidelab, onClick: () => console.log('Settings clicked') },
        { id: 'gotocoordinates', label: 'Goto to Coordinates', icon: icons.gotocoordinates, onClick: () => console.log('Settings clicked') },
      ],
      activeId: 'linedraw'
});
