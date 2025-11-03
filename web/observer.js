import { disableAllEdgeBar,enableAllEdgeBar } from './navbar.js';

export const enumStates = Object.freeze({
    addMarkerState : 'addmarker',
    drawLineState : 'drawline',
    editDviceState : 'editdevice',
    deleteDeviceState : 'deletedevice',
    deleteLineState : 'deleteline',
    duplicateDeviceState : 'duplicatedevice',
    changeCoordinatesState : 'changecoord',
    startMeasureState : 'startmeasure',
})

export const enumActionNotification = Object.freeze({
    addMarkerState : 'Click on the map to add a new device.',
    drawLineState : 'Click on two devices to draw a line between them.',
    editDviceState : 'Select the device to edit',
    deleteDeviceState : 'Select the device to delete',
    deleteLineState : 'Click on a line to delete it.',
    duplicateDeviceState : 'Select the device to duplicate',
    changeCoordinatesState : 'Click on the map to change the view coordinates.',
    startMeasureState : 'Measurments started.'
})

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

    triggerStartMeasureEvent(){
        this.observed['mapManager'].startMeasureMode();
        this.observed['upperNavBar'].notify('Measurment started');
        setTimeout(() => this.observed['upperNavBar'].clearMessages(), 500);
    }

    triggerSaveEvent(){
        this.observed['mapManager'].saveToLocalStorage();
        this.observed['upperNavBar'].notify('Saving !');
        setTimeout(() => this.observed['upperNavBar'].clearMessages(), 500);
    }

    triggerLoadEvent(){
        this.observed['mapManager'].loadFromLocalStorage();
        this.observed['upperNavBar'].notify('Loading !');
        setTimeout(() => this.observed['upperNavBar'].clearMessages(), 500);
    }

    navBarActionEventTriggered(action,message){
        this.observed['upperNavBar'].notify(message);
        this.currentOperation = action;
        this.observed['upperNavBar'].disableAllExceptActive();
         this.observed['mapManager'].stopOperations()
        disableAllEdgeBar();
    }

    navBarActionEventEnded(){
        this.currentOperation = null;
        this.observed['upperNavBar'].clearActive()
        this.observed['upperNavBar'].enableAll();
        this.observed['mapManager'].resumeOperations()
        enableAllEdgeBar();
    }
}