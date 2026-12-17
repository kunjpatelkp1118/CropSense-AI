import os
import json
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model

def scan_dataset(base_dir):
    image_data = []
    if not os.path.exists(base_dir):
        print(f"[Warning] Directory {base_dir} does not exist.")
        return image_data

    crops = sorted([d for d in os.listdir(base_dir) if os.path.isdir(os.path.join(base_dir, d))])
    for crop in crops:
        crop_path = os.path.join(base_dir, crop)
        diseases = sorted([d for d in os.listdir(crop_path) if os.path.isdir(os.path.join(crop_path, d))])
        for disease in diseases:
            disease_path = os.path.join(crop_path, disease)
            files = [f for f in os.listdir(disease_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
            for file in files:
                image_data.append({
                    'path': os.path.join(disease_path, file),
                    'crop': crop,
                })
    return image_data

def build_dataset(data_list, classes, batch_size=32):
    paths = np.array([item['path'] for item in data_list], dtype=object)
    label_indices = np.array([classes.index(item['crop']) for item in data_list], dtype=np.int32)
    num_classes = len(classes)

    def _decode_resize(path, idx):
        img_bytes = tf.io.read_file(path)
        img = tf.io.decode_image(img_bytes, channels=3, expand_animations=False)
        img.set_shape([None, None, 3])
        img = tf.image.resize(img, (224, 224), method='bilinear')
        img = tf.cast(img, tf.float32) / 255.0
        return img, idx

    ds = tf.data.Dataset.from_tensor_slices((paths, label_indices))
    ds = ds.map(_decode_resize, num_parallel_calls=tf.data.AUTOTUNE)
    return ds.batch(batch_size).prefetch(tf.data.AUTOTUNE)

def main():
    classifier_path = 'crop_classifier.h5'
    mappings_path = 'class_mappings.json'
    train_dir = 'data/training_data'
    output_path = 'class_centroids.json'

    if not os.path.exists(classifier_path):
        print(f"[Error] Trained model '{classifier_path}' not found! Train the model first.")
        return

    if not os.path.exists(mappings_path):
        print(f"[Error] '{mappings_path}' not found!")
        return

    with open(mappings_path, 'r') as f:
        mappings = json.load(f)
    classes = mappings.get('crops')
    if not classes:
        print("[Error] No crop classes found in mappings.")
        return

    print(f"Loading classifier: {classifier_path} ...")
    model = load_model(classifier_path, safe_mode=False)

    print("Identifying embedding feature layer...")
    feature_layer = None
    for layer in model.layers:
        if layer.name == 'feature_bn':
            feature_layer = layer
            break
    if feature_layer is None:
        for layer in reversed(model.layers):
            if 'batchnormalization' in layer.__class__.__name__.lower():
                feature_layer = layer
                break
    if feature_layer is None:
        feature_layer = model.layers[-3]

    print(f"Using layer: {feature_layer.name} ({feature_layer.__class__.__name__})")
    feature_model = tf.keras.models.Model(inputs=model.input, outputs=feature_layer.output)

    print("Scanning training images...")
    train_data = scan_dataset(train_dir)
    print(f"Found {len(train_data)} training images.")
    if not train_data:
        print("[Error] No training data found to compute centroids.")
        return

    # Cap dataset sizes to speed up prediction (1000 items per class is plenty for centroids)
    capped_data = []
    by_class = {}
    for item in train_data:
        by_class.setdefault(item['crop'], []).append(item)
    
    import random
    random.seed(42)
    for c, items in by_class.items():
        capped_data.extend(random.sample(items, min(len(items), 1000)))

    print(f"Extracting features from {len(capped_data)} balanced images...")
    ds = build_dataset(capped_data, classes)
    embeddings = feature_model.predict(ds, verbose=1)

    centroids = {}
    thresholds = {}
    class_embs = {c: [] for c in classes}
    for item, emb in zip(capped_data, embeddings):
        class_embs[item['crop']].append(emb)

    for c in classes:
        embs = np.array(class_embs[c])
        if len(embs) == 0:
            print(f"  [Warning] No samples for class '{c}' to compute centroid.")
            continue
        
        centroid = np.mean(embs, axis=0)
        norm = np.linalg.norm(centroid)
        if norm > 0:
            centroid = centroid / norm
        centroids[c] = centroid.tolist()
        
        norms = np.linalg.norm(embs, axis=1, keepdims=True) + 1e-9
        normalized_embs = embs / norms
        similarities = np.dot(normalized_embs, centroid)
        
        pct = 3 if c != 'others' else 1
        threshold = float(np.percentile(similarities, pct))
        threshold = max(0.55, min(0.95, threshold))
        thresholds[c] = threshold
        print(f"  Class {c:12s} | Centroid computed | threshold: {threshold:.4f}")

    existing_data = {}
    if os.path.exists(output_path):
        try:
            with open(output_path, 'r', encoding='utf-8') as f:
                existing_data = json.load(f)
        except Exception:
            pass

    existing_data['crop'] = {
        'centroids': centroids,
        'thresholds': thresholds
    }

    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(existing_data, f, indent=2)
    print(f"[Centroids] Generated successfully! Saved to '{output_path}'.")

if __name__ == '__main__':
    main()
