MATERIAL_PROPERTIES = {
    'resin': {
        'name': '树脂',
        'elastic_modulus': 3.5,
        'tensile_strength': 80,
        'color': '#8B4513'
    },
    'cement': {
        'name': '水泥',
        'elastic_modulus': 20.0,
        'tensile_strength': 5,
        'color': '#808080'
    },
    'carbon_fiber': {
        'name': '碳纤维',
        'elastic_modulus': 230.0,
        'tensile_strength': 3500,
        'color': '#1a1a1a'
    },
    'glass_fiber': {
        'name': '玻璃纤维',
        'elastic_modulus': 70.0,
        'tensile_strength': 2000,
        'color': '#e6e6e6'
    }
}


def calculate_composite_properties(matrix, reinforcement, volume_ratio):
    if matrix not in MATERIAL_PROPERTIES:
        raise ValueError(f'Invalid matrix material: {matrix}')
    if reinforcement not in MATERIAL_PROPERTIES:
        raise ValueError(f'Invalid reinforcement material: {reinforcement}')
    if not (0 <= volume_ratio <= 100):
        raise ValueError('Volume ratio must be between 0 and 100')

    matrix_props = MATERIAL_PROPERTIES[matrix]
    reinforcement_props = MATERIAL_PROPERTIES[reinforcement]

    v_reinforcement = volume_ratio / 100.0
    v_matrix = 1.0 - v_reinforcement

    elastic_modulus = (v_matrix * matrix_props['elastic_modulus'] +
                       v_reinforcement * reinforcement_props['elastic_modulus'])

    tensile_strength = (v_matrix * matrix_props['tensile_strength'] +
                        v_reinforcement * reinforcement_props['tensile_strength'])

    return {
        'tensileStrength': round(tensile_strength, 2),
        'elasticModulus': round(elastic_modulus, 2),
        'matrixVolume': round(v_matrix * 100, 2),
        'reinforcementVolume': round(v_reinforcement * 100, 2),
        'matrixName': matrix_props['name'],
        'reinforcementName': reinforcement_props['name'],
        'matrixColor': matrix_props['color'],
        'reinforcementColor': reinforcement_props['color']
    }
