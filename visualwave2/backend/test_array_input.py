import unittest
from input_models import InputConstraints
from input_validator import validate_input

class ArrayInputTests(unittest.TestCase):
    def setUp(self):
        self.constraints = InputConstraints(min_value=-10,max_value=10,min_size=2,max_size=4)
    def check(self, raw):
        return validate_input(raw,self.constraints)
    def test_bracketed_target(self):
        self.assertEqual(self.check("[2,7], target=9"), ([2,7],[],9))
    def test_unbracketed_and_whitespace(self):
        self.assertEqual(self.check(" -2,\n +7 target = -9 "), ([-2,7],[],-9))
    def test_invalid_brackets_and_trailing_content(self):
        for raw in ("[2,7", "2,7]", "[2,7] ignored"):
            with self.subTest(raw=raw):
                self.assertTrue(self.check(raw)[1])
    def test_empty_item(self):
        self.assertTrue(self.check("[2,,7]")[1])
    def test_constraints(self):
        for raw in ("[2]", "[1,2,3,4,5]", "[-11,2]", "[2,11]"):
            with self.subTest(raw=raw):
                self.assertTrue(self.check(raw)[1])
    def test_linked_list(self):
        self.constraints.data_type="linkedlist"
        self.assertEqual(self.check("2,7"), ([2,7],[],None))

if __name__=="__main__":
    unittest.main()
