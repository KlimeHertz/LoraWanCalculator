//this class is responsible for creating a line between two points 
//to draw a line you need to select two points while selecting the line option in the nav bar

export class LineDrawer {
    constructor(id,marker1, marker2, mapLayer) {
        this.id = id
        this.marker1 = marker1
        this.marker2 = marker2
        this.point1 = [this.marker1.getLat(),this.marker1.getLong()]
        this.point2 = [this.marker2.getLat(),this.marker2.getLong()];
        this.mapLayer = mapLayer;    
        this.instance = null;
        this.calculateDistance();
        this.points = this._pointsBetween(this.point1, this.point2);        
    }

    calculateDistance(){
        const A = L.latLng(this.point1[0], this.point1[1]);
        const B = L.latLng(this.point2[0], this.point2[1]);
        this.distance = A.distanceTo(B);
    }

    getDistance(){
        return this.distance;
    }

    getInstance() {
      return this.instance;
    }

    getId(){
        return this.id;
    }

    getPoints(){
        return this.points;
    }

    getMarkers(){
        return [this.marker1,this.marker2]
    }
    
    draw() {
        this.instance = L.polyline([this.point1, this.point2], {color: 'red'}).addTo(this.mapLayer);
        return this.instance;
    }

    redrawLine(mark1,mark2){
        this.instance.remove()
        this.point1 = [mark1.getLat(),mark1.getLong()]
        this.point2 = [mark2.getLat(),mark2.getLong()];
        this.calculateDistance();
        this.points = this._pointsBetween(this.point1, this.point2);
        this.instance = L.polyline([this.point1, this.point2], {color: 'red'}).addTo(this.mapLayer);
    }

    remove() {
        if (this.instance) {
            this.mapLayer.removeLayer(this.instance);
            this.instance = null;
        }
    }

    _pointsBetween(a, b) {
        /*number of points equation*/
        const dInKm = this.distance/1000;
        const numPoints = 10*Math.ceil(dInKm) + 10;
        const toPair = (p) => Array.isArray(p) ? [Number(p[0]), Number(p[1])] : [Number(p.lat), Number(p.lng ?? p.lon)];
        const [lat1, lng1] = toPair(a);
        const [lat2, lng2] = toPair(b);

        const out = [];
        for (let i = 1; i <= numPoints; i++) {
          const t = i / (numPoints + 1);
          out.push([
            lat1 + (lat2 - lat1) * t,
            lng1 + (lng2 - lng1) * t
          ]);
        }
        out.push([lat2, lng2]);
        return out;
    }
}
