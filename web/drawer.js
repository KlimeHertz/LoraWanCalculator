//this class is responsible for creating a line between two points 
//to draw a line you need to select two points while selecting the line option in the nav bar

export class LineDrawer {
    constructor(point1, point2, mapLayer) {
        this.point1 = point1;
        this.point2 = point2;
        this.mapLayer = mapLayer;    
        this.instance = null;
        this.points = this.pointsBetween(point1, point2, 10);
    }
    
    draw() {
        this.instance = L.polyline([this.point1, this.point2], {color: 'red'}).addTo(this.mapLayer);
        return this.instance;
    }

    remove() {
        if (this.instance) {
            this.mapLayer.removeLayer(this.instance);
            this.instance = null;
        }
    }

    pointsBetween(a, b, numPoints=10) {
        const toPair = (p) => Array.isArray(p) ? [Number(p[0]), Number(p[1])] : [Number(p.lat), Number(p.lng ?? p.lon)];
        const [lat1, lng1] = toPair(a);
        const [lat2, lng2] = toPair(b);

        const out = [];
        for (let i = 1; i <= numPoints; i++) {
          const t = i / (numPoints + 1); // excludes endpoints
          out.push([
            lat1 + (lat2 - lat1) * t,
            lng1 + (lng2 - lng1) * t
          ]);
        }
        return out;
    }
}
