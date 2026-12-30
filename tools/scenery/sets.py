"""Which models go into which file. A track loads only the files that it needs."""
import camp
import circuit
import mines
import plants
import rocks
from shapes import Piece

def simple(make):
    """The same thing made with fewer triangles (Piece.rough), for when it is far away."""
    def far():
        Piece.rough = True
        try: return make()
        finally: Piece.rough = False
    return far

def both(models): return {**models, **{f'{n}.far': simple(m) for n, m in models.items() if not n.endswith('.far') and f'{n}.far' not in models}}  # make.py leaves out those that save little

SETS = {'desert': both({**rocks.MAKE, **plants.MAKE, **camp.MAKE}), 'rockies': both(mines.MAKE), 'circuit': both(circuit.CIRCUIT), 'jp': both(circuit.JP), 'gb': both(circuit.GB), 'eu': both(circuit.EU), 'us': both(circuit.US)}
ALL = {f'{s}/{name}': make for s, models in SETS.items() for name, make in models.items()}  # names are unique only within a set
