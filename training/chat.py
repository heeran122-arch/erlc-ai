"""Generate a response with the tiny ERLC language model."""
import json, re, sys
from pathlib import Path
import torch
from torch import nn
from torch.nn import functional as F

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "training" / "artifacts"
def tokenize(text): return re.findall(r"[A-Za-z0-9_']+|[^\w\s]", text.lower())

def main():
    checkpoint = torch.load(ART/"erlc-tiny-chatbot.pt", map_location="cpu", weights_only=False)
    vocab = checkpoint["vocab"]; cfg = checkpoint["config"]; ivocab = {v:k for k,v in vocab.items()}
    dim=cfg["dim"]; block=cfg["block"]; heads=cfg["heads"]; layers=cfg["layers"]
    class Block(nn.Module):
        def __init__(self):
            super().__init__(); self.attn=nn.MultiheadAttention(dim,heads,batch_first=True); self.norm1=nn.LayerNorm(dim); self.ff=nn.Sequential(nn.Linear(dim,dim*4),nn.GELU(),nn.Linear(dim*4,dim)); self.norm2=nn.LayerNorm(dim)
        def forward(self,x,mask):
            a,_=self.attn(x,x,x,attn_mask=mask,need_weights=False); x=self.norm1(x+a); return self.norm2(x+self.ff(x))
    class Model(nn.Module):
        def __init__(self):
            super().__init__(); self.token=nn.Embedding(len(vocab),dim); self.position=nn.Embedding(block,dim); self.blocks=nn.ModuleList([Block() for _ in range(layers)]); self.norm=nn.LayerNorm(dim); self.head=nn.Linear(dim,len(vocab),bias=False)
        def forward(self,x):
            b,t=x.shape; pos=torch.arange(t); h=self.token(x)+self.position(pos)[None,:,:]; mask=torch.triu(torch.ones(t,t,dtype=torch.bool),diagonal=1)
            for layer in self.blocks: h=layer(h,mask)
            return self.head(self.norm(h))
    model=Model(); model.load_state_dict(checkpoint["state_dict"]); model.eval()
    prompt=sys.argv[1] if len(sys.argv)>1 else input("You: ")
    ids=[vocab.get(t,1) for t in tokenize("user "+prompt+" assistant")]
    generated=ids[:]
    with torch.no_grad():
        for _ in range(60):
            x=torch.tensor([generated[-block:]],dtype=torch.long)
            logits=model(x)[0,-1,:]
            logits[0]=-1e9
            probs=F.softmax(logits/0.85,dim=-1)
            nxt=int(torch.multinomial(probs,1))
            generated.append(nxt)
            if ivocab.get(nxt)=="end": break
    answer=[]
    for idx in generated[len(ids):]:
        word=ivocab.get(idx,"")
        if word=="end": break
        answer.append(word)
    print("ERLC AI:", " ".join(answer).replace(" .",".").replace(" ,",",").replace(" ?","?"))

if __name__=="__main__": main()
