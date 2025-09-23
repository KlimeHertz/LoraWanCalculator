import { iconsDict, setupIcons } from './marker.js';
import { MapManager } from './mapmanager.js';
import { NavBar, icons, dispatchUpperNavBarEvent } from "./uppernav.js";
import { globalObserver } from './observer.js';

//icons setup 
var currentIcon = "loraGetwayIcon";
var observer = new globalObserver();

setupIcons();

let mapMng = new MapManager(33.5899, -7.6039, 11);
observer.addObserved('mapManager', mapMng);

mapMng.setupMapEvents();

// Simple SVG icon helpers (no external deps)    
const nav = new NavBar({
      mount: document.getElementById('nav-ui'),
      items: [
        { id: 'linedraw',     label: 'Draw line',     icon: icons.linedraw,     onClick : () => dispatchUpperNavBarEvent('drawline','linedraw') },
        { id: 'editdevice',      label: 'Edit Device',      icon: icons.editdevice,      onClick: () => dispatchUpperNavBarEvent('editdevice','editdevice') },
        { id: 'deletedevice',   label: 'Delete Device',   icon: icons.deletedevice,     onClick: () => dispatchUpperNavBarEvent('deletedevice','deletedevice') },
        { id: 'linedelete', label: 'Delete Line', icon: icons.linedelete, onClick: () => dispatchUpperNavBarEvent('linedelete','linedelete') },
        { id: 'duplicatedevice', label: 'Duplicate Device', icon: icons.duplicatedevice, onClick: () => dispatchUpperNavBarEvent('duplicatedevice','duplicatedevice') },
        { id: 'measure', label: 'Start Measurements', icon: icons.measure, onClick: () => dispatchUpperNavBarEvent('measure','measure') },
        { id: 'showhidelab', label: 'Show/Hide Labels', icon: icons.showhidelab, onClick: () => dispatchUpperNavBarEvent('showhidelab','showhidelab') },
        { id: 'gotocoordinates', label: 'Goto to Coordinates', icon: icons.gotocoordinates, onClick: () => dispatchUpperNavBarEvent('gotocoordinates','gotocoordinates') },
      ],
      activeId: 'linedraw'
});

observer.addObserved('upperNavBar', nav);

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

window.addEventListener('upperbar:action', (e) => {
  const action = e.detail.action;
  const id = e.detail.id;

  switch(action) {
    case 'drawline':
      nav.notify("Click on two devices to draw a line between them.");
      observer.navBarDrawLineTriggered();
      break;
    case 'editdevice':
      console.log("Edit Device clicked");
      break;
    case 'deletedevice':
      console.log("Delete Device clicked");
      break;
    case 'linedelete':
      console.log("Delete Line clicked");
      break;
    case 'duplicatedevice':
      console.log("Duplicate Device clicked");
      break;
    case 'measure':
      console.log("Start Measurements clicked");
      break;
    case 'showhidelab':
      console.log("Show/Hide Labels clicked");
      break;
    case 'gotocoordinates':
      console.log("Goto to Coordinates clicked");
      break;
  }
});
 