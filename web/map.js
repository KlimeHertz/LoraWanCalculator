import { iconsDict, setupIcons } from './marker.js';
import { MapManager } from './mapmanager.js';
import { NavBar, icons, dispatchUpperNavBarEvent } from "./uppernav.js";
import { globalObserver,enumStates,enumActionNotification } from './observer.js';
import { SideNavBar } from './navbar.js';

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
        { id: 'linedraw',     label: 'Draw line',     icon: icons.linedraw,     onClick : () => observer.navBarActionEventTriggered(enumStates.drawLineState,enumActionNotification.drawLineState) },
        { id: 'editdevice',      label: 'Edit Device',      icon: icons.editdevice,      onClick: () => observer.navBarActionEventTriggered(enumStates.editDviceState,enumActionNotification.editDviceState)},
        { id: 'deletedevice',   label: 'Delete Device',   icon: icons.deletedevice,     onClick: () => observer.navBarActionEventTriggered(enumStates.deleteDeviceState,enumActionNotification.deleteDeviceState) },
        { id: 'linedelete', label: 'Delete Line', icon: icons.linedelete, onClick: () => observer.navBarActionEventTriggered(enumStates.deleteLineState,enumActionNotification.deleteLineState) },
        { id: 'duplicatedevice', label: 'Duplicate Device', icon: icons.duplicatedevice, onClick: () => observer.navBarActionEventTriggered(enumStates.duplicateDeviceState,enumActionNotification.duplicateDeviceState) },
        { id: 'measure', label: 'Start Measurements', icon: icons.measure, onClick: () => observer.navBarActionEventTriggered(enumStates.changeCoordinatesState,enumActionNotification.changeCoordinatesState) },
        { id: 'showhidelab', label: 'Show/Hide Labels', icon: icons.showhidelab, onClick: () => dispatchUpperNavBarEvent('showhidelab','showhidelab') },
        { id: 'gotocoordinates', label: 'Goto to Coordinates', icon: icons.gotocoordinates, onClick: () => observer.navBarActionEventTriggered(enumStates.changeCoordinatesState,enumActionNotification.changeCoordinatesState) },
      ],
      activeId: ''
});

const sideBar = new SideNavBar();

observer.addObserved('sideNavBar',sideBar);
observer.addObserved('upperNavBar', nav);

window.addEventListener('edgebar:action', (e) => {
  currentIcon = e.detail.id;
  mapMng.setNewIcon(currentIcon);
});

// event to connect two points with a line
window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === 'S' || e.key === 's')) {
    e.preventDefault();
    observer.triggerSaveEvent();
  }
});

window.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && (e.key === 'L' || e.key === 'l')) {
    e.preventDefault();
    observer.triggerLoadEvent();
  }
});
 