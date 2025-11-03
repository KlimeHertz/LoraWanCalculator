import { mapMarker } from './marker.js';
import { InfoBox } from './components.js';
import { LineDrawer } from './drawer.js';
import { enumStates,enumActionNotification } from './observer.js';

export class MapManager {
    constructor(lat, lng, zoom) {
        this.lat = lat;
        this.lng = lng;
        this.zoom = zoom;
        this.py = null;
        this.selectedMarkers = []
        this.lines = new Map
        this.stopOps = false;
        this.markers = new Map();
        this.currentIcon = "loraGetwayIcon";
        this.instance = L.map('map', { zoomControl: true }).setView([lat, lng], zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{ maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' })
         .addTo(this.instance);        
        
        new QWebChannel(qt.webChannelTransport, (channel) =>  {
            this.py = channel.objects.pyjs;

            this.py?.sigTreeDoubleClicked.connect((id) => {
            if (id.includes("marker_")) {
              const marker = this.markers.get(id);
            this.instance.setView([marker.getLat(), marker.getLong()], 12);
            }});

            this.py?.sigOnPathLossDictReady.connect((pathLossDict) => {
            this.py.printMessage(`Path loss data received, processing...${pathLossDict}`);
            this.py.printMessage("Received path loss data from Python, processing...");
            this._processPathLossData(pathLossDict);
            });
        });

        window.addEventListener('click', (e) => {
          if (this.observer.getCurrentOperation()==enumStates.changeCoordinatesState){
            this._changeViewCoordinates()
          }
          else if (this.observer.getCurrentOperation()==enumStates.startMeasureState){
            this._startMeasureMode();
          }
        });
    }

    getPyBridge() {
      return this.py;
    }

    _genId(type) { 
      return `${type}_` + Math.random().toString(36).slice(2, 9); 
    }

    _processPathLossData(pathLossDict) {
      // Process path loss data received from Python
      const color = Object.freeze({RED :'#FF0000', ORANGE: '#FF7F00', YELLOW: '#FFFF00', GREEN: '#7FFF00', LIGHT_GREEN: '#00FF00'});
      var assignedColor = color.RED;
      this.py.printMessage(`Processing path loss data... ${pathLossDict} degrees found.`);
      for (const degree in pathLossDict) {
        for (const point of pathLossDict[degree]) {
          if (point[5] >= -127) {
            assignedColor = color.GREEN;
          }
        // add a circle marker for each point
        this.py.printMessage(`Adding point at (${point[2]}, ${point[3]}) with path loss ${point[5]} dB and color ${assignedColor}`);
        const circleMarker = L.circleMarker([point[2], point[3]], {
          radius: 5,
          color: assignedColor,
          fillOpacity: 0.5
        }).addTo(this.instance);
        }
      }
    }

    _getDeviceCategoryAndType(icon) {
      let deviceType = "";
      let category = "";
      switch(icon) {
        case 'loraGetwayIcon':
          deviceType = 'Lora Gateway';
          category = 'Gateways';
          break;
        case 'loraTempSensIcon':
          deviceType = 'Lora Temperature Sensor';
          category = 'Temp Sensors';
          break;
        case 'loraWterLvlSensIcon':
          deviceType = 'Lora Water Level Sensor';
          category = 'Water Level Sensors';
          break;
        default:
          deviceType = 'Unknown Device';
      }
      return { deviceType, category };
    }

    addMarker(lat, lng, label, id) {
      id = id || this._genId("marker");
      if (this.observer.getCurrentOperation() != enumStates.addMarkerState) return;  
      // Show info box to enter details
      let deviceType = "";
      let category = "";
      const deviceInfo = this._getDeviceCategoryAndType(this.currentIcon);
      deviceType = deviceInfo.deviceType;
      category = deviceInfo.category;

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
        this.markers.get(id).updateMarkerData(values.transmissionPower, values.antennaGain, values.name, values.active, values.notes);
        this.py?.onMarkerAdded(id, lat, lng, category , values.name, values.transmissionPower, values.antennaGain, values.active,values.notes);
        const label = 'name :' + values.name + ' / power:' + values.transmissionPower + ' dBm / gain:' + values.antennaGain + ' dBi';
        if (label) this.markers.get(id).getInstance().bindTooltip(label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
      },
      onCancel: () => {
        // delete the marker if cancelled
        this.removeMarker(id);
      }
    }, this.py);
    infoB.show();

    const mMarker = new mapMarker(lat, lng, label, id, this.currentIcon, this.instance);
    let markerInstance=mMarker.addToMap();
    this.markers.set(id,mMarker);    
    this.observer.navBarActionEventEnded();
    
    this._attachMarkerDragEvent(markerInstance, id);
    this._attachMarkerClickEvent(markerInstance, id);
  
    return id;
    }

    _attachMarkerDragEvent(markerInstance, id) {
        markerInstance.on('dragend', (e) => {
        const p = e.target.getLatLng();
        let dragedMarker = this.markers.get(id)
        if (this.py?.onMarkerDragged) this.py.onMarkerDragged(id, p.lat, p.lng);
        dragedMarker.setLat(p.lat);
        dragedMarker.setLng(p.lng);

        for (let line of this.lines.values() ){
          let marks = line.getMarkers()
          if (marks[0].getId() == id){
            line.redrawLine(dragedMarker,marks[1])
            this.py?.onLineReDrawn(line.getId(), line.getDistance());
            this._attachLineClickEvent(line.getInstance(), line.getId());
          }
          else if (marks[1].getId() == id){
            line.redrawLine(marks[0],dragedMarker)
            this.py?.onLineReDrawn(line.getId(), line.getDistance());
            this._attachLineClickEvent(line.getInstance(), line.getId());
          }
          

          if(marks[0].getId() == id || marks[1].getId() == id){
            line.getInstance().on('click', (e) => {
              const idLine = line.getId()
                  if (this.observer.getCurrentOperation() == enumStates.deleteLineState){
                    this.py.printMessage("line removed")
                    this.instance.removeLayer(line.getInstance());
                    this.lines.delete(idLine);
                    this.observer.navBarActionEventEnded();
                  }                
                });
          }
        }
      });
    }

    _attachMarkerClickEvent(markerInstance, id) {
      markerInstance.on('click', () => {
      if (this.py?.onMarkerClicked) this.py.onMarkerClicked(id);
      switch (this.observer.getCurrentOperation()) {
        case "drawline":
          this._processDrawLineEvent(id);
          break;
        case "editdevice":
          this._processEditDeviceEvent(id);
          break;
        case "deletedevice":
          this._processDeleteDeviceEvent(id);
          break;
        case "duplicatedevice":
          this._processDuplicateDeviceEvent(id);
          break;
        }
      });
    }

    _attachLineClickEvent(lineInstance, id) {
      this.py.printMessage("line clicked "+id)
      lineInstance.on('click', (e) => {
      if (this.observer.getCurrentOperation() == enumStates.deleteLineState){
        this.instance.removeLayer(lineInstance);
        this.lines.delete(id);
        this.observer.navBarActionEventEnded();
        this.py?.onLineClicked(id);
        this.py?.onLineRemoved(id);
      }
      this.py?.onLineClicked(id);
    });
    }

    _changeViewCoordinates() {
      const editViewBox = new InfoBox({
        title: "Change View Coordinates",
        submitText: "Save",
        fields: [
        { name: "lat", label: "Latitude", type: "number", step: "any", required: true, editable: true,
          validate: (v) => (v < -90 || v > 90) ? "Latitude must be between -90 and 90" : undefined
        },
        { name: "lng", label: "Longitude", type: "number", step: "any", required: true, editable: true,
          validate: (v) => (v < -180 || v > 180) ? "Longitude must be between -180 and 180" : undefined
        }     
      ],
        onSubmit: async (values) => {
          this.instance.setView([values.lat, values.lng], 19);
      },
      onCancel: () => {        
      }
      }, this.py);
      editViewBox.show();
      this.observer.navBarActionEventEnded();
    }

    _processDuplicateDeviceEvent(id){
      const oldMarker = this.markers.get(id);
      const newId = this._genId("marker");
      const offset = 0.0005; // ~50m offset
      const newLat = oldMarker.getLat() + offset;
      const newLng = oldMarker.getLong() + offset;

      const newMarker = new mapMarker(newLat, newLng, oldMarker.getName() + "_Copy", newId, oldMarker.getType(), this.instance);
      let markerInstance=newMarker.addToMap();
      newMarker.updateMarkerData(oldMarker.getPowerTx(), oldMarker.getAntennaGain(), oldMarker.getName() + "_Copy", oldMarker.getActive(), oldMarker.getNotes());
      this.markers.set(newId,newMarker);
      const label = 'name :' + newMarker.getName() + ' / power:' + newMarker.getPowerTx() + 'dBm / gain:' + newMarker.getAntennaGain() + 'dBi';
      if (label) newMarker.getInstance().bindTooltip(label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
      this._attachMarkerClickEvent(markerInstance, newId);
      this._attachMarkerDragEvent(markerInstance, newId);
      this.observer.navBarActionEventEnded()
    }

    _processEditDeviceEvent(id){
      const marker = this.markers.get(id);
      const editInfoBox = new InfoBox({
        title: "Edit Device",
        submitText: "Save",
        fields: [
        { name : "id", label : "ID", type: "text", required: true, value: id, editable: false },
        { name: "name", label: "Name", required: true, value: marker.getName() },
        { name: "type", label: "Type", type: "text", required: true, value: marker.getType(), editable: false },
        { name: "lat", label: "Latitude", type: "number", step: "any", required: true, value: marker.getLat(), editable: false,
          validate: (v) => (v < -90 || v > 90) ? "Latitude must be between -90 and 90" : undefined
        },
        { name: "lng", label: "Longitude", type: "number", step: "any", required: true, value: marker.getLong(), editable: false,
          validate: (v) => (v < -180 || v > 180) ? "Longitude must be between -180 and 180" : undefined
        },
        { name : "transmissionPower", label : "Transmission Power (dBm)", required: true, type: "number", placeholder: "e.g., 14", value: marker.getPowerTx() },
        { name : "antennaGain", label : "Antenna Gain (dBi)", required: true, type: "number", placeholder: "e.g., 2", value : marker.getAntennaGain() },
        { name: "notes", label: "Notes", type: "textarea", rows: 3, placeholder: "Optional notes", value: marker.getNotes() },
        { name: "active", label: "Active?", type: "checkbox", value: marker.getActive() }        
      ],
        onSubmit: async (values) => {
          console.log("Submitted:", values);
          this.markers.get(id).updateMarkerData(values.transmissionPower, values.antennaGain, values.name, values.active, values.notes);
          const label = 'name :' + values.name + ' / power:' + values.transmissionPower + ' dBm / gain:' + values.antennaGain + ' dBi';
          if (label) this.markers.get(id).getInstance().bindTooltip(label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
          this.observer.navBarActionEventEnded()
      },
      onCancel: () => {        
      }
      }, this.py);
      editInfoBox.show();
      this.observer.navBarActionEventEnded()
    }

    _processDeleteDeviceEvent(id){
      this.removeMarker(id)
      this.observer.navBarActionEventEnded()
    }

    _processDrawLineEvent(id){
      this.selectedMarkers.push(id);
        if (this.selectedMarkers.length === 2) {
           for(const line of this.lines.values()){
            const lineMarkers = line.getMarkers()
            if ((lineMarkers[0].getId() == this.selectedMarkers[0] || lineMarkers[0].getId() == this.selectedMarkers[1]) && (lineMarkers[1].getId() == this.selectedMarkers[0] || lineMarkers[1].getId() == this.selectedMarkers[1])){
              this.selectedMarkers = []
              this.observer.navBarActionEventEnded()
              return
            }
           }
            const mark1 = this.markers.get(this.selectedMarkers[0])
            const mark2 = this.markers.get(this.selectedMarkers[1])
            if ((mark1.getType()=="loraGetwayIcon" || mark2.getType()=="loraGetwayIcon") && (mark1.getType() != mark2.getType())){
              this.observer.getObserved("upperNavBar").notify("drawing the line")
              const idLine = this._genId("line");
              let line = new LineDrawer(idLine,mark1,mark2,this.instance)              
              this.lines.set(idLine,line)
              line.draw()
              this.py?.onLineAdded(idLine, mark1.getId(), mark2.getId(),mark1.getName(),mark2.getName(), line.getDistance());
              this._attachLineClickEvent(line.getInstance(), idLine);         
            }
            else {
              this.py.printMessage("wrong selection")
              this.observer.getObserved("upperNavBar").notify("wrong selection")
            }
            this.selectedMarkers = []
            this.observer.navBarActionEventEnded()          
        }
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

      window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        this.selectedMarkers = []
        this.observer.navBarActionEventEnded()
      }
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
      this.instance.eachLayer(layer => {
      if (layer instanceof L.Marker && layer.dragging) {
        layer.dragging.disable();
      }});
    }

    resumeOperations() {
       this.instance.eachLayer(layer => {
      if (layer instanceof L.Marker && layer.dragging) {
        layer.dragging.enable();
      }});
    }

    _startMeasureMode() {
      this.py.triggerStartMeasure();
      this.observer.navBarActionEventEnded();
    }

    saveToLocalStorage() {
    /* {
      markers: [ {id, lat, lng, name, powerTx, antennaGain, active, notes, type}, ... ],
      lines: [ {id, marker1Id, marker2Id}, ... ]
    } */
    const data = { markers: [], lines: [] };
    for (const [id, marker] of this.markers.entries()) {
      data.markers.push({
        id,
        lat: marker.getLat(),
        lng: marker.getLong(),
        name: marker.getName(),
        powerTx: marker.getPowerTx(),
        antennaGain: marker.getAntennaGain(),
        active: marker.getActive(),
        notes: marker.getNotes(),
        type: marker.getType()
      });
    }

    for (const [id, line] of this.lines.entries()) {
      const marks = line.getMarkers();
      data.lines.push({
        id,
        marker1Id: marks[0].getId(),
        marker2Id: marks[1].getId()
      });
    }

    this.py?.onSaveMapData(data);
    }
  
    async loadFromLocalStorage() {
      this.clearMarkers();
      this.lines.clear();

      if (this.py && this.py.loadMapData) {
        // json promise
        const dataReady = new Promise(async (resolve) => {
          let data = await this.py.loadMapData()
          resolve(data);
        });

        dataReady.then((jsonData) => {
          try {
            // Load markers
            if (Array.isArray(jsonData.markers)) {
            for (const m of jsonData.markers) {
              const mMarker = new mapMarker(m.lat, m.lng, m.name, m.id, m.type, this.instance);
              const markInst = mMarker.addToMap();
              this.markers.set(m.id, mMarker);
              mMarker.updateMarkerData(m.powerTx, m.antennaGain, m.name, m.active, m.notes);
              this._attachMarkerDragEvent(markInst, m.id);
              this._attachMarkerClickEvent(markInst, m.id);
              const deviceInfo = this._getDeviceCategoryAndType(m.type);
              this.py?.onMarkerAdded(m.id, m.lat, m.lng, deviceInfo.category, m.name, m.powerTx, m.antennaGain, m.active, m.notes);
              const label = 'name :' + m.name + ' / power:' + m.powerTx + ' dBm / gain:' + m.antennaGain + ' dBi';
              if (label) mMarker.getInstance().bindTooltip(label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
            }
            }
            // Load lines
            if (Array.isArray(jsonData.lines)) {
            for (const l of jsonData.lines) {
              const mark1 = this.markers.get(l.marker1Id);
              const mark2 = this.markers.get(l.marker2Id);
              if (mark1 && mark2) {
              const line = new LineDrawer(l.id, mark1, mark2, this.instance);
              this.py?.onLineAdded(l.id, l.marker1Id, l.marker2Id,mark1.getName(),mark2.getName(),line.getDistance());
              this.lines.set(l.id, line);
              line.draw();
              this._attachLineClickEvent(line.getInstance(), l.id);
              }
            }
            }
          } catch (e) {
            this.py.printMessage("Error loading map data: " + e.message);
          }
        });
      }
    }
}


      