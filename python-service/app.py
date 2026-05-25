from flask import Flask, request, jsonify
from flask_cors import CORS
from mechanics_calculator import calculate_composite_properties, MATERIAL_PROPERTIES

app = Flask(__name__)
CORS(app)


@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        matrix = data.get('matrix')
        reinforcement = data.get('reinforcement')
        volume_ratio = data.get('volumeRatio')

        if not all([matrix, reinforcement, volume_ratio is not None]):
            return jsonify({
                'error': 'Missing required parameters: matrix, reinforcement, volumeRatio'
            }), 400

        result = calculate_composite_properties(matrix, reinforcement, volume_ratio)
        return jsonify(result)

    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/materials', methods=['GET'])
def get_materials():
    return jsonify({
        'matrices': {
            'resin': MATERIAL_PROPERTIES['resin']['name'],
            'cement': MATERIAL_PROPERTIES['cement']['name']
        },
        'reinforcements': {
            'carbon_fiber': MATERIAL_PROPERTIES['carbon_fiber']['name'],
            'glass_fiber': MATERIAL_PROPERTIES['glass_fiber']['name']
        }
    })


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
