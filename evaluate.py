import os
import json
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model

# Import scanner and generator helpers from the training script
try:
    from ai_train_model import scan_dataset, CropDataGenerator, TEST_DIR, IMAGE_SIZE, BATCH_SIZE
except ImportError:
    # Fail-safe local definitions in case training script is renamed
    TEST_DIR = 'data/testing_data'
    IMAGE_SIZE = (224, 224)
    BATCH_SIZE = 32
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    
    def scan_dataset(base_dir):
        image_data = []
        if not os.path.exists(base_dir):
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
                        'disease': f"{crop}_{disease}"
                    })
        return image_data

    class CropDataGenerator(tf.keras.utils.Sequence):
        def __init__(self, data_list, classes, class_type='crop', batch_size=32, augment=False, shuffle=True):
            self.data_list = data_list
            self.classes = classes
            self.class_type = class_type
            self.batch_size = batch_size
            self.augment = augment
            self.shuffle = shuffle
            self.indexes = np.arange(len(self.data_list))
            self.datagen = ImageDataGenerator(
                rotation_range=25,
                width_shift_range=0.15,
                height_shift_range=0.15,
                shear_range=0.15,
                zoom_range=0.15,
                horizontal_flip=True,
                vertical_flip=True,
                fill_mode='nearest'
            )
            self.on_epoch_end()

        def __len__(self):
            return int(np.ceil(len(self.data_list) / self.batch_size))

        def on_epoch_end(self):
            if self.shuffle:
                np.random.shuffle(self.indexes)

        def __getitem__(self, index):
            batch_indexes = self.indexes[index*self.batch_size:(index+1)*self.batch_size]
            batch_items = [self.data_list[i] for i in batch_indexes]
            
            X = np.empty((len(batch_items), *IMAGE_SIZE, 3), dtype=np.float32)
            y = np.empty((len(batch_items), len(self.classes)), dtype=np.float32)
            
            for i, item in enumerate(batch_items):
                try:
                    img = tf.keras.preprocessing.image.load_img(item['path'], target_size=IMAGE_SIZE)
                    img_arr = tf.keras.preprocessing.image.img_to_array(img) / 255.0
                    if self.augment:
                        img_arr = self.datagen.random_transform(img_arr)
                    X[i] = img_arr
                    label_val = item[self.class_type]
                    label_idx = self.classes.index(label_val)
                    one_hot = tf.keras.utils.to_categorical(label_idx, num_classes=len(self.classes))
                    y[i] = one_hot
                except Exception as e:
                    X[i] = np.zeros((*IMAGE_SIZE, 3))
                    y[i] = tf.keras.utils.to_categorical(0, num_classes=len(self.classes))
            return X, y

def print_separator(title=""):
    width = 65
    if title:
        padding = (width - len(title) - 2) // 2
        print("\n" + "=" * padding + f" {title} " + "=" * (width - padding - len(title) - 2))
    else:
        print("=" * width)

def run_evaluation():
    print_separator("CropSense AI Model Evaluator")
    
    # 1. Check mapping mappings and files existence
    if not os.path.exists('class_mappings.json'):
        print("[ERROR] 'class_mappings.json' not found. Please run the model training first.")
        return
        
    with open('class_mappings.json', 'r') as f:
        mappings = json.load(f)
    crop_classes = mappings.get('crops', [])
    disease_classes = mappings.get('diseases', [])
    
    classifier_path = 'crop_classifier.h5'
    detector_path = 'disease_detector.h5'
    
    if not os.path.exists(classifier_path) or not os.path.exists(detector_path):
        print("[ERROR] Trained model files (.h5) not found in directory. Run 'python ai_train_model.py' first.")
        return
        
    # 2. Scan testing dataset
    print(f"Scanning testing dataset from directory '{TEST_DIR}'...")
    test_data = scan_dataset(TEST_DIR)
    print(f"Total testing image files scanned: {len(test_data)}")
    
    if not test_data:
        print("[ERROR] No testing data found. Verify your 'data/testing_data' folder contents.")
        return

    # 3. Load deep learning models
    print("Loading models...")
    classifier_model = load_model(classifier_path, safe_mode=False)
    detector_model = load_model(detector_path, safe_mode=False)
    print("Models loaded successfully.")

    # 4. Evaluate Crop Classifier
    print_separator("Evaluating Crop Classifier Model")
    val_gen_crop = CropDataGenerator(test_data, crop_classes, class_type='crop', batch_size=BATCH_SIZE, augment=False, shuffle=False)
    
    crop_preds_raw = classifier_model.predict(val_gen_crop)
    crop_preds_idx = np.argmax(crop_preds_raw, axis=1)
    
    # Fetch original true labels
    crop_trues_idx = []
    for item in test_data:
        crop_trues_idx.append(crop_classes.index(item['crop']))
    crop_trues_idx = np.array(crop_trues_idx)

    # Compute crop accuracy
    crop_accuracy = np.mean(crop_preds_idx == crop_trues_idx) * 100
    print(f"\nOverall Crop Classification Accuracy: {crop_accuracy:.2f}%")
    
    # Print per-class metrics
    print("\nPer-Class Crop Detection Breakdown:")
    print(f"{'Crop Class':<25} | {'True Samples':<12} | {'Correct':<12} | {'Accuracy':<10}")
    print("-" * 65)
    for idx, crop in enumerate(crop_classes):
        mask = (crop_trues_idx == idx)
        total = np.sum(mask)
        correct = np.sum((crop_preds_idx == idx) & mask)
        acc = (correct / total * 100) if total > 0 else 0.0
        print(f"{crop:<25} | {total:<12} | {correct:<12} | {acc:.2f}%")

    # 5. Evaluate Disease Detector
    print_separator("Evaluating Disease Detector Model")
    val_gen_dis = CropDataGenerator(test_data, disease_classes, class_type='disease', batch_size=BATCH_SIZE, augment=False, shuffle=False)
    
    dis_preds_raw = detector_model.predict(val_gen_dis)
    dis_preds_idx = np.argmax(dis_preds_raw, axis=1)
    
    dis_trues_idx = []
    for item in test_data:
        dis_trues_idx.append(disease_classes.index(item['disease']))
    dis_trues_idx = np.array(dis_trues_idx)

    # Compute disease accuracy
    dis_accuracy = np.mean(dis_preds_idx == dis_trues_idx) * 100
    print(f"\nOverall Disease Detection Accuracy: {dis_accuracy:.2f}%")
    
    # Print top class breakdown or standard classification metrics
    # Try importing scikit-learn for standard precision/recall if available
    try:
        from sklearn.metrics import classification_report
        print("\nScikit-learn detected. Printing detailed classification report:")
        print(classification_report(dis_trues_idx, dis_preds_idx, target_names=disease_classes, zero_division=0))
    except ImportError:
        print("\nDetailed Disease/Condition breakdown (using custom NumPy calculations):")
        print(f"{'Disease Class':<40} | {'True Samples':<12} | {'Correct':<12} | {'Accuracy':<10}")
        print("-" * 85)
        for idx, dis in enumerate(disease_classes):
            mask = (dis_trues_idx == idx)
            total = np.sum(mask)
            correct = np.sum((dis_preds_idx == idx) & mask)
            acc = (correct / total * 100) if total > 0 else 0.0
            # Print only classes that have true test data to keep output readable
            if total > 0:
                print(f"{dis:<40} | {total:<12} | {correct:<12} | {acc:.2f}%")
                
    print_separator()
    print("Evaluation successfully completed.")

if __name__ == '__main__':
    run_evaluation()
