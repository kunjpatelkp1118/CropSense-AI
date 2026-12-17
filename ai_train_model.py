"""
CropSense AI — CPU-optimized training with robust pause/resume.

HOW TO USE:
  First run (fresh start):
      RESUME_TRAINING = False
      FORCE_RETRAIN   = True
      python ai_train_model.py

  After Ctrl+C or crash (resume):
      RESUME_TRAINING = True
      FORCE_RETRAIN   = False   ← IMPORTANT: change this to False when resuming
      python ai_train_model.py

PAUSE SAFETY:
  - Ctrl+C finishes the current epoch, saves checkpoint, then stops cleanly.
  - Every epoch is saved automatically — you never lose more than 1 epoch.
  - Run the same command again to resume from exactly where you stopped.
"""

import os
import gc
import json
import random
import signal
import numpy as np
import tensorflow as tf
import sklearn.covariance
from tensorflow.keras import layers, models
from tensorflow.keras.callbacks import (
    EarlyStopping,
    ReduceLROnPlateau,
    ModelCheckpoint,
    Callback,
)

# ══════════════════════════════════════════════════════════════════════════════
#  USER SETTINGS  ←  only edit this section
# ══════════════════════════════════════════════════════════════════════════════

# --- Resume control ---
# Fresh start:  RESUME_TRAINING=False, FORCE_RETRAIN=True
# After pause:  RESUME_TRAINING=True,  FORCE_RETRAIN=False
RESUME_TRAINING = True
FORCE_RETRAIN   = False

# --- Paths ---
TRAIN_DIR        = 'data/training_data'
TEST_DIR         = 'data/testing_data'
CHECKPOINT_ROOT  = 'checkpoints'
THRESHOLDS_PATH  = 'inference_thresholds.json'

# --- Model & image ---
BACKBONE   = 'mobilenetv2'   # CPU BEST: mobilenetv2 (fastest + lightest)
                             # Other options: efficientnetb0 | resnet50v2
IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32              # Fixed at 32 as requested

# --- Training schedule (CPU-safe) ---
PHASE1_MAX_EPOCHS      = 5    # Head-only training (fast on CPU)
PHASE2_MAX_EPOCHS      = 8    # Fine-tune top layers
PHASE1_LR              = 1e-3
PHASE2_LR              = 1e-5
PHASE1_PATIENCE        = 2    # Early stopping patience
PHASE2_PATIENCE        = 2
FINE_TUNE_LAST_N       = 20   # Reduced from 35 — keeps CPU training feasible
LABEL_SMOOTHING        = 0.05

# --- Subset mode (for quick testing; set False for real training) ---
TRAIN_ON_SUBSET        = False
SUBSET_LIMIT_PER_CLASS = 350

# ══════════════════════════════════════════════════════════════════════════════
#  INTERNALS — do not edit below unless you know what you're doing
# ══════════════════════════════════════════════════════════════════════════════

AUTOTUNE = tf.data.AUTOTUNE
_STOP_REQUESTED = False

# Fixes the folder-name typo in maize training data
DISEASE_LABEL_ALIASES = {
    'maize_Comman_Rust': 'maize_Common_Rust',
}


# ── Signal handler (Ctrl+C) ──────────────────────────────────────────────────
def _request_stop(*_):
    global _STOP_REQUESTED
    _STOP_REQUESTED = True
    print(
        "\n[PAUSE] Ctrl+C received — finishing current epoch, "
        "saving checkpoint, then stopping cleanly..."
    )


signal.signal(signal.SIGINT, _request_stop)
if hasattr(signal, 'SIGTERM'):
    signal.signal(signal.SIGTERM, _request_stop)


# ── GPU / CPU detection ──────────────────────────────────────────────────────
print("Checking hardware...")
gpus = tf.config.list_physical_devices('GPU')
USE_GPU = bool(gpus)
if USE_GPU:
    print(f"  GPU detected: {gpus}")
    try:
        for gpu in gpus:
            tf.config.experimental.set_memory_growth(gpu, True)
        # Only enable mixed precision on GPU — causes silent errors on CPU
        from tensorflow.keras import mixed_precision
        mixed_precision.set_global_policy('mixed_float16')
        print("  Mixed precision (float16) enabled for GPU.")
    except Exception as e:
        print(f"  GPU setup note: {e}")
else:
    print("  No GPU — running on CPU (float32 only, mixed precision disabled).")
    # Limit TF thread overhead on CPU
    num_cores = os.cpu_count() or 4
    tf.config.threading.set_intra_op_parallelism_threads(num_cores)
    tf.config.threading.set_inter_op_parallelism_threads(2)
    print(f"  CPU threads: intra={num_cores}, inter=2")


# ── Dataset scanning ─────────────────────────────────────────────────────────
def scan_dataset(base_dir):
    """Walk crop/disease folder tree, return list of {path, crop, disease}."""
    image_data = []
    if not os.path.isdir(base_dir):
        print(f"[WARNING] Directory not found: {base_dir}")
        return image_data

    for crop in sorted(os.listdir(base_dir)):
        crop_path = os.path.join(base_dir, crop)
        if not os.path.isdir(crop_path):
            continue
        for disease in sorted(os.listdir(crop_path)):
            disease_path = os.path.join(crop_path, disease)
            if not os.path.isdir(disease_path):
                continue
            for fname in os.listdir(disease_path):
                if fname.lower().endswith(('.jpg', '.jpeg', '.png')):
                    image_data.append({
                        'path':    os.path.join(disease_path, fname),
                        'crop':    crop,
                        'disease': f"{crop}_{disease}",
                    })
    return image_data


def canonical_label(label):
    return DISEASE_LABEL_ALIASES.get(label, label)


def apply_canonical_labels(data_list):
    return [{**item, 'disease': canonical_label(item['disease'])} for item in data_list]


def audit_label_alignment(train_data, test_data):
    train_d = {d['disease'] for d in train_data}
    test_d  = {d['disease'] for d in test_data}
    mismatches = sorted((train_d | test_d) - (train_d & test_d))
    if mismatches:
        print("\n[DATA] Train/test disease folder name mismatches:")
        for name in mismatches:
            print(f"  - {name}  (train={name in train_d}, test={name in test_d})")
        if DISEASE_LABEL_ALIASES:
            print("[DATA] Aliases to apply:", DISEASE_LABEL_ALIASES)
    else:
        print("[DATA] All disease labels aligned between train and test.")
    return mismatches


def build_class_lists(train_data, test_data, key):
    return sorted({item[key] for item in train_data} | {item[key] for item in test_data})


# ── tf.data pipeline ─────────────────────────────────────────────────────────
def _decode_and_resize(path, label_idx):
    raw = tf.io.read_file(path)
    img = tf.io.decode_image(raw, channels=3, expand_animations=False)
    img.set_shape([None, None, 3])
    img = tf.image.resize(img, IMAGE_SIZE, method='bilinear')
    img = tf.cast(img, tf.float32) / 255.0
    return img, label_idx


def _augment(img, label_idx):
    img = tf.image.random_flip_left_right(img)
    img = tf.image.random_flip_up_down(img)
    img = tf.image.rot90(img, k=tf.random.uniform([], 0, 4, dtype=tf.int32))
    img = tf.image.random_brightness(img, 0.10)
    img = tf.image.random_contrast(img, 0.90, 1.10)
    img = tf.clip_by_value(img, 0.0, 1.0)
    return img, label_idx


def build_tf_dataset(data_list, classes, class_key, batch_size, training=False):
    paths  = np.array([d['path'] for d in data_list], dtype=object)
    labels = np.array([classes.index(d[class_key]) for d in data_list], dtype=np.int32)
    n_cls  = len(classes)

    ds = tf.data.Dataset.from_tensor_slices((paths, labels))
    if training:
        ds = ds.shuffle(min(len(paths), 8000), reshuffle_each_iteration=True)

    ds = ds.map(_decode_and_resize, num_parallel_calls=AUTOTUNE)
    if training:
        ds = ds.map(_augment, num_parallel_calls=AUTOTUNE)

    ds = ds.map(
        lambda img, idx: (img, tf.one_hot(idx, n_cls)),
        num_parallel_calls=AUTOTUNE,
    )

    # CPU memory safety: limit prefetch buffer
    prefetch_buf = 2 if not USE_GPU else AUTOTUNE
    return ds.batch(batch_size).prefetch(prefetch_buf)


# ── Model builder ─────────────────────────────────────────────────────────────
def build_model(num_classes):
    """
    Backbone selection:
      mobilenetv2   — fastest on CPU, good accuracy       ← RECOMMENDED
      efficientnetb0 — slightly better accuracy, slower
      resnet50v2    — highest accuracy, slowest on CPU
    """
    inp = layers.Input(shape=(*IMAGE_SIZE, 3))

    if BACKBONE == 'efficientnetb0':
        x = layers.Rescaling(255.0)(inp)
        x = layers.Lambda(
            lambda t: tf.keras.applications.efficientnet.preprocess_input(t),
            name='effnet_preprocess',
        )(x)
        base = tf.keras.applications.EfficientNetB0(
            input_shape=(*IMAGE_SIZE, 3), include_top=False, weights='imagenet',
        )
    elif BACKBONE == 'resnet50v2':
        x = layers.Rescaling(scale=2.0, offset=-1.0)(inp)
        base = tf.keras.applications.ResNet50V2(
            input_shape=(*IMAGE_SIZE, 3), include_top=False, weights='imagenet',
        )
    else:  # mobilenetv2 (default)
        x = layers.Rescaling(scale=2.0, offset=-1.0)(inp)
        base = tf.keras.applications.MobileNetV2(
            input_shape=(*IMAGE_SIZE, 3), include_top=False, weights='imagenet',
        )

    x = base(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dropout(0.35)(x)
    x = layers.Dense(256, activation='relu', name='feature_dense',
                     kernel_regularizer=tf.keras.regularizers.l2(1e-4))(x)
    x = layers.BatchNormalization(name='feature_bn')(x)
    x = layers.Dropout(0.30)(x)
    out = layers.Dense(num_classes, activation='softmax', dtype='float32')(x)

    return models.Model(inp, out), base


def _find_backbone(model):
    """Locate the backbone sub-model inside the compiled model."""
    tags = ('mobilenet', 'efficientnet', 'resnet')
    for layer in model.layers:
        if hasattr(layer, 'layers') and any(t in layer.name.lower() for t in tags):
            return layer
    for layer in model.layers:
        if hasattr(layer, 'layers'):
            return layer
    return None


def _make_optimizer(lr):
    opt = tf.keras.optimizers.Adam(learning_rate=lr)
    if USE_GPU:
        opt = tf.keras.mixed_precision.LossScaleOptimizer(opt)
    return opt


def _unfreeze_top_n(base_model, n):
    base_model.trainable = True
    for layer in base_model.layers[:-n]:
        layer.trainable = False
    trainable = sum(1 for l in base_model.layers if l.trainable)
    print(f"  Fine-tuning {trainable}/{len(base_model.layers)} backbone layers.")


# ── Checkpoint helpers ────────────────────────────────────────────────────────
def _ckpt_dir(key):
    p = os.path.join(CHECKPOINT_ROOT, key)
    os.makedirs(p, exist_ok=True)
    return p


def _state_path(key):
    return os.path.join(_ckpt_dir(key), 'training_state.json')


def _load_state(key):
    p = _state_path(key)
    if RESUME_TRAINING and os.path.exists(p):
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    return None


def _save_state(key, state):
    with open(_state_path(key), 'w', encoding='utf-8') as f:
        json.dump(state, f, indent=2)


# ── Pause/resume callback ─────────────────────────────────────────────────────
class SaveAndPauseCallback(Callback):
    """
    After every epoch:
      1. Saves latest.keras
      2. Writes training_state.json
      3. If Ctrl+C was pressed → stops training cleanly
    """

    def __init__(self, key, phase, class_key, classes):
        super().__init__()
        self.key       = key
        self.phase     = phase
        self.class_key = class_key
        self.classes   = classes
        self.ckpt_dir  = _ckpt_dir(key)

    def on_epoch_end(self, epoch, logs=None):
        logs = logs or {}
        latest = os.path.join(self.ckpt_dir, 'latest.keras')
        self.model.save(latest)

        _save_state(self.key, {
            'model_key':       self.key,
            'class_key':       self.class_key,
            'classes':         self.classes,
            'phase':           self.phase,
            'epoch_in_phase':  epoch + 1,
            'phase1_done':     self.phase >= 2,
            'completed':       False,
            'val_accuracy':    float(logs.get('val_accuracy', 0)),
            'val_loss':        float(logs.get('val_loss', 999)),
        })

        val_acc  = logs.get('val_accuracy', 0)
        val_loss = logs.get('val_loss', 0)
        print(
            f"  [CKPT] Phase {self.phase} | Epoch {epoch+1} saved "
            f"— val_acc={val_acc:.4f}  val_loss={val_loss:.4f}"
        )

        if _STOP_REQUESTED:
            print(f"  [PAUSE] Saved: {latest}")
            print(f"  [PAUSE] State: {_state_path(self.key)}")
            print("  [PAUSE] To resume: set RESUME_TRAINING=True, "
                  "FORCE_RETRAIN=False, then run again.")
            self.model.stop_training = True


# ── Threshold calibration ─────────────────────────────────────────────────────
def _entropy(p):
    p = np.clip(p, 1e-9, 1.0)
    return float(-np.sum(p * np.log(p)))


def calibrate_thresholds(model, val_ds, num_classes):
    print("  Calibrating inference rejection thresholds...")
    max_confs, margins, entropies, correct_confs = [], [], [], []

    for batch_x, batch_y in val_ds:
        preds  = model.predict(batch_x, verbose=0)
        labels = np.argmax(batch_y.numpy(), axis=1)
        for i, prob in enumerate(preds):
            prob = np.asarray(prob, dtype=np.float64)
            sp   = np.sort(prob)[::-1]
            mc   = float(sp[0])
            mg   = float(sp[0] - sp[1]) if len(sp) > 1 else mc
            max_confs.append(mc)
            margins.append(mg)
            entropies.append(_entropy(prob))
            if int(np.argmax(prob)) == int(labels[i]):
                correct_confs.append(mc)

    if not correct_confs:
        correct_confs = max_confs

    min_conf = float(np.percentile(correct_confs, 8))
    min_conf = max(0.50, min(0.90, min_conf))

    max_ent  = float(np.percentile(entropies, 92))
    max_ent  = min(max_ent, np.log(num_classes) * 0.85)

    min_mg   = float(np.percentile(margins, 10))
    min_mg   = max(0.06, min(0.45, min_mg))

    result = {
        'min_confidence':            round(min_conf, 4),
        'max_entropy':               round(max_ent,  4),
        'min_margin':                round(min_mg,   4),
        'val_samples':               len(max_confs),
        'median_confidence_correct': round(float(np.median(correct_confs)), 4),
    }
    print(f"  Thresholds: {result}")
    return result


# ── Centroid computation for OOD rejection ────────────────────────────────────
def compute_and_save_centroids(model, data_list, classes, class_key, output_path='class_centroids.json'):
    """
    Extracts high-dimensional embeddings for crop classes and computes class-specific
    centroids and similarity thresholds for out-of-distribution (OOD) rejection.
    """
    print(f"\n[Centroids] Extracting feature embeddings for {class_key} classes...")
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

    try:
        feature_model = models.Model(inputs=model.input, outputs=feature_layer.output)
    except Exception as e:
        print(f"  [Warning] Could not construct feature model: {e}")
        return

    # Prepare dataset
    ds = build_tf_dataset(data_list, classes, class_key, batch_size=BATCH_SIZE, training=False)
    
    # Extract features
    embeddings = feature_model.predict(ds, verbose=1)
    
    # Calculate centroids and cosine similarities
    centroids = {}
    thresholds = {}
    
    # Group embeddings by class
    class_embs = {c: [] for c in classes}
    for item, emb in zip(data_list, embeddings):
        class_embs[item[class_key]].append(emb)
        
    for c in classes:
        embs = np.array(class_embs[c])
        if len(embs) == 0:
            print(f"  [Warning] No samples for class '{c}' to compute centroid.")
            continue
        
        # Centroid is the mean of all embeddings for this class
        centroid = np.mean(embs, axis=0)
        norm = np.linalg.norm(centroid)
        if norm > 0:
            centroid = centroid / norm
        centroids[c] = centroid.tolist()
        
        # Calculate cosine similarities for all members of this class
        norms = np.linalg.norm(embs, axis=1, keepdims=True) + 1e-9
        normalized_embs = embs / norms
        similarities = np.dot(normalized_embs, centroid)
        
        # Compute threshold based on percentile (3rd percentile)
        pct = 3 if c != 'others' else 1
        threshold = float(np.percentile(similarities, pct))
        # Clamp to a reasonable range [0.55, 0.95] to prevent noise or extreme values
        threshold = max(0.55, min(0.95, threshold))
        thresholds[c] = threshold
        print(f"  Class {c:12s} | Centroid computed | 3rd-pct Similarity threshold: {threshold:.4f}")
        
    # Read existing centroids file if it exists, to merge or update
    existing_data = {}
    if os.path.exists(output_path):
        try:
            with open(output_path, 'r', encoding='utf-8') as f:
                existing_data = json.load(f)
        except Exception:
            pass
            
    existing_data[class_key] = {
        'centroids': centroids,
        'thresholds': thresholds
    }
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(existing_data, f, indent=2)
    print(f"[Centroids] Successfully saved centroids and thresholds to {output_path}\n")


# ── Mahalanobis validator computation for OOD rejection ────────────────────────
def compute_and_save_mahalanobis_validators(model, data_list, classes, class_key, output_path='crop_validators.npz'):
    """
    Extracts GlobalAveragePooling2D feature vectors for crop classes and computes class-specific
    mean vectors, inverse covariance matrices (using Ledoit-Wolf), and Mahalanobis distance thresholds.
    """
    print(f"\n[Mahalanobis] Fitting distance distributions for {class_key} classes...")
    feature_layer = None
    for layer in model.layers:
        if 'globalaveragepooling2d' in layer.__class__.__name__.lower():
            feature_layer = layer
            break
    if feature_layer is None:
        feature_layer = model.layers[4] # fallback

    try:
        feature_model = models.Model(inputs=model.input, outputs=feature_layer.output)
        print(f"  Using feature layer: {feature_layer.name}")
    except Exception as e:
        print(f"  [Warning] Could not construct feature extractor model: {e}")
        return

    # Filter to actual crop classes (skip background/others for covariance matrix)
    target_crops = [c for c in classes if c != 'others']
    save_data = {}

    for c in target_crops:
        crop_items = [item for item in data_list if item[class_key] == c]
        if not crop_items:
            print(f"  [Warning] No training samples for crop '{c}'. Skipping Mahalanobis fit.")
            continue

        print(f"  Extracting feature vectors for crop '{c}' ({len(crop_items)} images)...")
        # Build non-shuffled dataset
        ds = build_tf_dataset(crop_items, classes, class_key, batch_size=BATCH_SIZE, training=False)
        crop_features = feature_model.predict(ds, verbose=0)

        # Fit covariance matrix using Ledoit-Wolf estimator
        try:
            print(f"  Fitting Ledoit-Wolf covariance for crop '{c}'...")
            lw = sklearn.covariance.LedoitWolf().fit(crop_features)
            mean = lw.location_
            inv_cov = lw.precision_

            # Calculate Mahalanobis distance of all training items for threshold calibration
            diffs = crop_features - mean
            distances = np.sqrt(np.einsum("ni,ij,nj->n", diffs, inv_cov, diffs))
            
            # Auto-calibrate threshold at 98th percentile with a 1.3x safety buffer for test set variance
            auto_threshold = float(np.percentile(distances, 98)) * 1.3
            # Clamp to a safe baseline range [15.0, 55.0] to prevent extreme outlier distributions
            auto_threshold = max(15.0, min(55.0, auto_threshold))

            save_data[f"{c}_mean"] = mean
            save_data[f"{c}_inv_cov"] = inv_cov
            save_data[f"{c}_threshold"] = np.array([auto_threshold])

            print(f"    - Class {c:12s} | Mean: shape {mean.shape} | Inverse Cov: shape {inv_cov.shape}")
            print(f"    - Distances: Min={distances.min():.2f}, Median={np.median(distances):.2f}, Threshold (98th%): {auto_threshold:.2f}")
        except Exception as e:
            print(f"  [Error] Failed to fit Mahalanobis estimator for crop '{c}': {e}")

    if save_data:
        np.savez(output_path, **save_data)
        print(f"[Mahalanobis] Successfully saved validators to {output_path}\n")


# ── Core training function ────────────────────────────────────────────────────
def train_model(train_data, test_data, classes, class_key, save_path):
    """
    Two-phase training:
      Phase 1 — backbone frozen,  only head trains  (fast)
      Phase 2 — top N layers unfrozen, fine-tune    (slower but accurate)
    Fully resumable from any epoch in either phase.
    """
    global _STOP_REQUESTED

    key = class_key  # 'crop' or 'disease'
    print(f"\n{'═'*62}")
    print(f"  Model : {class_key.upper()}  ({len(classes)} classes)")
    print(f"  Train : {len(train_data)} images  |  Val: {len(test_data)} images")
    print(f"  Batch : {BATCH_SIZE}  |  Backbone: {BACKBONE}")
    print(f"{'═'*62}")

    train_ds = build_tf_dataset(train_data, classes, class_key, BATCH_SIZE, training=True)
    val_ds   = build_tf_dataset(test_data,  classes, class_key, BATCH_SIZE, training=False)

    ckpt_dir  = _ckpt_dir(key)
    best_path = os.path.join(ckpt_dir, 'best.keras')
    latest    = os.path.join(ckpt_dir, 'latest.keras')
    state     = _load_state(key)

    # ── Decide whether to skip / resume / restart ───────────────────────────
    if state and state.get('completed') and not FORCE_RETRAIN:
        # Check if class list changed since last run
        saved_cls = sorted(state.get('classes', []))
        if saved_cls == sorted(classes) and os.path.exists(save_path):
            print(f"  [SKIP] {class_key} already complete. Loading for calibration...")
            m = tf.keras.models.load_model(save_path, safe_mode=False)
            return calibrate_thresholds(m, val_ds, len(classes))
        else:
            print(f"  [RETRAIN] Class list changed or save file missing — retraining.")
            state = None

    if FORCE_RETRAIN and state and state.get('completed'):
        print(f"  [RETRAIN] FORCE_RETRAIN=True — starting fresh.")
        state = None

    # ── Load or build model ──────────────────────────────────────────────────
    model = None
    base  = None

    if RESUME_TRAINING and state and not state.get('completed') and os.path.exists(latest):
        try:
            print(f"  [RESUME] Loading {latest}  (phase={state.get('phase')}, "
                  f"epoch={state.get('epoch_in_phase')})")
            model = tf.keras.models.load_model(latest, safe_mode=False)
            base  = _find_backbone(model)
            # Validate: class count must match
            if model.outputs[0].shape[-1] != len(classes):
                print(f"  [WARNING] Class count mismatch in checkpoint "
                      f"({model.outputs[0].shape[-1]} saved vs {len(classes)} now). "
                      f"Rebuilding from scratch.")
                model = None
                base  = None
                state = None
        except Exception as e:
            print(f"  [WARNING] Could not load checkpoint: {e}. Rebuilding.")
            model = None
            base  = None
            state = None

    if model is None:
        print("  Building new model...")
        model, base = build_model(len(classes))
        state = None   # fresh state

    loss_fn = tf.keras.losses.CategoricalCrossentropy(label_smoothing=LABEL_SMOOTHING)

    # Resume bookkeeping
    start_phase = 1
    ep_p1 = 0
    ep_p2 = 0
    if state:
        if state.get('phase1_done') or state.get('phase', 1) == 2:
            start_phase = 2
            ep_p2 = state.get('epoch_in_phase', 0)
        else:
            start_phase = 1
            ep_p1 = state.get('epoch_in_phase', 0)

    save_cb = SaveAndPauseCallback(key, phase=1, class_key=class_key, classes=classes)
    best_cb = ModelCheckpoint(
        best_path, monitor='val_accuracy', save_best_only=True, mode='max', verbose=0,
    )

    # ── Phase 1: frozen backbone ─────────────────────────────────────────────
    if start_phase == 1 and not _STOP_REQUESTED:
        print(f"\n  ── Phase 1: Head training (backbone frozen) ──")
        if base is not None:
            base.trainable = False

        model.compile(
            optimizer=_make_optimizer(PHASE1_LR),
            loss=loss_fn,
            metrics=['accuracy'],
        )

        save_cb.phase = 1
        max_ep = 2 if TRAIN_ON_SUBSET else PHASE1_MAX_EPOCHS
        print(f"  Starting from epoch {ep_p1+1} / {max_ep}")

        model.fit(
            train_ds,
            validation_data=val_ds,
            epochs=max_ep,
            initial_epoch=ep_p1,
            callbacks=[
                save_cb,
                best_cb,
                EarlyStopping(
                    monitor='val_loss', patience=PHASE1_PATIENCE,
                    restore_best_weights=True, verbose=1,
                ),
                ReduceLROnPlateau(
                    monitor='val_loss', factor=0.5, patience=2,
                    min_lr=1e-6, verbose=1,
                ),
            ],
            verbose=1,
        )

        if _STOP_REQUESTED:
            print(f"\n[PAUSED] {class_key} training paused after Phase 1 epoch.")
            return None

        # Mark Phase 1 done
        _save_state(key, {
            'model_key': key, 'class_key': class_key, 'classes': classes,
            'phase': 2, 'phase1_done': True, 'epoch_in_phase': 0, 'completed': False,
        })
        ep_p2 = 0
        gc.collect()  # free memory before Phase 2

    if _STOP_REQUESTED:
        return None

    # ── Phase 2: fine-tune top layers ────────────────────────────────────────
    print(f"\n  ── Phase 2: Fine-tuning top {FINE_TUNE_LAST_N} backbone layers ──")
    if base is None:
        base = _find_backbone(model)

    # Only unfreeze and recompile if we're entering Phase 2 fresh
    # (if resuming mid-Phase-2, the model already has the right trainable state)
    if start_phase <= 1 or (state and state.get('phase', 1) == 1):
        if base is not None:
            _unfreeze_top_n(base, FINE_TUNE_LAST_N)
        model.compile(
            optimizer=_make_optimizer(PHASE2_LR),
            loss=loss_fn,
            metrics=['accuracy'],
        )
    else:
        print("  Resuming Phase 2 with existing optimizer state.")
        # Still need to unfreeze — the loaded model has frozen layers
        if base is not None:
            _unfreeze_top_n(base, FINE_TUNE_LAST_N)
        model.compile(
            optimizer=_make_optimizer(PHASE2_LR),
            loss=loss_fn,
            metrics=['accuracy'],
        )

    save_cb.phase = 2
    max_ep = 3 if TRAIN_ON_SUBSET else PHASE2_MAX_EPOCHS
    print(f"  Starting from epoch {ep_p2+1} / {max_ep}")

    model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=max_ep,
        initial_epoch=ep_p2,
        callbacks=[
            save_cb,
            best_cb,
            EarlyStopping(
                monitor='val_loss', patience=PHASE2_PATIENCE,
                restore_best_weights=True, verbose=1,
            ),
            ReduceLROnPlateau(
                monitor='val_loss', factor=0.3, patience=2,
                min_lr=1e-7, verbose=1,
            ),
        ],
        verbose=1,
    )

    if _STOP_REQUESTED:
        print(f"\n[PAUSED] {class_key} training paused during Phase 2.")
        return None

    # ── Save final model ─────────────────────────────────────────────────────
    if os.path.exists(best_path):
        print(f"  Loading best checkpoint: {best_path}")
        model = tf.keras.models.load_model(best_path, safe_mode=False)

    model.save(save_path)
    _save_state(key, {
        'model_key': key, 'class_key': class_key, 'classes': classes,
        'phase': 2, 'epoch_in_phase': 0, 'completed': True,
    })
    print(f"\n  ✓ Saved final model → {save_path}")

    # Compute and save feature centroids for OOD rejection
    if class_key == 'crop':
        compute_and_save_centroids(model, train_data, classes, class_key)
        compute_and_save_mahalanobis_validators(model, train_data, classes, class_key)

    thr = calibrate_thresholds(model, val_ds, len(classes))
    gc.collect()
    return thr


# ── Subset sampler ─────────────────────────────────────────────────────────────
def sample_subset(data_list, label_key, limit):
    by_class = {}
    for item in data_list:
        by_class.setdefault(item[label_key], []).append(item)
    out = []
    for items in by_class.values():
        out.extend(random.sample(items, min(len(items), limit)))
    return out


# ── Main ──────────────────────────────────────────────────────────────────────
def main():
    global _STOP_REQUESTED

    print("\n" + "═"*62)
    print("  CropSense AI — Training Pipeline")
    print("═"*62)
    print(f"  RESUME_TRAINING : {RESUME_TRAINING}")
    print(f"  FORCE_RETRAIN   : {FORCE_RETRAIN}")
    print(f"  BACKBONE        : {BACKBONE}")
    print(f"  BATCH_SIZE      : {BATCH_SIZE}")
    print(f"  FULL DATASET    : {not TRAIN_ON_SUBSET}")
    print(f"  Checkpoints     : {CHECKPOINT_ROOT}/crop/  and  {CHECKPOINT_ROOT}/disease/")
    print(f"\n  Pause anytime with Ctrl+C — progress is saved every epoch.")
    print(f"  Resume: set RESUME_TRAINING=True, FORCE_RETRAIN=False, then re-run.")
    print("═"*62 + "\n")

    # ── Scan data ────────────────────────────────────────────────────────────
    print("Scanning datasets...")
    train_data = scan_dataset(TRAIN_DIR)
    test_data  = scan_dataset(TEST_DIR)
    print(f"  Train images : {len(train_data)}")
    print(f"  Test images  : {len(test_data)}")

    if not train_data:
        print(f"\n[ERROR] No images found in {TRAIN_DIR}")
        print("        Expected structure: data/training_data/<crop>/<disease>/*.jpg")
        return

    if not test_data:
        print(f"\n[WARNING] No images found in {TEST_DIR} — cannot validate.")

    # ── Label alignment ──────────────────────────────────────────────────────
    audit_label_alignment(train_data, test_data)
    train_data = apply_canonical_labels(train_data)
    test_data  = apply_canonical_labels(test_data)

    # ── Build class lists ────────────────────────────────────────────────────
    crop_classes    = build_class_lists(train_data, test_data, 'crop')
    disease_classes = build_class_lists(train_data, test_data, 'disease')
    print(f"\n  Crop classes    ({len(crop_classes):2d}): {crop_classes}")
    print(f"  Disease classes ({len(disease_classes):2d}): (unified train+test labels)")

    with open('class_mappings.json', 'w', encoding='utf-8') as f:
        json.dump({'crops': crop_classes, 'diseases': disease_classes}, f, indent=2)
    print("  Saved class_mappings.json")

    # ── Subset sampling (if enabled) ─────────────────────────────────────────
    if TRAIN_ON_SUBSET:
        print(f"\n  [SUBSET MODE] Limiting to {SUBSET_LIMIT_PER_CLASS} images/class.")
        tr = sample_subset(train_data, 'disease', SUBSET_LIMIT_PER_CLASS)
        te = sample_subset(test_data,  'disease', SUBSET_LIMIT_PER_CLASS)
    else:
        tr = train_data
        te = test_data

    steps = int(np.ceil(len(tr) / BATCH_SIZE))
    print(f"\n  ~{steps} steps/epoch  (batch={BATCH_SIZE}, train={len(tr)} images)")

    # ── Load existing thresholds (don't overwrite already-completed models) ──
    thresholds = {}
    if os.path.exists(THRESHOLDS_PATH):
        try:
            with open(THRESHOLDS_PATH, encoding='utf-8') as f:
                thresholds = json.load(f)
            print(f"  Loaded existing thresholds from {THRESHOLDS_PATH}")
        except Exception:
            pass

    def save_thresholds():
        with open(THRESHOLDS_PATH, 'w', encoding='utf-8') as f:
            json.dump(thresholds, f, indent=2)
        print(f"  Saved inference thresholds → {THRESHOLDS_PATH}")

    # ── Train crop classifier ────────────────────────────────────────────────
    print("\n" + "─"*62)
    print("  STEP 1/2 — Crop Classifier")
    print("─"*62)
    crop_thr = train_model(tr, te, crop_classes, 'crop', 'crop_classifier.h5')

    if crop_thr:
        thresholds['crop'] = crop_thr
        save_thresholds()

    if _STOP_REQUESTED:
        print("\n[PAUSED] Set RESUME_TRAINING=True, FORCE_RETRAIN=False and re-run.")
        return

    # ── Train disease detector ────────────────────────────────────────────────
    print("\n" + "─"*62)
    print("  STEP 2/2 — Disease Detector")
    print("─"*62)
    disease_thr = train_model(tr, te, disease_classes, 'disease', 'disease_detector.h5')

    if disease_thr:
        thresholds['disease'] = disease_thr
        save_thresholds()

    if _STOP_REQUESTED:
        print("\n[PAUSED] Set RESUME_TRAINING=True, FORCE_RETRAIN=False and re-run.")
        return

    # ── Done ──────────────────────────────────────────────────────────────────
    print("\n" + "═"*62)
    print("  ✓ TRAINING COMPLETE")
    print("═"*62)
    print(f"  crop_classifier.h5   — {len(crop_classes)} crop classes")
    print(f"  disease_detector.h5  — {len(disease_classes)} disease classes")
    print(f"  class_mappings.json  — label indices")
    print(f"  {THRESHOLDS_PATH}  — inference rejection thresholds")
    print("═"*62 + "\n")


if __name__ == '__main__':
    main()