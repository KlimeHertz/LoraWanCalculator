import { disableAllEdgeBar,enableAllEdgeBar } from './navbar.js';

export class globalObserver {
    constructor() {
        this.observed = {}
    }

    addObserved(id,obj) {
        this.observed[id] = obj;
        obj.attachObserver(this);
    }

    notifyAllObserved(event, data) {
        for (const obj of this.observed.values()) {
            if (obj.onObserverNotify) {
                obj.onObserverNotify(event, data);
            }
        }
    }

    getObserved(id){
        return this.observed[id]
    }

    clearAllObserved() {
        this.observed.clear();
    }

    getCurrentOperation(){
        return this.currentOperation;
    }

    navBarDrawLineTriggered() {
        this.observed['upperNavBar'].notify("Click on two devices to draw a line between them.");
        this.currentOperation = "drawline";
        this.observed['upperNavBar'].disableAllExceptActive();
        this.observed['mapManager'].stopOperations()
        disableAllEdgeBar();
    }

    navBarDrawLineEnded(){
        this.currentOperation = null;
        this.observed['upperNavBar'].clearActive()
        this.observed['upperNavBar'].enableAll();
        this.observed['mapManager'].resumeOperations()
        enableAllEdgeBar();
    }

    navBarEditDeviceTriggered(){
        this.observed['upperNavBar'].notify("Select the device to edit.");
        this.currentOperation = "editdevice";
        this.observed['upperNavBar'].disableAllExceptActive();
        this.observed['mapManager'].stopOperations()
        disableAllEdgeBar();
    }

    navBarEditDeviceEnded(){

    }
}