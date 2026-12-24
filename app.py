"""Draw-a-digit server. Run with:  python -m uvicorn app:app --port 8000"""
import io
from pathlib import Path

import numpy as np
import torch
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from PIL import Image
from torchvision import transforms

from model import CNN          # your class, pasted into model.py

HERE = Path(__file__).parent

# Rebuild the empty network, then pour the trained weights in
model = CNN()
model.load_state_dict(torch.load(HERE / "mnist_cnn.pth", map_location="cpu"))
model.eval()

to_model = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize((0.5,), (0.5,)),
])


def preprocess(img):
    """Same function as in the notebook. Returns None if nothing is drawn."""
    a = np.array(img.convert("L")).astype(np.float32)

    # 1. white digit on black
    if np.median(a) > 127:
        a = 255 - a
    a[a < 50] = 0

    # 2. crop tight around the digit
    ys, xs = np.where(a > 0)
    if len(xs) == 0:
        return None
    a = a[ys.min():ys.max()+1, xs.min():xs.max()+1]

    # 3. shrink so the longest side is 20
    h, w = a.shape
    s = 20 / max(h, w)
    size = (max(1, round(w*s)), max(1, round(h*s)))
    d = np.array(Image.fromarray(a.astype(np.uint8)).resize(size, Image.LANCZOS))

    # 4. put its center of mass in the middle of 28x28
    h, w = d.shape
    ys, xs = np.indices(d.shape)
    cy, cx = (ys*d).sum()/d.sum(), (xs*d).sum()/d.sum()
    top = int(np.clip(round(13.5 - cy), 0, 28 - h))
    left = int(np.clip(round(13.5 - cx), 0, 28 - w))
    canvas = np.zeros((28, 28), dtype=np.uint8)
    canvas[top:top+h, left:left+w] = d

    # 5. normalize, plus a batch dimension
    return to_model(Image.fromarray(canvas)).unsqueeze(0)


app = FastAPI()


@app.get("/")
def page():
    return FileResponse(HERE / "index.html")


@app.post("/predict")
async def predict(request: Request):
    img = Image.open(io.BytesIO(await request.body()))
    x = preprocess(img)
    if x is None:
        return {"probs": None, "pixels": None}
    with torch.no_grad():
        probs = torch.softmax(model(x), dim=1)[0]
    pixels = ((x[0, 0] + 1) * 127.5).round().int().flatten()
    return {"probs": probs.tolist(), "pixels": pixels.tolist()}