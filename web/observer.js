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

    clearAllObserved() {
        this.observed.clear();
    }

    getCurrentOperation(){
        return this.currentOperation;
    }

    navBarDrawLineTriggered() {
        this.currentOperation = "drawline";
        this.observed['upperNavBar'].disableAllExceptActive();
        this.observed['mapManager'].stopOperations()
        disableAllEdgeBar();
    }

    navBarDrawLineEnded(){
        this.currentOperation = null;
        this.observed['upperNavBar'].enableAll();
        this.observed['mapManager'].resumeOperations()
        enableAllEdgeBar();
    }
}