# ERLC AI training

This folder contains the first real model-training workflow for ERLC AI.

## What this trains

A small local text classifier that learns to route requests into:
- livery
- clothing
- ELS
- delivery
- Luau
- Roblox Studio
- general ERLC development

It uses TF-IDF features and logistic regression. It is a genuine fitted machine-learning model, but it is **not** a generative chatbot or a foundation model. The existing local rules and knowledge retrieval engine still handle responses.

## Train locally

Use Python 3.10 or newer:

```bash
python -m pip install -r training/requirements.txt
python training/train.py
```

The script validates the JSONL dataset, reports holdout metrics, then fits the final classifier on all examples. The model artifact is written to `training/artifacts/` and should not be committed.

## Add training examples

Append one JSON object per line to `examples.jsonl`:

```json
{"text":"Describe a new request in natural language","label":"livery"}
```

Use only original, public, or properly licensed material. Do not add private player data, credentials, private game APIs, or copyrighted vehicle artwork without permission.

## Important limitations

The starter dataset is small and hand-written. Its metrics are only an early smoke test, not proof of broad accuracy. Add many varied, reviewed examples per category, keep a separate test set, and evaluate confusion between categories before relying on the model. Training this classifier does not train an image generator or a large language model.
