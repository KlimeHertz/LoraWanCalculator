import { mapMarker } from './marker.js';
import { InfoBox } from './components.js';
import { LineDrawer } from './drawer.js';

export class MapManager {
    constructor(lat, lng, zoom) {
        this.lat = lat;
        this.lng = lng;
        this.zoom = zoom;
        this.py = null;
        this.selectedMarkers = []
        this.stopOps = false;
        this.markers = new Map();
        this.currentIcon = "loraGetwayIcon";
        this.instance = L.map('map', { zoomControl: true }).setView([lat, lng], zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' })
         .addTo(this.instance);
        
        new QWebChannel(qt.webChannelTransport, (channel) =>  {
            this.py = channel.objects.pyjs;
        });
    }

    getPyBridge() {
      return this.py;
    }

    _genId() { 
      return 'm_' + Math.random().toString(36).slice(2, 9); 
    }

    addMarker(lat, lng, label, id) {
      id = id || this._genId();
      if (this.stopOps) return;  
      // Show info box to enter details
      let deviceType = "";
      switch(this.currentIcon) {
        case 'loraGetwayIcon':
          deviceType = 'Lora Gateway';
          break;
        case 'loraTempSensIcon':
          deviceType = 'Lora Temperature Sensor';
          break;
        case 'loraWterLvlSensIcon':
          deviceType = 'Lora Water Level Sensor';
          break;
        default:
          deviceType = 'Unknown Device';
      }

      const infoB = new InfoBox({
      title: "Add Sensor",
      submitText: "Save",
      fields: [
        { name : "id", label : "ID", type: "text", required: true, value: id, editable: false },
        { name: "name", label: "Name", required: true, placeholder: "e.g., Gateway A" },
        { name: "type", label: "Type", type: "text", required: true, value: deviceType, editable: false },
        { name: "lat", label: "Latitude", type: "number", step: "any", required: true, value: lat, editable: false,
          validate: (v) => (v < -90 || v > 90) ? "Latitude must be between -90 and 90" : undefined
        },
        { name: "lng", label: "Longitude", type: "number", step: "any", required: true, value: lng, editable: false,
          validate: (v) => (v < -180 || v > 180) ? "Longitude must be between -180 and 180" : undefined
        },
        { name : "transmissionPower", label : "Transmission Power (dBm)", required: true, type: "number", placeholder: "e.g., 14" },
        { name : "antennaGain", label : "Antenna Gain (dBi)", required: true, type: "number", placeholder: "e.g., 2" },
        { name: "notes", label: "Notes", type: "textarea", rows: 3, placeholder: "Optional notes" },
        { name: "active", label: "Active?", type: "checkbox", value: true }        
      ],
      onSubmit: async (values) => {
        console.log("Submitted:", values);
        this.markers.get(id).updateMarkerData(values.transmissionPower, values.antennaGain, values.name, values.active);
        this.py?.onMarkerAdded(id, lat, lng, values.name, values.transmissionPower, values.antennaGain, values.active,values.notes);
      },
      onCancel: () => {
        // delete the marker if cancelled
        this.removeMarker(id);
      }
    }, this.py);
    infoB.show();

    const mMarker = new mapMarker(lat, lng, label, id, this.currentIcon, this.instance);
    let markerInstance=mMarker.addToMap();
    if (label) markerInstance.bindTooltip(label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
  
    markerInstance.on('dragend', (e) => {
      const p = e.target.getLatLng();
      if (this.py?.onMarkerDragged) this.py.onMarkerDragged(id, p.lat, p.lng);
    });
    markerInstance.on('click', () => {
      if (this.py?.onMarkerClicked) this.py.onMarkerClicked(id);
      if (this.stopOps && this.observer.getCurrentOperation() === "drawline") {
        this.selectedMarkers.push(id);
        if (this.selectedMarkers.length === 2) {
            mark1 = this.markers[this.selectedMarkers[0]]
            mark2 = this.markers[this.selectedMarkers[1]]
        }
      }
    });
  
    this.markers.set(id,mMarker);
    //if (this.py?.onMarkerAdded) this.py.onMarkerAdded(id, lat, lng);
    return id;
    }

    removeMarker(id) {
      const markerInstance = this.markers.get(id).getInstance();
      if (!markerInstance) return false;
      this.instance.removeLayer(markerInstance);
      this.markers.delete(id);
      if (this.py && this.py.onMarkerRemoved) this.py.onMarkerRemoved(id);
      return true;
    }

    clearMarkers() {
      for (const [id, marker] of this.markers.entries()) {
        markerInstance=marker.getInstance();
        this.instance.removeLayer(markerInstance);
        if (this.py && this.py.onMarkerRemoved) this.py.onMarkerRemoved(id);
      }
      this.markers.clear();
    }

    getAllMarkerCoords() {
      const out = {};
      for (const [id, marker] of this.markers.entries()) {
        markerInstance=marker.getInstance();
        const p = markerInstance.getLatLng();
        out[id] = { lat: p.lat, lng: p.lng };
      }
      return out;
    }

    setupMapEvents() {
      this.instance.on('click', (e) => {
        const id = this.addMarker(e.latlng.lat, e.latlng.lng, '', null);
        if (this.py && this.py.onMapClick) this.py.onMapClick(e.latlng.lat, e.latlng.lng, id);
      });
    }

    setNewIcon(newIcon) {
        this.currentIcon = newIcon;
    }

    attachObserver(observer) {
      this.observer = observer;
    }

    stopOperations() {
      // stop all dragin operations on markers
      this.stopOps = true
      this.instance.eachLayer(layer => {
      if (layer instanceof L.Marker && layer.dragging) {
        layer.dragging.disable();
      }});
    }

    resumeOperations() {
      this.stopOps = false
       this.instance.eachLayer(layer => {
      if (layer instanceof L.Marker && layer.dragging) {
        layer.dragging.enable();
      }});
    }
}