import kagglehub

path = kagglehub.dataset_download("sattwiksarkar999/qkd-attack-dataset")
print("Dataset saved at:", path)

import os
import shutil
import kagglehub

cache_path = kagglehub.dataset_download("sattwiksarkar999/qkd-attack-dataset")

for file_name in os.listdir(cache_path):
    if file_name.endswith(".csv"):
        source = os.path.join(cache_path, file_name)
        destination = os.path.join(os.getcwd(), file_name)
        shutil.copy2(source, destination)
        print("Saved to your folder:", destination)