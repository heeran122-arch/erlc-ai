# Vehicle livery image dataset

This folder is the image-data intake point for the future livery image model.

## Required data

Each training item needs:
- An original or properly licensed vehicle livery image.
- A matching UV/template image when the goal is to generate textures that map onto a specific vehicle.
- A useful caption describing vehicle type, department, palette, graphic layout, and markings.
- A license/permission note. Do not add private ER:LC game files, leaked assets, or artwork you do not have permission to train on.

Put image files under `training/livery-images/assets/` and add one JSON object per image to `training/livery-images/manifest.jsonl`.

Example:

```json
{"image":"assets/example-side.png","caption":"Original fictional county patrol SUV livery, white body, navy doors, gold side stripe, readable unit number 214","license":"created_by_project_owner","split":"train","vehicle_type":"SUV","view":"side"}
```

Allowed split values are `train`, `validation`, and `test`. Use the same vehicle and livery family consistently when making UV/texture pairs, and keep test images out of training.

## Current status

No vehicle livery images are bundled here yet. The text chatbot dataset is not image-training data.

A practical next stage is fine-tuning a licensed open image model with LoRA. That would be independently hosted and would not use the OpenAI API, but it would build on an existing pretrained image model rather than training a competitive image model from random weights. The model must be evaluated against the target vehicle UV templates before claiming it produces usable textures.
