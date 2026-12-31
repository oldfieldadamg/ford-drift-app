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

# what stands at the Sandstone Trail of the off-road park. Its cliffs, mesas, cacti and cabins stood around the track that it was once, and only make the file larger
DESERT = ['arch', 'balanced', 'goblins-1', 'rocks-1', 'rocks-2', 'rocks-3', 'rocks-4', 'rocks-5', 'slabs', 'snag-1', 'snag-2', 'tank', 'tank-small', 'pump', 'pump-wheel', 'wagon', 'fence-1', 'fence-2', 'ranch', 'pickup', 'skull', 'barrels', 'crates', 'trough']
SETS = {'desert': {n: m for n, m in both({**rocks.MAKE, **plants.MAKE, **camp.MAKE}).items() if n.removesuffix('.far') in DESERT}, 'rockies': both(mines.MAKE), 'circuit': both(circuit.CIRCUIT), 'jp': both(circuit.JP), 'gb': both(circuit.GB), 'eu': both(circuit.EU), 'us': both(circuit.US)}
ALL = {f'{s}/{name}': make for s, models in SETS.items() for name, make in models.items()}  # names are unique only within a set
