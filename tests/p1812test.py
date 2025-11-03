from unittest import TestCase
from p1812worker import p1812Worker
import numpy as np

class p1812Test(TestCase):
    
    def setUp(self):
        self.testData = {'0-0.0': [np.float64(33.61352190815222), np.float64(-7.533874511718751), 5.908882141113281], '0-101.01010101010101': [np.float64(33.614429293177466), np.float64(-7.533874511718751), 6.17848014831543], '0-202.02020202020202': [np.float64(33.61533667820271), np.float64(-7.533874511718751), 5.360755443572998],
                         '0-303.030303030303': [np.float64(33.61624406322795), np.float64(-7.533874511718751), 5.372429847717285], '0-404.04040404040404': [np.float64(33.617151448253196), np.float64(-7.533874511718751), 4.250836849212646], '0-505.0505050505051': [np.float64(33.61805883327844), np.float64(-7.533874511718751), 3.294818878173828],
                         '0-606.060606060606': [np.float64(33.61896621830368), np.float64(-7.533874511718751), 2.354719161987305], '0-707.070707070707': [np.float64(33.61987360332893), np.float64(-7.533874511718751), 3.293580293655396], '0-808.0808080808081': [np.float64(33.62078098835417), np.float64(-7.533874511718751), 5.066422939300537], 
                         '0-909.0909090909091': [np.float64(33.62168837337941), np.float64(-7.533874511718751), 0.0422508530318737], '0-1010.1010101010102': [np.float64(33.62259575840466), np.float64(-7.533874511718751), 0], '0-1111.111111111111': [np.float64(33.6235031434299), np.float64(-7.533874511718751), 0], '0-1212.121212121212': [np.float64(33.624410528455144), np.float64(-7.533874511718751), 0],
                         '0-1313.1313131313132': [np.float64(33.62531791348039), np.float64(-7.533874511718751), 0], '0-1414.141414141414': [np.float64(33.62622529850563), np.float64(-7.533874511718751), 0], '0-1515.1515151515152': [np.float64(33.627132683530874), np.float64(-7.533874511718751), 0], '0-1616.1616161616162': [np.float64(33.62804006855612), np.float64(-7.533874511718751), 0]}
        self.worker = p1812Worker(txpower=14.0, antennaGain=3.0, txAntennaHeight=1.0, rxAntennaHeight=1.0)
    def test_example(self):
        self.assertEqual(1, 1)

    def test_worker(self):
        self.assertIsNotNone(self.worker)
        
    def test_data_transformation(self):
        self.worker.transformDict(self.testData)
        self.assertIsNotNone(self.worker.lineOfSight)
        
    def test_p1812_calculations(self):
        self.worker.transformDict(self.testData)
        self.worker.p1812Calculations()
        print(self.worker.pathLossDict)
        self.assertIsNotNone(self.worker.pathLossDict)