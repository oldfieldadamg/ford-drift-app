"""Who stands around the tracks: people of the Microsoft Rocketbox library (MIT licence), by our own short names.

dye: which clothes may get other colours (top, legs), because they are of one colour that is easily told from skin. only: of these clothes, only what has this colour ('blue': the overalls below a marshal's vest).
long: long sleeves, so nothing that looks like skin has to be left out. cap: hair flat enough for a cap. like: which skeleton (m, f, boy, girl)."""

def one(folder, dye='', cap=0, only=None, long=False):
    name = folder.split('/')[-1]
    return dict(folder=folder, dye=dye.split(), cap=bool(cap), only=only, long=long, like=('girl' if name.startswith('Female_Child') else 'boy' if 'Child' in name else 'f' if 'Female' in name else 'm'))


A, C, P = 'Adults/', 'Children/', 'Professions/'
CAST = {
    # fans
    'm01': one(A + 'Male_Adult_01', 'top', 1), 'm02': one(A + 'Male_Adult_02', 'top', 1, long=True), 'm04': one(A + 'Male_Adult_04'), 'm05': one(A + 'Male_Adult_05', '', 1), 'm06': one(A + 'Male_Adult_06', 'top'),
    'm08': one(A + 'Male_Adult_08', 'top', 1), 'm09': one(A + 'Male_Adult_09'), 'm10': one(A + 'Male_Adult_10', 'top', 1), 'm11': one(A + 'Male_Adult_11', '', 1), 'm12': one(A + 'Male_Adult_12', '', 1),
    'm13': one(A + 'Male_Adult_13', '', 1), 'm14': one(A + 'Male_Adult_14', 'top', 1), 'm16': one(A + 'Male_Adult_16', 'top', 1), 'm18': one(A + 'Male_Adult_18', 'top'), 'm20': one(A + 'Male_Adult_20', '', 1),
    'plaid': one(P + 'Delivery_Male_01'), 'denim': one(P + 'Wood_Male_01'), 'suit': one(P + 'Business_Male_02'),
    'f01': one(A + 'Female_Adult_01', 'top'), 'f03': one(A + 'Female_Adult_03', 'top'), 'f04': one(A + 'Female_Adult_04'), 'f05': one(A + 'Female_Adult_05', 'top', long=True), 'f07': one(A + 'Female_Adult_07'), 'f08': one(A + 'Female_Adult_08', 'top'),
    'f09': one(A + 'Female_Adult_09'), 'f12': one(A + 'Female_Adult_12'), 'f13': one(A + 'Female_Adult_13', '', 1), 'f14': one(A + 'Female_Adult_14'), 'f15': one(A + 'Female_Adult_15', 'top'), 'f17': one(A + 'Female_Adult_17', 'top'), 'tank': one(P + 'Sports_Female_02', 'top'),
    'girl': one(C + 'Female_Child_01', 'top'), 'boy1': one(C + 'Male_Child_01', 'top', 1), 'boy2': one(C + 'Male_Child_02', 'top', 1),
    # at work
    'shirt': one(P + 'Business_Male_06', 'top', 1), 'tie': one(P + 'Business_Male_07', '', 1),
    'marshal1': one(P + 'Construction_Male_08', 'top legs', only='blue'), 'marshal2': one(P + 'Construction_Male_05', 'top legs', only='blue'), 'marshal3': one(P + 'Construction_Male_07', 'top legs', only='blue'), 'marshal4': one(P + 'Construction_Female_01', 'top legs', only='blue'),
    'medic1': one(P + 'Medical_Male_02', 'top legs', only='blue'), 'medic2': one(P + 'Medical_Female_03', 'top legs', only='blue'), 'fire': one(P + 'Fire_Male_03'), 'guard': one(P + 'Security_Male_01'),
}
