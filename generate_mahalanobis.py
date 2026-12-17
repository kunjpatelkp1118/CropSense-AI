import os
import json
import numpy as np
import tensorflow as tf
import sklearn.covariance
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
    output_path = 'crop_validators.npz'

    if not os.path.exists(classifier_path):
        print(f"[Error] Trained model '{classifier_path}' not found! Train the model first.")
        return

    if not os.path.exists(mappings_path):
        print(f"[Error] Mappings file '{mappings_path}' not found!")
        return

    with open(mappings_path, 'r') as f:
        mappings = json.load(f)
    classes = mappings.get('crops', [])
    if not classes:
        print("[Error] No crop classes found in mappings.")
        return

    print(f"Loading classifier model: {classifier_path} ...")
    model = load_model(classifier_path, safe_mode=False)

    print("Identifying GlobalAveragePooling2D feature layer...")
    feature_layer = None
    for layer in model.layers:
        if 'globalaveragepooling2d' in layer.__class__.__name__.lower():
            feature_layer = layer
            break
    if feature_layer is None:
        feature_layer = model.layers[4] # fallback

    print(f"Using feature layer: {feature_layer.name} ({feature_layer.__class__.__name__})")
    feature_model = tf.keras.models.Model(inputs=model.input, outputs=feature_layer.output)

    print("Scanning training images...")
    train_data = scan_dataset(train_dir)
    print(f"Found {len(train_data)} training images.")
    if not train_data:
        print("[Error] No training data found to compute Mahalanobis validators.")
        return

    # Cap training items to speed up extraction (1000 per class is plenty for covariance fit)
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

    target_crops = [c for c in classes if c != 'others']
    save_data = {}
    
    class_embs = {c: [] for c in classes}
    for item, emb in zip(capped_data, embeddings):
        class_embs[item['crop']].append(emb)

    for c in target_crops:
        embs = np.array(class_embs[c])
        if len(embs) == 0:
            print(f"  [Warning] No samples for class '{c}' to compute covariance.")
            continue
        
        print(f"  Fitting Ledoit-Wolf covariance for class '{c}'...")
        try:
            lw = sklearn.covariance.LedoitWolf().fit(embs)
            mean = lw.location_
            inv_cov = lw.precision_
            
            # Compute distances of training members
            diffs = embs - mean
            distances = np.sqrt(np.einsum("ni,ij,nj->n", diffs, inv_cov, diffs))
            
            # 98th percentile auto-calibrated threshold with 1.3x safety buffer to account for test set variance
            auto_threshold = float(np.percentile(distances, 98)) * 1.3
            auto_threshold = max(15.0, min(55.0, auto_threshold))
            
            save_data[f"{c}_mean"] = mean
            save_data[f"{c}_inv_cov"] = inv_cov
            save_data[f"{c}_threshold"] = np.array([auto_threshold])
            
            print(f"    - Class {c:12s} | Mean: {mean.shape} | InvCov: {inv_cov.shape}")
            print(f"    - Distances: Min={distances.min():.2f}, Median={np.median(distances):.2f}, Threshold (98th%): {auto_threshold:.2f}")
        except Exception as e:
            print(f"  [Error] Failed to fit Mahalanobis for crop '{c}': {e}")

    if save_data:
        np.savez(output_path, **save_data)
        print(f"\n[Mahalanobis] Generated successfully! Saved to '{output_path}'.")

if __name__ == '__main__':
    main()
