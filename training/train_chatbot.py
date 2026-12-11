"""Train a tiny decoder-only Transformer language model from random initialization.

This is an educational, very small generative model. It is not comparable to a
production chatbot. It learns next-token patterns from the supplied ERLC examples.
"""
from __future__ import annotations
import json, math, re, random
from pathlib import Path
import torch
from torch import nn
from torch.nn import functional as F

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "training" / "chat_examples.jsonl"
OUT = ROOT / "training" / "artifacts"
SEED = 41
random.seed(SEED)
torch.manual_seed(SEED)

def tokenize(text):
    return re.findall(r"[A-Za-z0-9_']+|[^\w\s]", text.lower())

def main():
    rows = [json.loads(x) for x in DATA.read_text(encoding="utf-8").splitlines() if x.strip()]
    if len(rows) < 20:
        raise ValueError("Need at least 20 reviewed prompt/response examples.")
    corpus = []
    for row in rows:
        corpus.extend(tokenize("user " + row["prompt"] + " assistant " + row["response"] + " end "))
    vocab = {"<pad>":0, "<unk>":1}
    for token in corpus:
        if token not in vocab:
            vocab[token] = len(vocab)
    ids = torch.tensor([vocab[t] for t in corpus], dtype=torch.long)

    block = 96
    batch_size = 16
    steps = 650
    dim = 96
    heads = 4
    layers = 2
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    class Block(nn.Module):
        def __init__(self):
            super().__init__()
            self.attn = nn.MultiheadAttention(dim, heads, batch_first=True)
            self.norm1 = nn.LayerNorm(dim)
            self.ff = nn.Sequential(nn.Linear(dim, dim*4), nn.GELU(), nn.Linear(dim*4, dim))
            self.norm2 = nn.LayerNorm(dim)
        def forward(self, x, mask):
            a, _ = self.attn(x, x, x, attn_mask=mask, need_weights=False)
            x = self.norm1(x + a)
            return self.norm2(x + self.ff(x))

    class TinyChatLM(nn.Module):
        def __init__(self):
            super().__init__()
            self.token = nn.Embedding(len(vocab), dim)
            self.position = nn.Embedding(block, dim)
            self.blocks = nn.ModuleList([Block() for _ in range(layers)])
            self.norm = nn.LayerNorm(dim)
            self.head = nn.Linear(dim, len(vocab), bias=False)
        def forward(self, x, targets=None):
            b, t = x.shape
            pos = torch.arange(t, device=x.device)
            h = self.token(x) + self.position(pos)[None, :, :]
            mask = torch.triu(torch.ones(t, t, device=x.device, dtype=torch.bool), diagonal=1)
            for layer in self.blocks:
                h = layer(h, mask)
            logits = self.head(self.norm(h))
            loss = F.cross_entropy(logits.reshape(-1, len(vocab)), targets.reshape(-1)) if targets is not None else None
            return logits, loss

    model = TinyChatLM().to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.0015, weight_decay=0.01)
    model.train()
    for step in range(steps):
        starts = torch.randint(0, len(ids)-block-1, (batch_size,))
        x = torch.stack([ids[s:s+block] for s in starts]).to(device)
        y = torch.stack([ids[s+1:s+block+1] for s in starts]).to(device)
        _, loss = model(x, y)
        optimizer.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        if (step+1) % 100 == 0:
            print(f"step {step+1}/{steps} loss={loss.item():.4f}")
    OUT.mkdir(parents=True, exist_ok=True)
    torch.save({"state_dict":model.cpu().state_dict(), "vocab":vocab, "config":{"block":block,"dim":dim,"heads":heads,"layers":layers}}, OUT/"erlc-tiny-chatbot.pt")
    (OUT/"vocab.json").write_text(json.dumps(vocab, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Trained from random initialization on {len(rows)} prompt/response pairs.")
    print(f"Vocabulary size: {len(vocab)}. Device: {device}.")
    print("This tiny demo model generates text but is not yet a capable general chatbot.")

if __name__ == "__main__":
    main()
