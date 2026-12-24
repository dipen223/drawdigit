# Draw Digit

Draw a digit in your browser and a convolutional neural network guesses it live. The model reaches **99.10% test accuracy** on MNIST.

![Drawing a digit and seeing the model's guess](screenshot.png)

The page shows the model's confidence for all ten digits, plus the 28×28 image it actually sees.

## How it works

```
React canvas  →  POST /predict  →  preprocess  →  CNN  →  10 probabilities
```

1. **React** captures the drawing and sends it to the server as a PNG while you draw.
2. **FastAPI** receives the image and makes it look like an MNIST digit: white on black, cropped, scaled to fit 20×20, centered by its center of mass on a 28×28 grid, and normalized.
3. **The PyTorch CNN** scores it, and the page shows the results as live bars.

## What I learned

99% on the test set did not mean 99% on real drawings.

**Position matters.** Moving the test digits just 4 pixels up and left dropped accuracy from 99% to 21%. Convolutions can find a stroke anywhere, but the linear layer after them learns where strokes usually are, and every MNIST digit is centered. That is why the server crops and centers each drawing.

**So does line thickness.** An 8 drawn with a thin pen faded to dim gray when it was shrunk to 28×28, and the model guessed 7 at 15% confidence. An 8 drawn with a thick brush was read correctly at 89%, so the drawing page uses a thick brush.

**And so does handwriting style.** My 9 with a curled tail was read as a 5 at 43% confidence. A 9 with a straight tail was read correctly at 99.9%.

## Run it locally

You need Python 3 and Node.js 20.19+ or 22.12+.

**1. Start the server** from the project folder:

```bash
pip install torch torchvision fastapi uvicorn numpy pillow
python -m uvicorn app:app --port 8000
```

**2. Start the page** in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

**3. Open** http://localhost:5173 and draw.

## Project structure

| File | What it does |
| --- | --- |
| `CNN DigitClassification.ipynb` | Trains and tests the model |
| `model.py` | The CNN architecture |
| `mnist_cnn.pth` | Trained weights |
| `app.py` | Preprocessing and the `/predict` API |
| `frontend/` | The React drawing page |

## Next steps

- Let users correct wrong guesses, and save those drawings for retraining
- Train on shifted, tilted and thinner digits so the model handles more handwriting styles
