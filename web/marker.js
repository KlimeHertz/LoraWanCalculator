
export let iconsDict = {};

let icons = [
   {
    iconName : 'loraGetwayIcon',
    iconUrl: 'images/loragateway.png',
    iconSize:     [95, 95], // size of the icon
    shadowSize:   [50, 64], // size of the shadow
    iconAnchor:   [42, 42], // point of the icon which will correspond to marker's location
    shadowAnchor: [4, 62],  // the same for the shadow
    popupAnchor:  [-3, -76] // point from which the popup should open relative to the iconAnchor
  },
   {
    iconName : 'loraTempSensIcon',
    iconUrl: 'images/loratemp.png',
    iconSize:     [95, 95], 
    shadowSize:   [50, 64], 
    iconAnchor:   [42, 42], 
    shadowAnchor: [4, 62], 
    popupAnchor:  [-3, -76] 
},
  {
    iconName : 'loraWterLvlSensIcon',
    iconUrl: 'images/lorawaterlvl.png',
    iconSize:     [95, 95], 
    shadowSize:   [50, 64], 
    iconAnchor:   [42, 42], 
    shadowAnchor: [4, 62],  
    popupAnchor:  [-3, -76] 
}];

export function setupIcons(){
        for (const icon of icons){
          var iconinst = L.icon({
          iconUrl: icon['iconUrl'],
          iconSize:   icon['iconSize'],
          shadowSize:   icon['shadowSize'],
          iconAnchor:   icon['iconAnchor'], 
          shadowAnchor: icon['shadowAnchor'],  
          popupAnchor:  icon['popupAnchor'] 
        });
    iconsDict[icon['iconName']] = iconinst;
  }
}

export class mapMarker {
    constructor(lat, lng, label, id, type, mapLayer) {
        this.lat = lat;
        this.lng = lng;
        this.label = label;
        this.id = id;
        this.mapLayer = mapLayer;    
        this.instance = null;
        this.type = type;
        this.isSelected = false;
    }

    addToMap() {
        this.instance = L.marker([this.lat, this.lng], { draggable: true, icon: iconsDict[this.type] }).addTo(this.mapLayer);
        if (this.label) this.instance.bindTooltip(this.label, { permanent: true, className: 'label', offset: [0, -20] }).openTooltip();
        return this.instance;
    }

    setLat(lat){
      this.lat = lat
    }

    setLng(long){
      this.lng = long
    }

    getIsSelected() {
      return this.isSelected;
    }

    getInstance() {
      return this.instance;
    }

    updateMarkerData(powerTx, antennaGain, name, active, notes){
      this.powerTx = powerTx;
      this.antennaGain = antennaGain;
      this.name = name;
      this.active = active;
      this.notes = notes;
    }

    getPowerTx(){
      return this.powerTx;
    }

    getAntennaGain(){
      return this.antennaGain;
    }

    getActive(){
      return this.active;
    }

    getId() {
      return this.id;
    }

    getName() {
      return this.name;
    }
    
    getLat(){
      return this.lat
    }

    getLong(){
      return this.lng
    }

    getType(){
      return this.type;
    }

    getNotes(){
      return this.notes;
    }
}