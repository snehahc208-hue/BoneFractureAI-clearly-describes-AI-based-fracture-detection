from flask import Flask, jsonify, request
from flask_cors import CORS, cross_origin
from model import fracture_detection

# Initating Flask API with CORS (CORS allows localhost communication)
app = Flask(__name__)
cors = CORS(app)
app.config['CORS_HEADERS'] = 'Content-Type'

# Main API route for fracture prediction with CV Detectron2 Model
# Uses saved model connection from /fracture_detection.py
@app.route("/fracture_model", methods=['POST'])
@cross_origin()
def fracture_model():
    data = request.get_json()
    if not isinstance(data, dict) or 'imgdata' not in data:
        return jsonify({'error': 'Request JSON must include imgdata.'}), 400

    try:
        return jsonify(fracture_detection(data))
    except ValueError as error:
        return jsonify({'error': str(error)}), 400

if __name__ == '__main__':
    app.run(debug=False, host='127.0.0.1', port=5000)
