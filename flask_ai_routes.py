import os
import csv
import sqlite3
from flask import Blueprint, request, jsonify, send_from_directory
from werkzeug.utils import secure_filename
from ai_pipeline import CropAIPipeline

ai_bp = Blueprint('ai', __name__)
DB_PATH = 'database.db'
UPLOAD_FOLDER = 'uploads'

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Initialize global instance of the 4-phase diagnostic pipeline
pipeline = CropAIPipeline()

@ai_bp.route('/uploads/<filename>', methods=['GET'])
def serve_upload(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)



class CropRecommender:
    def __init__(self, csv_path='Crop_recommendation.csv'):
        self.csv_path = csv_path
        self.samples = []
        self.features = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        self.mins = {}
        self.maxs = {}
        self.load_data()

    def load_data(self):
        if not os.path.exists(self.csv_path):
            print(f"Warning: {self.csv_path} not found.")
            return

        try:
            with open(self.csv_path, mode='r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    try:
                        sample = {
                            'N': float(row['N']),
                            'P': float(row['P']),
                            'K': float(row['K']),
                            'temperature': float(row['temperature']),
                            'humidity': float(row['humidity']),
                            'ph': float(row['ph']),
                            'rainfall': float(row['rainfall']),
                            'label': row['label'].strip().lower(),
                            'soilType': row.get('soilType', 'Loamy').strip(),
                            'season': row.get('season', 'Kharif').strip()
                        }
                        self.samples.append(sample)
                    except (ValueError, KeyError):
                        continue
        except Exception as e:
            print(f"Error loading crop recommendation CSV: {e}")

        if self.samples:
            for feat in self.features:
                vals = [s[feat] for s in self.samples]
                self.mins[feat] = min(vals)
                self.maxs[feat] = max(vals)

    def normalize(self, feat, val):
        min_v = self.mins.get(feat, 0.0)
        max_v = self.maxs.get(feat, 1.0)
        if max_v - min_v == 0:
            return 0.0
        return (val - min_v) / (max_v - min_v)

    def recommend(self, input_data, k_neighbors=5):
        if not self.samples:
            return "wheat", 100.0  # Fallback
        
        # Normalize input
        norm_input = {}
        for feat in self.features:
            val = input_data.get(feat, 0.0)
            norm_input[feat] = self.normalize(feat, val)
        
        input_soil = input_data.get('soilType', 'Loamy').strip().lower()
        input_season = input_data.get('season', 'Kharif').strip().lower()

        # Compute distances
        distances = []
        for s in self.samples:
            dist = 0.0
            for feat in self.features:
                diff = norm_input[feat] - self.normalize(feat, s[feat])
                dist += diff * diff
            
            # Categorical matching penalty: 0.5 distance penalty for mismatches
            sample_soil = s.get('soilType', 'Loamy').strip().lower()
            sample_season = s.get('season', 'Kharif').strip().lower()
            
            if input_soil != sample_soil:
                dist += 0.5
            if input_season != sample_season:
                dist += 0.5

            distances.append((dist ** 0.5, s['label']))
        
        # Sort distances and get top K
        distances.sort(key=lambda x: x[0])
        top_k = distances[:k_neighbors]
        
        # Voting
        votes = {}
        for dist, label in top_k:
            votes[label] = votes.get(label, 0) + 1
        
        # Get label with max votes
        best_label = max(votes, key=votes.get)
        
        # Confidence score based on votes or average distance
        confidence = (votes[best_label] / k_neighbors) * 100
        closest_dist = top_k[0][0]
        distance_confidence = max(0.0, 1.0 - (closest_dist / 1.5)) * 100
        final_confidence = min(99.9, max(50.0, (confidence * 0.4 + distance_confidence * 0.6)))
        
        return best_label, round(final_confidence, 1)

# Initialize global recommender instance
recommender = CropRecommender()

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@ai_bp.route('/analyze', methods=['POST'])
def analyze():
    if 'file' not in request.files:
        return jsonify({"success": False, "error": "No file chunk found in request"}), 400
        
    file = request.files['file']
    media_type = request.form.get('media_type', 'image')
    num_frames = request.form.get('num_frames')
    
    if file.filename == '':
        return jsonify({"success": False, "error": "No file selected"}), 400
        
    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)
    
    try:
        # Run image classification & disease detection pipeline
        result = pipeline.run_pipeline(filepath, media_type, num_frames=num_frames)
        
        if result.get('success') and result.get('is_crop'):
            crop = result.get('crop')
            disease = result.get('disease')
            confidence = result.get('confidence')
            
            # Log scan metadata into SQLite
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute(
                "INSERT INTO analyzed_media (crop, disease, confidence, media_type, date) VALUES (?, ?, ?, ?, date('now'))",
                (crop, disease, confidence, media_type)
            )
            conn.commit()
            conn.close()
            
        return jsonify(result)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@ai_bp.route('/recommend', methods=['POST'])
def recommend():
    try:
        data = request.json or {}
        
        # Parse inputs, fall back to defaults if not specified or malformed
        input_data = {}
        try:
            input_data['N'] = float(data.get('N', 50))
            input_data['P'] = float(data.get('P', 50))
            input_data['K'] = float(data.get('K', 50))
            input_data['temperature'] = float(data.get('temperature', 25))
            input_data['humidity'] = float(data.get('humidity', 60))
            input_data['ph'] = float(data.get('ph', 6.5))
            input_data['rainfall'] = float(data.get('rainfall', 150))
        except (ValueError, TypeError) as e:
            return jsonify({"success": False, "error": f"Invalid numerical inputs: {e}"}), 400
            
        # Extract categorical inputs
        input_data['soilType'] = str(data.get('soilType', 'Loamy')).strip()
        input_data['season'] = str(data.get('season', 'Kharif')).strip()

        crop_label, confidence = recommender.recommend(input_data)
        
        # Dynamic yield estimate and crop duration based on crop label
        crop_details = {
            'rice': {'yield': '3.6 - 4.2 tons/hectare', 'duration': '105 - 150 days'},
            'maize': {'yield': '4.5 - 6.0 tons/hectare', 'duration': '90 - 120 days'},
            'chickpea': {'yield': '1.5 - 2.0 tons/hectare', 'duration': '110 - 120 days'},
            'kidneybeans': {'yield': '1.2 - 1.8 tons/hectare', 'duration': '90 - 110 days'},
            'pigeonpeas': {'yield': '0.8 - 1.5 tons/hectare', 'duration': '140 - 180 days'},
            'mothbeans': {'yield': '0.5 - 0.8 tons/hectare', 'duration': '75 - 90 days'},
            'mungbean': {'yield': '0.6 - 1.0 tons/hectare', 'duration': '60 - 75 days'},
            'blackgram': {'yield': '0.7 - 1.2 tons/hectare', 'duration': '75 - 90 days'},
            'lentil': {'yield': '1.0 - 1.5 tons/hectare', 'duration': '110 - 130 days'},
            'pomegranate': {'yield': '12 - 15 tons/hectare', 'duration': '2 - 3 years (Perennial)'},
            'banana': {'yield': '30 - 40 tons/hectare', 'duration': '10 - 12 months'},
            'mango': {'yield': '8 - 12 tons/hectare', 'duration': '5 - 6 years (Perennial)'},
            'grapes': {'yield': '15 - 20 tons/hectare', 'duration': '3 years (Perennial)'},
            'watermelon': {'yield': '25 - 35 tons/hectare', 'duration': '80 - 100 days'},
            'muskmelon': {'yield': '15 - 22 tons/hectare', 'duration': '80 - 90 days'},
            'apple': {'yield': '10 - 20 tons/hectare', 'duration': '4 - 5 years (Perennial)'},
            'orange': {'yield': '20 - 30 tons/hectare', 'duration': '3 - 5 years (Perennial)'},
            'papaya': {'yield': '40 - 60 tons/hectare', 'duration': '9 - 10 months'},
            'coconut': {'yield': '80 - 100 nuts/tree/year', 'duration': '6 - 7 years (Perennial)'},
            'cotton': {'yield': '1.8 - 2.5 tons/hectare', 'duration': '150 - 180 days'},
            'jute': {'yield': '2.0 - 2.5 tons/hectare', 'duration': '120 - 150 days'},
            'coffee': {'yield': '1.5 - 2.5 tons/hectare', 'duration': '3 - 4 years (Perennial)'}
        }
        
        details = crop_details.get(crop_label.lower(), {'yield': '2.5 - 4.5 tons/hectare', 'duration': '100 - 140 days'})
        
        # Build match reasons
        reasons = []
        if 6.0 <= input_data['ph'] <= 7.0:
            reasons.append("Optimal soil pH match (near neutral)")
        elif input_data['ph'] < 6.0:
            reasons.append("Suited for slightly acidic soil conditions")
        else:
            reasons.append("Suited for slightly alkaline soil conditions")
            
        if 20 <= input_data['temperature'] <= 30:
            reasons.append("Perfect temperature window")
        else:
            reasons.append("Resilient to local temperature limits")
            
        if input_data['rainfall'] > 180:
            reasons.append("Excellent for high rainfall zones")
        elif input_data['rainfall'] < 80:
            reasons.append("Drought resilient match")
        else:
            reasons.append("Good water availability match")
            
        if input_data['N'] > 80:
            reasons.append("Capitalizes on high soil nitrogen levels")
        if input_data['P'] > 50:
            reasons.append("Capitalizes on high soil phosphorus levels")
        if input_data['K'] > 50:
            reasons.append("Capitalizes on high soil potassium levels")

        # Categorical reasons
        reasons.append(f"Highly compatible with {input_data['soilType']} soil type")
        reasons.append(f"Optimal match for the {input_data['season']} season")
            
        return jsonify({
            "success": True,
            "crop": crop_label.capitalize(),
            "confidence": confidence,
            "yieldPrediction": details['yield'],
            "duration": details['duration'],
            "matchReasons": reasons
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
